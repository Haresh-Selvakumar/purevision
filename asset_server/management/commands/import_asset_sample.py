import json
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError

from asset_server.models import Product, role_for
from asset_server.services import enqueue
from eyewear_pipeline.pipeline import VIEWS


class Command(BaseCommand):
    help = "Import the synthetic sample as a draft under an existing staff account."

    def add_arguments(self, parser):
        parser.add_argument("folder", type=Path)
        parser.add_argument("--staff", required=True)

    def handle(self, folder, **options):
        user = get_user_model().objects.filter(username=options["staff"]).first()
        if not user or role_for(user) == "customer":
            raise CommandError("Specify an existing staff account")
        metadata = json.loads((folder / "product.json").read_text(encoding="utf-8"))
        if metadata.get("synthetic") is not True:
            raise CommandError("This command is for labelled synthetic fixtures")
        if Product.objects.filter(sku=metadata["sku"]).exists():
            raise CommandError("The SKU already exists. Use the dashboard to edit and submit another version.")
        product = Product(**metadata.pop("dimensions_mm"), **metadata, edited_by=user)
        product.review = json.loads((folder / "review.json").read_text(encoding="utf-8"))
        for view in VIEWS:
            with (folder / f"{view}.jpg").open("rb") as photo:
                getattr(product, view).save(f"{view}.jpg", File(photo), save=False)
        product.full_clean()
        product.save()
        job = enqueue(product, user)
        self.stdout.write(str(job.pk))
