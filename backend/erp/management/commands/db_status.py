from django.conf import settings
from django.core.management.base import BaseCommand
from erp.models import (
    ActivityLog,
    Expense,
    Farmer,
    FarmerLand,
    Invoice,
    Product,
    Purchase,
    ShopSettings,
    StockTransaction,
    Subsidy,
    Supplier,
)


class Command(BaseCommand):
    help = 'Show database engine, connection info, and record counts for all DripCare tables.'

    def handle(self, *args, **options):
        db = settings.DATABASES['default']
        engine = db.get('ENGINE', '').split('.')[-1]
        name = db.get('NAME', '')

        self.stdout.write(self.style.SUCCESS(f'Database Engine : {engine}'))
        self.stdout.write(f'Database Target : {name}')
        self.stdout.write('-' * 48)

        models = [
            ('Farmers', Farmer),
            ('Farmer Land Plots', FarmerLand),
            ('Products', Product),
            ('Suppliers', Supplier),
            ('Invoices', Invoice),
            ('Purchases', Purchase),
            ('Stock Transactions', StockTransaction),
            ('Subsidies', Subsidy),
            ('Expenses', Expense),
            ('Shop Settings', ShopSettings),
            ('Activity Logs', ActivityLog),
        ]

        for label, model in models:
            count = model.objects.count()
            self.stdout.write(f'{label:<24} : {count}')
