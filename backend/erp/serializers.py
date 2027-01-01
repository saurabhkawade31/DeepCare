from rest_framework import serializers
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


class ShopSettingsSerializer(serializers.ModelSerializer):
    shopName = serializers.CharField(source='shop_name')
    ownerName = serializers.CharField(source='owner_name')
    stateCode = serializers.CharField(source='state_code')
    invoicePrefix = serializers.CharField(source='invoice_prefix')
    invoiceFooterNote = serializers.CharField(source='invoice_footer_note', allow_blank=True)
    lowStockDefaultThreshold = serializers.IntegerField(source='low_stock_default_threshold')
    compactTables = serializers.BooleanField(source='compact_tables')
    accentPreset = serializers.CharField(source='accent_preset')
    logoUrl = serializers.CharField(source='logo_url', allow_blank=True)

    class Meta:
        model = ShopSettings
        fields = [
            'shopName',
            'ownerName',
            'email',
            'mobile',
            'gstin',
            'address',
            'state',
            'stateCode',
            'invoicePrefix',
            'invoiceFooterNote',
            'currency',
            'lowStockDefaultThreshold',
            'compactTables',
            'accentPreset',
            'logoUrl',
        ]


class FarmerLandSerializer(serializers.ModelSerializer):
    gatNumber = serializers.CharField(source='gat_number')
    areaAcres = serializers.FloatField(source='area_acres')
    soilType = serializers.CharField(source='soil_type', allow_blank=True, required=False)

    class Meta:
        model = FarmerLand
        fields = ['id', 'gatNumber', 'areaAcres', 'crop', 'soilType']


class FarmerSerializer(serializers.ModelSerializer):
    fullName = serializers.CharField(source='full_name')
    pinCode = serializers.CharField(source='pin_code', allow_blank=True, required=False)
    createdAt = serializers.DateField(source='created_at', read_only=True)
    lands = FarmerLandSerializer(many=True, required=False)

    class Meta:
        model = Farmer
        fields = [
            'id',
            'fullName',
            'mobile',
            'address',
            'village',
            'taluka',
            'district',
            'state',
            'pinCode',
            'notes',
            'createdAt',
            'lands',
        ]

    def create(self, validated_data):
        lands_data = validated_data.pop('lands', [])
        farmer = Farmer.objects.create(**validated_data)
        for land in lands_data:
            FarmerLand.objects.create(farmer=farmer, **land)
        return farmer

    def update(self, instance, validated_data):
        lands_data = validated_data.pop('lands', None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()
        if lands_data is not None:
            instance.lands.all().delete()
            for land in lands_data:
                FarmerLand.objects.create(farmer=instance, **land)
        return instance


class ProductSerializer(serializers.ModelSerializer):
    purchasePrice = serializers.FloatField(source='purchase_price')
    sellingPrice = serializers.FloatField(source='selling_price')
    gstPercent = serializers.FloatField(source='gst_percent')
    minStock = serializers.IntegerField(source='min_stock')

    class Meta:
        model = Product
        fields = [
            'id',
            'sku',
            'name',
            'category',
            'brand',
            'unit',
            'purchasePrice',
            'sellingPrice',
            'gstPercent',
            'stock',
            'minStock',
        ]


class SupplierPaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupplierPayment
        fields = ['id', 'date', 'amount', 'method', 'reference']


class SupplierSerializer(serializers.ModelSerializer):
    companyName = serializers.CharField(source='company_name')
    totalPurchases = serializers.FloatField(source='total_purchases', required=False)
    outstandingBalance = serializers.FloatField(source='outstanding_balance', required=False)
    payments = SupplierPaymentSerializer(many=True, read_only=True)

    class Meta:
        model = Supplier
        fields = [
            'id',
            'name',
            'companyName',
            'mobile',
            'email',
            'address',
            'gstin',
            'totalPurchases',
            'outstandingBalance',
            'payments',
        ]


class InvoiceItemSerializer(serializers.ModelSerializer):
    productId = serializers.CharField(source='product_id')
    unitPrice = serializers.FloatField(source='unit_price')
    gstPercent = serializers.FloatField(source='gst_percent')

    class Meta:
        model = InvoiceItem
        fields = ['productId', 'name', 'sku', 'qty', 'unitPrice', 'gstPercent']


class InvoicePaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = InvoicePayment
        fields = ['id', 'date', 'amount', 'method', 'reference']


class InvoiceSerializer(serializers.ModelSerializer):
    farmerId = serializers.CharField(source='farmer_id', allow_null=True, required=False)
    farmerName = serializers.CharField(source='farmer_name')
    paymentMethod = serializers.CharField(source='payment_method')
    paymentStatus = serializers.CharField(source='payment_status')
    paidAmount = serializers.FloatField(source='paid_amount')
    gstTotal = serializers.FloatField(source='gst_total')
    grandTotal = serializers.FloatField(source='grand_total')
    items = InvoiceItemSerializer(many=True)
    payments = InvoicePaymentSerializer(many=True, read_only=True)

    class Meta:
        model = Invoice
        fields = [
            'id',
            'farmerId',
            'farmerName',
            'date',
            'paymentMethod',
            'paymentStatus',
            'paidAmount',
            'discount',
            'subtotal',
            'gstTotal',
            'grandTotal',
            'notes',
            'items',
            'payments',
        ]


class PurchaseItemSerializer(serializers.ModelSerializer):
    productId = serializers.CharField(source='product_id')
    gstPercent = serializers.FloatField(source='gst_percent')

    class Meta:
        model = PurchaseItem
        fields = ['productId', 'name', 'qty', 'rate', 'gstPercent']


class PurchaseSerializer(serializers.ModelSerializer):
    supplierId = serializers.CharField(source='supplier_id', allow_null=True, required=False)
    supplierName = serializers.CharField(source='supplier_name')
    paymentStatus = serializers.CharField(source='payment_status')
    paidAmount = serializers.FloatField(source='paid_amount')
    gstTotal = serializers.FloatField(source='gst_total')
    grandTotal = serializers.FloatField(source='grand_total')
    items = PurchaseItemSerializer(many=True)

    class Meta:
        model = Purchase
        fields = [
            'id',
            'supplierId',
            'supplierName',
            'date',
            'status',
            'paymentStatus',
            'paidAmount',
            'discount',
            'subtotal',
            'gstTotal',
            'grandTotal',
            'notes',
            'items',
        ]


class StockTransactionSerializer(serializers.ModelSerializer):
    productId = serializers.CharField(source='product_id')
    productName = serializers.CharField(source='product_name')

    class Meta:
        model = StockTransaction
        fields = ['id', 'date', 'productId', 'productName', 'type', 'quantity', 'reference', 'notes']


class SubsidyDocumentSerializer(serializers.ModelSerializer):
    uploadedAt = serializers.CharField(source='uploaded_at')
    previewUrl = serializers.CharField(source='preview_url', allow_blank=True, required=False)

    class Meta:
        model = SubsidyDocument
        fields = ['id', 'name', 'type', 'size', 'uploadedAt', 'previewUrl']


class SubsidyNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubsidyNote
        fields = ['id', 'date', 'author', 'text']


class SubsidyHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SubsidyHistory
        fields = ['status', 'date', 'remark']


class SubsidySerializer(serializers.ModelSerializer):
    applicationNumber = serializers.CharField(source='application_number')
    farmerId = serializers.CharField(source='farmer_id')
    farmerName = serializers.CharField(source='farmer_name')
    appliedDate = serializers.CharField(source='applied_date')
    estimatedSubsidy = serializers.FloatField(source='estimated_subsidy')
    approvedSubsidy = serializers.FloatField(source='approved_subsidy')
    invoiceId = serializers.CharField(source='invoice_id', allow_blank=True, required=False)
    gatNumber = serializers.CharField(source='gat_number', allow_blank=True, required=False)
    landAreaAcres = serializers.FloatField(source='land_area_acres', required=False)
    documents = SubsidyDocumentSerializer(many=True, read_only=True)
    notes = SubsidyNoteSerializer(many=True, read_only=True)
    history = SubsidyHistorySerializer(many=True, read_only=True)

    class Meta:
        model = Subsidy
        fields = [
            'id',
            'applicationNumber',
            'farmerId',
            'farmerName',
            'mobile',
            'scheme',
            'appliedDate',
            'status',
            'estimatedSubsidy',
            'approvedSubsidy',
            'invoiceId',
            'gatNumber',
            'landAreaAcres',
            'documents',
            'notes',
            'history',
        ]


class ExpenseSerializer(serializers.ModelSerializer):
    paymentMethod = serializers.CharField(source='payment_method')

    class Meta:
        model = Expense
        fields = ['id', 'category', 'amount', 'date', 'paymentMethod', 'status', 'description']


class ActivityLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityLog
        fields = ['id', 'type', 'title', 'detail', 'time']
