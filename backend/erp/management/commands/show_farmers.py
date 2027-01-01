from django.core.management.base import BaseCommand
from erp.models import Farmer


class Command(BaseCommand):
    help = 'List all Farmers / Customers stored in the DripCare database.'

    def handle(self, *args, **options):
        farmers = Farmer.objects.prefetch_related('lands').all()
        if not farmers:
            self.stdout.write(self.style.WARNING('No farmers found in database yet.'))
            return

        self.stdout.write(self.style.SUCCESS(f'Total Farmers: {farmers.count()}'))
        self.stdout.write('-' * 88)
        self.stdout.write(f"{'ID':<12} {'Name':<26} {'Mobile':<14} {'Village':<16} {'District':<14} {'Acres':>6}")
        self.stdout.write('-' * 88)
        for f in farmers:
            acres = sum(l.area_acres for l in f.lands.all())
            self.stdout.write(
                f"{f.id:<12} {f.full_name[:25]:<26} {f.mobile:<14} {f.village[:15]:<16} {f.district[:13]:<14} {acres:>6.2f}"
            )
