from django.db import models


class ShopSettings(models.Model):
    shop_name = models.CharField(max_length=200, default='DripCare Agro Irrigation Systems')
    owner_name = models.CharField(max_length=150, default='Rajesh Kulkarni')
    email = models.EmailField(default='admin@dripcare.in')
    mobile = models.CharField(max_length=20, default='9822045120')
    gstin = models.CharField(max_length=25, blank=True, default='27AABCD4512F1Z8')
    address = models.TextField(
        blank=True,
        default='Plot 14, Krishi Bazaar Yard, Panchavati, Nashik, Maharashtra - 422003',
    )
    state = models.CharField(max_length=100, default='Maharashtra')
    state_code = models.CharField(max_length=10, default='27')
    invoice_prefix = models.CharField(max_length=30, default='DC-INV')
    invoice_footer_note = models.TextField(
        blank=True,
        default='Goods once sold will not be taken back. Warranty as per manufacturer terms.',
    )
    currency = models.CharField(max_length=10, default='INR')
    low_stock_default_threshold = models.PositiveIntegerField(default=25)
    compact_tables = models.BooleanField(default=False)
    accent_preset = models.CharField(max_length=30, default='emerald')
    logo_url = models.TextField(blank=True, default='')
    admin_password_hash = models.CharField(max_length=255, blank=True, default='')
    password_is_set = models.BooleanField(default=False)
    otp_code_hash = models.CharField(max_length=255, blank=True, default='')
    otp_expires_at = models.DateTimeField(null=True, blank=True)
    pending_otp_email = models.EmailField(blank=True, default='')

    def __str__(self):
        return self.shop_name


class Farmer(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    full_name = models.CharField(max_length=200)
    mobile = models.CharField(max_length=20)
    address = models.TextField(blank=True, default='')
    village = models.CharField(max_length=120)
    taluka = models.CharField(max_length=120)
    district = models.CharField(max_length=120)
    state = models.CharField(max_length=100, default='Maharashtra')
    pin_code = models.CharField(max_length=12, blank=True, default='')
    notes = models.TextField(blank=True, default='')
    created_at = models.DateField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at', 'full_name']

    def __str__(self):
        return f'{self.id} - {self.full_name} ({self.village})'


class FarmerLand(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    farmer = models.ForeignKey(Farmer, related_name='lands', on_delete=models.CASCADE)
    gat_number = models.CharField(max_length=100)
    area_acres = models.FloatField()
    crop = models.CharField(max_length=120, blank=True, default='')
    soil_type = models.CharField(max_length=100, blank=True, default='Black Cotton')

    def __str__(self):
        return f'{self.gat_number} ({self.area_acres} Ac)'


class Product(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    sku = models.CharField(max_length=60)
    name = models.CharField(max_length=255)
    category = models.CharField(max_length=100)
    brand = models.CharField(max_length=120)
    unit = models.CharField(max_length=40, default='Roll')
    purchase_price = models.FloatField()
    selling_price = models.FloatField()
    gst_percent = models.FloatField(default=12)
    stock = models.IntegerField(default=0)
    min_stock = models.IntegerField(default=15)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f'{self.sku} - {self.name}'


class Supplier(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    name = models.CharField(max_length=200)
    company_name = models.CharField(max_length=255)
    mobile = models.CharField(max_length=20)
    email = models.EmailField(blank=True, default='')
    address = models.TextField(blank=True, default='')
    gstin = models.CharField(max_length=25, blank=True, default='')
    total_purchases = models.FloatField(default=0)
    outstanding_balance = models.FloatField(default=0)

    class Meta:
        ordering = ['company_name']

    def __str__(self):
        return self.company_name


class SupplierPayment(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    supplier = models.ForeignKey(Supplier, related_name='payments', on_delete=models.CASCADE)
    date = models.CharField(max_length=20)
    amount = models.FloatField()
    method = models.CharField(max_length=50)
    reference = models.CharField(max_length=120, blank=True, default='')


class Invoice(models.Model):
    id = models.CharField(max_length=60, primary_key=True)
    farmer = models.ForeignKey(Farmer, null=True, blank=True, on_delete=models.SET_NULL)
    farmer_name = models.CharField(max_length=200)
    date = models.CharField(max_length=20)
    payment_method = models.CharField(max_length=50, default='UPI')
    payment_status = models.CharField(max_length=30, default='Paid')
    paid_amount = models.FloatField(default=0)
    discount = models.FloatField(default=0)
    subtotal = models.FloatField(default=0)
    gst_total = models.FloatField(default=0)
    grand_total = models.FloatField(default=0)
    notes = models.TextField(blank=True, default='')
    created_ts = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_ts']

    def __str__(self):
        return f'{self.id} - {self.farmer_name}'


class InvoiceItem(models.Model):
    invoice = models.ForeignKey(Invoice, related_name='items', on_delete=models.CASCADE)
    product_id = models.CharField(max_length=40)
    name = models.CharField(max_length=255)
    sku = models.CharField(max_length=60, blank=True, default='')
    qty = models.IntegerField()
    unit_price = models.FloatField()
    gst_percent = models.FloatField()


class InvoicePayment(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    invoice = models.ForeignKey(Invoice, related_name='payments', on_delete=models.CASCADE)
    date = models.CharField(max_length=20)
    amount = models.FloatField()
    method = models.CharField(max_length=50)
    reference = models.CharField(max_length=120, blank=True, default='')


class Purchase(models.Model):
    id = models.CharField(max_length=60, primary_key=True)
    supplier = models.ForeignKey(Supplier, null=True, blank=True, on_delete=models.SET_NULL)
    supplier_name = models.CharField(max_length=255)
    date = models.CharField(max_length=20)
    status = models.CharField(max_length=30, default='Completed')
    payment_status = models.CharField(max_length=30, default='Paid')
    paid_amount = models.FloatField(default=0)
    discount = models.FloatField(default=0)
    subtotal = models.FloatField(default=0)
    gst_total = models.FloatField(default=0)
    grand_total = models.FloatField(default=0)
    notes = models.TextField(blank=True, default='')
    created_ts = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_ts']


class PurchaseItem(models.Model):
    purchase = models.ForeignKey(Purchase, related_name='items', on_delete=models.CASCADE)
    product_id = models.CharField(max_length=40)
    name = models.CharField(max_length=255)
    qty = models.IntegerField()
    rate = models.FloatField()
    gst_percent = models.FloatField()


class StockTransaction(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    date = models.CharField(max_length=20)
    product_id = models.CharField(max_length=40)
    product_name = models.CharField(max_length=255)
    type = models.CharField(max_length=30)
    quantity = models.IntegerField()
    reference = models.CharField(max_length=120, blank=True, default='')
    notes = models.TextField(blank=True, default='')
    created_ts = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_ts']


class Subsidy(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    application_number = models.CharField(max_length=120)
    farmer_id = models.CharField(max_length=40)
    farmer_name = models.CharField(max_length=200)
    mobile = models.CharField(max_length=20, blank=True, default='')
    scheme = models.CharField(max_length=200)
    applied_date = models.CharField(max_length=20)
    status = models.CharField(max_length=60, default='New Registration')
    estimated_subsidy = models.FloatField(default=0)
    approved_subsidy = models.FloatField(default=0)
    invoice_id = models.CharField(max_length=60, blank=True, default='')
    gat_number = models.CharField(max_length=100, blank=True, default='')
    land_area_acres = models.FloatField(default=0)
    created_ts = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_ts']


class SubsidyDocument(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    subsidy = models.ForeignKey(Subsidy, related_name='documents', on_delete=models.CASCADE)
    name = models.CharField(max_length=255)
    type = models.CharField(max_length=120, blank=True, default='')
    size = models.CharField(max_length=50, blank=True, default='')
    uploaded_at = models.CharField(max_length=20)
    preview_url = models.TextField(blank=True, default='')


class SubsidyNote(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    subsidy = models.ForeignKey(Subsidy, related_name='notes', on_delete=models.CASCADE)
    date = models.CharField(max_length=20)
    author = models.CharField(max_length=150)
    text = models.TextField()


class SubsidyHistory(models.Model):
    subsidy = models.ForeignKey(Subsidy, related_name='history', on_delete=models.CASCADE)
    status = models.CharField(max_length=60)
    date = models.CharField(max_length=20)
    remark = models.TextField(blank=True, default='')


class Expense(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    category = models.CharField(max_length=80)
    amount = models.FloatField()
    date = models.CharField(max_length=20)
    payment_method = models.CharField(max_length=50)
    status = models.CharField(max_length=30, default='Paid')
    description = models.TextField()
    created_ts = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_ts']


class ActivityLog(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    type = models.CharField(max_length=40)
    title = models.CharField(max_length=255)
    detail = models.CharField(max_length=255, blank=True, default='')
    time = models.CharField(max_length=60, default='Just now')
    created_ts = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_ts']
