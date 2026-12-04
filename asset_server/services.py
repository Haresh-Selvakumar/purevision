from pathlib import Path
import shutil

from django.core.exceptions import ValidationError
from django.db import transaction
from django.utils import timezone

from eyewear_pipeline.pipeline import OUTPUTS, VIEWS, dump
from .models import Generation, Product, Publication, role_for


def enqueue(product, user):
    if role_for(user) not in {"editor", "admin"}:
        raise PermissionError
    product.full_clean()
    missing = [view for view in VIEWS if not getattr(product, view)]
    if missing:
        raise ValidationError("Missing photos: " + ", ".join(missing))
    job = Generation(product=product, submitted_by=user)
    source = job.directory / "source"
    source.mkdir(parents=True, exist_ok=False)
    try:
        for view in VIEWS:
            with getattr(product, view).open("rb") as image, (source / f"{view}.jpg").open("xb") as target:
                shutil.copyfileobj(image, target)
        if product.cad:
            name = "reference" + Path(product.cad.name).suffix.lower()
            with product.cad.open("rb") as obj, (source / name).open("xb") as target:
                shutil.copyfileobj(obj, target)
        dump(source / "product.json", {**product.snapshot(), "edited_by": product.edited_by_id})
        dump(source / "review.json", product.review)
        job.save(force_insert=True)
    except Exception:
        shutil.rmtree(job.directory)
        raise
    return job


def approve(job, user):
    if role_for(user) != "admin":
        raise PermissionError
    if any(not (job.directory / "output" / name).is_file() for name in OUTPUTS):
        raise ValidationError("Generation needs all review outputs before approval")
    changed = Generation.objects.filter(pk=job.pk, status=Generation.Status.DRAFT, approved_at=None).update(
        approved_by=user, approved_at=timezone.now())
    if not changed:
        raise ValidationError("Only an unapproved completed draft may be approved")


@transaction.atomic
def publish(job, user):
    if role_for(user) != "admin":
        raise PermissionError
    version = Generation.objects.get(pk=job.pk)
    if not version.approved_at or version.status != Generation.Status.DRAFT:
        raise ValidationError("Approve the asset before publishing")
    Product.objects.filter(pk=version.product_id).update(published=version)
    Publication.objects.create(version=version, published_by=user)
