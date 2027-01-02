import os
import time
import random
from datetime import date as dt_date, timedelta
from django.conf import settings as django_settings
from django.contrib.auth.hashers import check_password, make_password
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .utils_email import send_otp_email

from .models import (
    ActivityLog,
    Expense,
    Farmer,
    FarmerLand,
    Invoice,
    InvoiceItem,
    InvoicePayment,
    Product,
    Purchase,
    PurchaseItem,
    ShopSettings,
    StockTransaction,
    Subsidy,
    SubsidyDocument,
    SubsidyHistory,
    SubsidyNote,
    Supplier,
    SupplierPayment,
)
from .serializers import (
    ActivityLogSerializer,
    ExpenseSerializer,
    FarmerSerializer,
    InvoiceSerializer,
    ProductSerializer,
    PurchaseSerializer,
    ShopSettingsSerializer,
    StockTransactionSerializer,
    SubsidyDocumentSerializer,
    SubsidyNoteSerializer,
    SubsidySerializer,
    SupplierSerializer,
)


def make_id(prefix):
    return f"{prefix}-{str(int(time.time() * 1000))[-4:]}{random.randint(1000, 9999)}"


def log_activity(act_type, title, detail=''):
    ActivityLog.objects.create(
        id=make_id('ACT'),
        type=act_type,
        title=title,
        detail=detail[:255],
        time='Just now',
    )


def get_or_create_settings():
    obj, _ = ShopSettings.objects.get_or_create(pk=1)
    return obj


def _admin_user_payload(obj):
    return {
        'name': obj.owner_name,
        'role': 'Store Administrator',
        'email': obj.email,
        'mobile': obj.mobile,
    }


@api_view(['GET'])
def health_check(request):
    return Response({'status': 'ok', 'service': 'dripcare-api'})


@api_view(['POST'])
def auth_check_email(request):
    identifier = str(request.data.get('identifier', '')).strip()
    obj = get_or_create_settings()
    if obj.password_is_set:
        matches = identifier.lower() == obj.email.lower() or identifier == obj.mobile
        if not matches:
            return Response(
                {'detail': 'No admin account matches that email or mobile number.'},
                status=status.HTTP_404_NOT_FOUND,
            )
    return Response({
        'passwordIsSet': obj.password_is_set,
        'email': obj.email if obj.password_is_set else identifier,
    })


@api_view(['POST'])
def auth_send_otp(request):
    email = str(request.data.get('email', '')).strip()
    purpose = str(request.data.get('purpose', 'login')).strip().lower()
    obj = get_or_create_settings()

    if not email or '@' not in email:
        return Response({'detail': 'Enter a valid email address.'}, status=status.HTTP_400_BAD_REQUEST)

    if purpose == 'login' and obj.password_is_set:
        return Response(
            {'detail': 'Password is already set. Please sign in with your password.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if purpose == 'reset':
        if email.lower() != obj.email.lower():
            return Response(
                {'detail': f'Email does not match registered admin email ({obj.email}).'},
                status=status.HTTP_404_NOT_FOUND,
            )

    otp = f"{random.SystemRandom().randint(100000, 999999)}"
    obj.otp_code_hash = make_password(otp)
    obj.otp_expires_at = timezone.now() + timedelta(minutes=10)
    obj.pending_otp_email = email
    obj.save(update_fields=['otp_code_hash', 'otp_expires_at', 'pending_otp_email'])

    sent, info_msg = send_otp_email(
        email,
        otp,
        purpose='First-Time Login' if purpose == 'login' else 'Password Reset',
    )
    if sent:
        return Response({'ok': True, 'message': f'6-digit OTP sent to {email}.'})

    if not os.environ.get('RESEND_API_KEY', '').strip() and django_settings.DEBUG:
        return Response({
            'ok': True,
            'devOtp': otp,
            'message': 'RESEND_API_KEY is not configured (local dev mode). Use the OTP shown or check server logs.',
        })

    return Response({'detail': info_msg}, status=status.HTTP_502_BAD_GATEWAY)


@api_view(['POST'])
def auth_verify_otp(request):
    email = str(request.data.get('email', '')).strip()
    otp = str(request.data.get('otp', '')).strip()
    obj = get_or_create_settings()

    if not obj.otp_code_hash or not obj.otp_expires_at or obj.otp_expires_at < timezone.now():
        return Response({'detail': 'OTP has expired. Please request a new OTP.'}, status=status.HTTP_400_BAD_REQUEST)

    if email.lower() != obj.pending_otp_email.lower() or not check_password(otp, obj.otp_code_hash):
        return Response({'detail': 'Invalid OTP code.'}, status=status.HTTP_401_UNAUTHORIZED)

    if not obj.password_is_set:
        obj.email = email
    obj.otp_code_hash = ''
    obj.otp_expires_at = None
    obj.pending_otp_email = ''
    obj.save(update_fields=['email', 'otp_code_hash', 'otp_expires_at', 'pending_otp_email'])

    return Response({
        'adminUser': _admin_user_payload(obj),
        'passwordIsSet': obj.password_is_set,
    })


@api_view(['POST'])
def auth_set_password(request):
    new_password = str(request.data.get('newPassword', ''))
    obj = get_or_create_settings()

    if obj.password_is_set:
        return Response(
            {'detail': 'Password is already set. Use Change Password or Forgot Password.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(new_password) < 6:
        return Response(
            {'detail': 'Password must be at least 6 characters.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    obj.admin_password_hash = make_password(new_password)
    obj.password_is_set = True
    obj.save(update_fields=['admin_password_hash', 'password_is_set'])
    return Response({'ok': True, 'passwordIsSet': True})


@api_view(['POST'])
def auth_reset_password(request):
    email = str(request.data.get('email', '')).strip()
    otp = str(request.data.get('otp', '')).strip()
    new_password = str(request.data.get('newPassword', ''))
    obj = get_or_create_settings()

    if email.lower() != obj.email.lower():
        return Response({'detail': 'Email does not match registered admin email.'}, status=status.HTTP_404_NOT_FOUND)

    if not obj.otp_code_hash or not obj.otp_expires_at or obj.otp_expires_at < timezone.now():
        return Response({'detail': 'OTP has expired. Please request a new OTP.'}, status=status.HTTP_400_BAD_REQUEST)

    if email.lower() != obj.pending_otp_email.lower() or not check_password(otp, obj.otp_code_hash):
        return Response({'detail': 'Invalid OTP code.'}, status=status.HTTP_401_UNAUTHORIZED)

    if len(new_password) < 6:
        return Response({'detail': 'New password must be at least 6 characters.'}, status=status.HTTP_400_BAD_REQUEST)

    obj.admin_password_hash = make_password(new_password)
    obj.password_is_set = True
    obj.otp_code_hash = ''
    obj.otp_expires_at = None
    obj.pending_otp_email = ''
    obj.save(update_fields=['admin_password_hash', 'password_is_set', 'otp_code_hash', 'otp_expires_at', 'pending_otp_email'])
    return Response({'ok': True, 'passwordIsSet': True})


@api_view(['POST'])
def auth_login(request):
    identifier = str(request.data.get('identifier', '')).strip()
    password = str(request.data.get('password', ''))
    obj = get_or_create_settings()

    if not obj.password_is_set:
        return Response(
            {'detail': 'Password is not set yet. Please sign in with Email OTP first.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    id_matches = identifier.lower() == obj.email.lower() or identifier == obj.mobile
    if not id_matches or not check_password(password, obj.admin_password_hash):
        return Response(
            {'detail': 'Invalid email/mobile or password.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    return Response({
        'adminUser': _admin_user_payload(obj),
        'passwordIsSet': True,
    })


@api_view(['POST'])
def auth_change_password(request):
    current_password = str(request.data.get('currentPassword', ''))
    new_password = str(request.data.get('newPassword', ''))
    obj = get_or_create_settings()

    if obj.password_is_set and not check_password(current_password, obj.admin_password_hash):
        return Response(
            {'detail': 'Current password is incorrect.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(new_password) < 6:
        return Response(
            {'detail': 'New password must be at least 6 characters.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    obj.admin_password_hash = make_password(new_password)
    obj.password_is_set = True
    obj.save(update_fields=['admin_password_hash', 'password_is_set'])
    return Response({'status': 'password_updated', 'passwordIsSet': True})


@api_view(['GET'])
def bootstrap_data(request):
    settings_obj = get_or_create_settings()
    return Response({
        'passwordIsSet': settings_obj.password_is_set,
        'settings': ShopSettingsSerializer(settings_obj).data,
        'farmers': FarmerSerializer(Farmer.objects.prefetch_related('lands').all(), many=True).data,
        'products': ProductSerializer(Product.objects.all(), many=True).data,
        'suppliers': SupplierSerializer(Supplier.objects.prefetch_related('payments').all(), many=True).data,
        'invoices': InvoiceSerializer(Invoice.objects.prefetch_related('items', 'payments').all(), many=True).data,
        'purchases': PurchaseSerializer(Purchase.objects.prefetch_related('items').all(), many=True).data,
        'stockTransactions': StockTransactionSerializer(StockTransaction.objects.all(), many=True).data,
        'subsidies': SubsidySerializer(
            Subsidy.objects.prefetch_related('documents', 'notes', 'history').all(), many=True
        ).data,
        'expenses': ExpenseSerializer(Expense.objects.all(), many=True).data,
        'activities': ActivityLogSerializer(ActivityLog.objects.all()[:20], many=True).data,
    })


@api_view(['GET', 'PUT', 'PATCH'])
def settings_view(request):
    obj = get_or_create_settings()
    if request.method == 'GET':
        return Response(ShopSettingsSerializer(obj).data)
    serializer = ShopSettingsSerializer(obj, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


# ---------------- FARMERS ----------------
@api_view(['GET', 'POST'])
def farmers_list(request):
    if request.method == 'GET':
        qs = Farmer.objects.prefetch_related('lands').all()
        return Response(FarmerSerializer(qs, many=True).data)

    data = request.data.copy()
    if not data.get('id'):
        data['id'] = f"FRM-{1001 + Farmer.objects.count()}"
    serializer = FarmerSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    farmer = serializer.save()
    log_activity('farmer', f'New farmer registered: {farmer.full_name}', f'{farmer.village}, {farmer.district}')
    return Response(FarmerSerializer(farmer).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def farmer_detail(request, pk):
    farmer = get_object_or_404(Farmer, pk=pk)
    if request.method == 'GET':
        return Response(FarmerSerializer(farmer).data)
    if request.method == 'DELETE':
        farmer.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = FarmerSerializer(farmer, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    farmer = serializer.save()
    return Response(FarmerSerializer(farmer).data)


# ---------------- PRODUCTS & STOCK ----------------
@api_view(['GET', 'POST'])
def products_list(request):
    if request.method == 'GET':
        return Response(ProductSerializer(Product.objects.all(), many=True).data)

    data = request.data.copy()
    if not data.get('id'):
        data['id'] = make_id('PRD')
    serializer = ProductSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    with transaction.atomic():
        product = serializer.save()
        if product.stock > 0:
            StockTransaction.objects.create(
                id=make_id('STK'),
                date=dt_date.today().isoformat(),
                product_id=product.id,
                product_name=product.name,
                type='Inward',
                quantity=product.stock,
                reference='OPENING-STOCK',
                notes='Opening stock on product creation',
            )
    return Response(ProductSerializer(product).data, status=status.HTTP_201_CREATED)


@api_view(['PUT', 'PATCH', 'DELETE'])
def product_detail(request, pk):
    product = get_object_or_404(Product, pk=pk)
    if request.method == 'DELETE':
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = ProductSerializer(product, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    product = serializer.save()
    return Response(ProductSerializer(product).data)


@api_view(['POST'])
def stock_adjust(request):
    product_id = request.data.get('productId')
    move_type = request.data.get('type', 'Inward')
    qty = int(request.data.get('quantity', 0))
    reference = request.data.get('reference') or make_id('ADJ')
    notes = request.data.get('notes') or f'{move_type} movement'

    product = get_object_or_404(Product, pk=product_id)
    delta = abs(qty) if move_type == 'Inward' else (-abs(qty) if move_type == 'Outward' else qty)

    with transaction.atomic():
        product.stock = max(0, product.stock + delta)
        product.save()
        tx = StockTransaction.objects.create(
            id=make_id('STK'),
            date=dt_date.today().isoformat(),
            product_id=product.id,
            product_name=product.name,
            type=move_type,
            quantity=delta if move_type == 'Adjustment' else abs(qty),
            reference=reference,
            notes=notes,
        )
    return Response({
        'product': ProductSerializer(product).data,
        'transaction': StockTransactionSerializer(tx).data,
    })


# ---------------- INVOICES ----------------
@api_view(['GET', 'POST'])
def invoices_list(request):
    if request.method == 'GET':
        qs = Invoice.objects.prefetch_related('items', 'payments').all()
        return Response(InvoiceSerializer(qs, many=True).data)

    settings_obj = get_or_create_settings()
    inv_id = request.data.get('id') or f"{settings_obj.invoice_prefix}-{dt_date.today().year}-{101 + Invoice.objects.count()}"
    items_data = request.data.get('items', [])
    paid_amount = float(request.data.get('paidAmount', 0))
    date_str = request.data.get('date') or dt_date.today().isoformat()
    farmer_id = request.data.get('farmerId')

    with transaction.atomic():
        inv = Invoice.objects.create(
            id=inv_id,
            farmer_id=farmer_id if Farmer.objects.filter(pk=farmer_id).exists() else None,
            farmer_name=request.data.get('farmerName', ''),
            date=date_str,
            payment_method=request.data.get('paymentMethod', 'UPI'),
            payment_status=request.data.get('paymentStatus', 'Paid'),
            paid_amount=paid_amount,
            discount=float(request.data.get('discount', 0)),
            subtotal=float(request.data.get('subtotal', 0)),
            gst_total=float(request.data.get('gstTotal', 0)),
            grand_total=float(request.data.get('grandTotal', 0)),
            notes=request.data.get('notes', ''),
        )

        for it in items_data:
            qty = int(it['qty'])
            InvoiceItem.objects.create(
                invoice=inv,
                product_id=it['productId'],
                name=it['name'],
                sku=it.get('sku', ''),
                qty=qty,
                unit_price=float(it['unitPrice']),
                gst_percent=float(it['gstPercent']),
            )
            prod = Product.objects.filter(pk=it['productId']).first()
            if prod:
                prod.stock = max(0, prod.stock - qty)
                prod.save()
            StockTransaction.objects.create(
                id=make_id('STK'),
                date=date_str,
                product_id=it['productId'],
                product_name=it['name'],
                type='Outward',
                quantity=qty,
                reference=inv.id,
                notes=f"Billed to {inv.farmer_name}",
            )

        if paid_amount > 0:
            InvoicePayment.objects.create(
                id=make_id('PAY'),
                invoice=inv,
                date=date_str,
                amount=paid_amount,
                method=inv.payment_method,
                reference=f"TXN-{str(int(time.time()))[-6:]}",
            )

        log_activity('invoice', f'Invoice {inv.id} generated', f'{inv.farmer_name} • ₹{round(inv.grand_total):,}')

    return Response(InvoiceSerializer(inv).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def invoice_pay(request, pk):
    inv = get_object_or_404(Invoice, pk=pk)
    amount = float(request.data.get('amount', 0))
    method = request.data.get('method', 'UPI')
    reference = request.data.get('reference') or f"RCP-{str(int(time.time()))[-5:]}"
    date_str = request.data.get('date') or dt_date.today().isoformat()

    with transaction.atomic():
        new_paid = min(inv.grand_total, inv.paid_amount + amount)
        inv.paid_amount = new_paid
        inv.payment_status = 'Paid' if new_paid >= inv.grand_total else ('Partial' if new_paid > 0 else 'Unpaid')
        inv.save()
        InvoicePayment.objects.create(
            id=make_id('PAY'),
            invoice=inv,
            date=date_str,
            amount=amount,
            method=method,
            reference=reference,
        )
    return Response(InvoiceSerializer(inv).data)


# ---------------- SUPPLIERS ----------------
@api_view(['GET', 'POST'])
def suppliers_list(request):
    if request.method == 'GET':
        qs = Supplier.objects.prefetch_related('payments').all()
        return Response(SupplierSerializer(qs, many=True).data)
    data = request.data.copy()
    if not data.get('id'):
        data['id'] = make_id('SUP')
    serializer = SupplierSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    supplier = serializer.save()
    return Response(SupplierSerializer(supplier).data, status=status.HTTP_201_CREATED)


@api_view(['PUT', 'PATCH', 'DELETE'])
def supplier_detail(request, pk):
    supplier = get_object_or_404(Supplier, pk=pk)
    if request.method == 'DELETE':
        supplier.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = SupplierSerializer(supplier, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    supplier = serializer.save()
    return Response(SupplierSerializer(supplier).data)


@api_view(['POST'])
def supplier_pay(request, pk):
    supplier = get_object_or_404(Supplier, pk=pk)
    amount = float(request.data.get('amount', 0))
    method = request.data.get('method', 'Bank Transfer')
    reference = request.data.get('reference') or f"PAY-{str(int(time.time()))[-5:]}"
    date_str = request.data.get('date') or dt_date.today().isoformat()

    with transaction.atomic():
        supplier.outstanding_balance = max(0, supplier.outstanding_balance - amount)
        supplier.save()
        SupplierPayment.objects.create(
            id=make_id('SPAY'),
            supplier=supplier,
            date=date_str,
            amount=amount,
            method=method,
            reference=reference,
        )
    return Response(SupplierSerializer(supplier).data)


# ---------------- PURCHASES ----------------
@api_view(['GET', 'POST'])
def purchases_list(request):
    if request.method == 'GET':
        qs = Purchase.objects.prefetch_related('items').all()
        return Response(PurchaseSerializer(qs, many=True).data)

    po_id = request.data.get('id') or f"PO-{dt_date.today().year}-{501 + Purchase.objects.count()}"
    date_str = request.data.get('date') or dt_date.today().isoformat()
    po_status = request.data.get('status', 'Completed')
    supplier_id = request.data.get('supplierId')
    grand_total = float(request.data.get('grandTotal', 0))
    paid_amount = float(request.data.get('paidAmount', 0))
    items_data = request.data.get('items', [])

    with transaction.atomic():
        po = Purchase.objects.create(
            id=po_id,
            supplier_id=supplier_id if Supplier.objects.filter(pk=supplier_id).exists() else None,
            supplier_name=request.data.get('supplierName', ''),
            date=date_str,
            status=po_status,
            payment_status=request.data.get('paymentStatus', 'Paid'),
            paid_amount=paid_amount,
            discount=float(request.data.get('discount', 0)),
            subtotal=float(request.data.get('subtotal', 0)),
            gst_total=float(request.data.get('gstTotal', 0)),
            grand_total=grand_total,
            notes=request.data.get('notes', ''),
        )

        for it in items_data:
            qty = int(it['qty'])
            PurchaseItem.objects.create(
                purchase=po,
                product_id=it['productId'],
                name=it['name'],
                qty=qty,
                rate=float(it['rate']),
                gst_percent=float(it['gstPercent']),
            )
            if po_status == 'Completed':
                prod = Product.objects.filter(pk=it['productId']).first()
                if prod:
                    prod.stock += qty
                    prod.save()
                StockTransaction.objects.create(
                    id=make_id('STK'),
                    date=date_str,
                    product_id=it['productId'],
                    product_name=it['name'],
                    type='Inward',
                    quantity=qty,
                    reference=po.id,
                    notes=f"Purchased from {po.supplier_name}",
                )

        sup = Supplier.objects.filter(pk=supplier_id).first()
        if sup:
            unpaid_diff = max(0, grand_total - paid_amount)
            sup.total_purchases += grand_total
            sup.outstanding_balance += unpaid_diff
            sup.save()

        log_activity(
            'purchase',
            f"Purchase {po.id} {'completed' if po_status == 'Completed' else 'ordered'}",
            f"{po.supplier_name} • ₹{round(po.grand_total):,}",
        )

    return Response(PurchaseSerializer(po).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def purchase_complete(request, pk):
    po = get_object_or_404(Purchase, pk=pk)
    if po.status == 'Completed':
        return Response(PurchaseSerializer(po).data)

    with transaction.atomic():
        po.status = 'Completed'
        po.save()
        for it in po.items.all():
            prod = Product.objects.filter(pk=it.product_id).first()
            if prod:
                prod.stock += it.qty
                prod.save()
            StockTransaction.objects.create(
                id=make_id('STK'),
                date=dt_date.today().isoformat(),
                product_id=it.product_id,
                product_name=it.name,
                type='Inward',
                quantity=it.qty,
                reference=po.id,
                notes=f"Completed PO from {po.supplier_name}",
            )
    return Response(PurchaseSerializer(po).data)


# ---------------- SUBSIDIES ----------------
@api_view(['GET', 'POST'])
def subsidies_list(request):
    if request.method == 'GET':
        qs = Subsidy.objects.prefetch_related('documents', 'notes', 'history').all()
        return Response(SubsidySerializer(qs, many=True).data)

    sub_id = request.data.get('id') or f"SUB-{dt_date.today().year}-{str(Subsidy.objects.count() + 1).zfill(3)}"
    applied_date = request.data.get('appliedDate') or dt_date.today().isoformat()
    initial_status = request.data.get('status', 'New Registration')

    with transaction.atomic():
        sub = Subsidy.objects.create(
            id=sub_id,
            application_number=request.data.get('applicationNumber', ''),
            farmer_id=request.data.get('farmerId', ''),
            farmer_name=request.data.get('farmerName', ''),
            mobile=request.data.get('mobile', ''),
            scheme=request.data.get('scheme', ''),
            applied_date=applied_date,
            status=initial_status,
            estimated_subsidy=float(request.data.get('estimatedSubsidy', 0)),
            approved_subsidy=float(request.data.get('approvedSubsidy', 0)),
            invoice_id=request.data.get('invoiceId', ''),
            gat_number=request.data.get('gatNumber', ''),
            land_area_acres=float(request.data.get('landAreaAcres', 0) or 0),
        )
        SubsidyHistory.objects.create(
            subsidy=sub,
            status=initial_status,
            date=applied_date,
            remark='Application created in internal tracker',
        )
        log_activity('subsidy', f'New subsidy file {sub.application_number}', f'{sub.farmer_name} • {sub.scheme}')

    return Response(SubsidySerializer(sub).data, status=status.HTTP_201_CREATED)


@api_view(['PUT', 'PATCH', 'DELETE'])
def subsidy_detail(request, pk):
    sub = get_object_or_404(Subsidy, pk=pk)
    if request.method == 'DELETE':
        sub.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = SubsidySerializer(sub, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    sub = serializer.save()
    return Response(SubsidySerializer(sub).data)


@api_view(['POST'])
def subsidy_status(request, pk):
    sub = get_object_or_404(Subsidy, pk=pk)
    new_status = request.data.get('status')
    remark = request.data.get('remark') or f'Status moved to {new_status}'
    with transaction.atomic():
        sub.status = new_status
        sub.save()
        SubsidyHistory.objects.create(
            subsidy=sub,
            status=new_status,
            date=dt_date.today().isoformat(),
            remark=remark,
        )
        log_activity('subsidy', f'Subsidy status updated to {new_status}', f'{sub.application_number} • {sub.farmer_name}')
    return Response(SubsidySerializer(sub).data)


@api_view(['POST'])
def subsidy_note(request, pk):
    sub = get_object_or_404(Subsidy, pk=pk)
    note = SubsidyNote.objects.create(
        id=make_id('NOTE'),
        subsidy=sub,
        date=dt_date.today().isoformat(),
        author=request.data.get('author', 'Admin'),
        text=request.data.get('text', ''),
    )
    return Response(SubsidyNoteSerializer(note).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def subsidy_document(request, pk):
    sub = get_object_or_404(Subsidy, pk=pk)
    doc = SubsidyDocument.objects.create(
        id=request.data.get('id') or make_id('DOC'),
        subsidy=sub,
        name=request.data.get('name', ''),
        type=request.data.get('type', ''),
        size=request.data.get('size', ''),
        uploaded_at=request.data.get('uploadedAt') or dt_date.today().isoformat(),
        preview_url=request.data.get('previewUrl', ''),
    )
    return Response(SubsidyDocumentSerializer(doc).data, status=status.HTTP_201_CREATED)


@api_view(['DELETE'])
def subsidy_document_delete(request, pk, doc_id):
    doc = get_object_or_404(SubsidyDocument, pk=doc_id, subsidy_id=pk)
    doc.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ---------------- EXPENSES ----------------
@api_view(['GET', 'POST'])
def expenses_list(request):
    if request.method == 'GET':
        return Response(ExpenseSerializer(Expense.objects.all(), many=True).data)
    data = request.data.copy()
    if not data.get('id'):
        data['id'] = make_id('EXP')
    serializer = ExpenseSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    exp = serializer.save()
    return Response(ExpenseSerializer(exp).data, status=status.HTTP_201_CREATED)


@api_view(['PUT', 'PATCH', 'DELETE'])
def expense_detail(request, pk):
    exp = get_object_or_404(Expense, pk=pk)
    if request.method == 'DELETE':
        exp.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = ExpenseSerializer(exp, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    exp = serializer.save()
    return Response(ExpenseSerializer(exp).data)
