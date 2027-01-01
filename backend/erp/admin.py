from django.contrib import admin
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


class FarmerLandInline(admin.TabularInline):
    model = FarmerLand
    extra = 0


@admin.register(Farmer)
class FarmerAdmin(admin.ModelAdmin):
    list_display = ('id', 'full_name', 'mobile', 'village', 'taluka', 'district', 'created_at')
    search_fields = ('id', 'full_name', 'mobile', 'village', 'district')
    inlines = [FarmerLandInline]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('sku', 'name', 'category', 'brand', 'selling_price', 'stock', 'min_stock')
    search_fields = ('sku', 'name', 'brand')
    list_filter = ('category',)


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ('id', 'farmer_name', 'date', 'grand_total', 'paid_amount', 'payment_status')
    search_fields = ('id', 'farmer_name')


admin.site.register([
    ShopSettings,
    Supplier,
    SupplierPayment,
    InvoiceItem,
    InvoicePayment,
    Purchase,
    PurchaseItem,
    StockTransaction,
    Subsidy,
    SubsidyDocument,
    SubsidyNote,
    SubsidyHistory,
    Expense,
    ActivityLog,
])
