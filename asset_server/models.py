import uuid
from pathlib import Path

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

from eyewear_pipeline.pipeline import DIMENSIONS, validate


def upload_path(instance, filename):
    return f"{uuid.uuid4().hex}{Path(filename).suffix.lower()}"


def validate_photo(file):
    if file.size > 10 * 1024**2 or Path(file.name).suffix.lower() not in (".jpg", ".jpeg"):
        raise ValidationError("Upload a JPEG no larger than 10 MiB")
    header = file.read(3)
    file.seek(0)
    if header != b"\xff\xd8\xff":
        raise ValidationError("File is not a JPEG")


def validate_cad(file):
    if file.size > 30 * 1024**2 or Path(file.name).suffix.lower() not in (".glb", ".obj", ".stl", ".step", ".stp"):
        raise ValidationError("Upload a GLB, OBJ, STL or STEP file no larger than 30 MiB")


class StaffRole(models.Model):
    class Role(models.TextChoices):
        ADMIN = "admin", "Admin"
        EDITOR = "editor", "Editor"

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="asset_role")
    role = models.CharField(max_length=10, choices=Role)
    assigned_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT,
                                    related_name="assigned_asset_roles", null=True)

    def __str__(self):
        return f"{self.user} · {self.role}"


def role_for(user):
    if not user.is_authenticated or not user.is_active:
        return "customer"
    if user.is_superuser:
        return "admin"
    assignment = getattr(user, "asset_role", None)
    return assignment.role if assignment else "customer"


class Product(models.Model):
    sku = models.SlugField(max_length=48, unique=True)
    name = models.CharField(max_length=150)
    synthetic = models.BooleanField(default=False)
    material = models.CharField(max_length=20, default="acetate")
    frame_colour = models.CharField(max_length=7, default="#39251c")
    lens_colour = models.CharField(max_length=7, default="#99b9af")
    lens_opacity = models.FloatField(default=.18, help_text="0 = clear, 1 = opaque")
    frame_width = models.FloatField(help_text="Millimetres")
    lens_width = models.FloatField(help_text="Millimetres")
    lens_height = models.FloatField(help_text="Millimetres")
    bridge_width = models.FloatField(help_text="Millimetres")
    temple_length = models.FloatField(help_text="Millimetres along the centerline of the opened temple")
    front = models.FileField(upload_to=upload_path, validators=[validate_photo], blank=True)
    side = models.FileField(upload_to=upload_path, validators=[validate_photo], blank=True)
    top = models.FileField(upload_to=upload_path, validators=[validate_photo], blank=True)
    angled = models.FileField(upload_to=upload_path, validators=[validate_photo], blank=True)
    cad = models.FileField(upload_to=upload_path, validators=[validate_cad], blank=True)
    review = models.JSONField(default=dict, blank=True, help_text="Enter corrected pixel points using the review overlay and capture guide.")
    edited_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, null=True)
    published = models.ForeignKey("Generation", on_delete=models.PROTECT, null=True, blank=True,
                                  related_name="published_for")
    updated = models.DateTimeField(auto_now=True)

    def snapshot(self):
        return dict(sku=self.sku, name=self.name, synthetic=self.synthetic, material=self.material,
                    frame_colour=self.frame_colour, lens_colour=self.lens_colour, lens_opacity=self.lens_opacity,
                    dimensions_mm={key: getattr(self, key) for key in DIMENSIONS})

    def clean(self):
        super().clean()
        if any(getattr(self, key) is None for key in DIMENSIONS):
            return
        try:
            validate(self.snapshot())
        except (ValueError, TypeError, AttributeError) as error:
            raise ValidationError(str(error)) from error
        if self.pk and Product.objects.filter(pk=self.pk).exclude(sku=self.sku).exists():
            raise ValidationError({"sku": "SKU is fixed after creation"})

    def __str__(self):
        return f"{self.sku} · {self.name}"


class Generation(models.Model):
    class Status(models.TextChoices):
        QUEUED = "queued", "Queued"
        RUNNING = "running", "Running"
        REVIEW = "review", "Needs contour review"
        DRAFT = "draft", "Draft ready"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    status = models.CharField(max_length=10, choices=Status, default=Status.QUEUED)
    progress = models.CharField(max_length=80, default="Waiting for worker")
    error = models.TextField(blank=True)
    submitted_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="submitted_assets")
    created = models.DateTimeField(auto_now_add=True)
    started = models.DateTimeField(null=True)
    finished = models.DateTimeField(null=True)
    generated_by = models.CharField(max_length=100, blank=True)
    approved_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT,
                                    null=True, related_name="approved_assets")
    approved_at = models.DateTimeField(null=True)

    @property
    def directory(self):
        return settings.PRIVATE_ROOT / "versions" / str(self.id)


class Publication(models.Model):
    version = models.ForeignKey(Generation, on_delete=models.PROTECT)
    published_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    published_at = models.DateTimeField(auto_now_add=True)
