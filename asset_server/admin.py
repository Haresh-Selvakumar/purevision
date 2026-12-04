from django import forms
from django.contrib import admin, messages
from django.contrib.auth.forms import AuthenticationForm
from django.core.exceptions import ValidationError
from django.template.response import TemplateResponse
from django.urls import path, reverse
from django.utils.html import format_html

from eyewear_pipeline.pipeline import VIEWS
from .models import Generation, Product, Publication, StaffRole, role_for
from .services import approve, enqueue, publish
from .views import PRIVATE_FILES, private_link


class StaffLogin(AuthenticationForm):
    def confirm_login_allowed(self, user):
        super().confirm_login_allowed(user)
        if role_for(user) == "customer":
            raise ValidationError("A staff account is required.")


class StaffSite(admin.AdminSite):
    site_header = "Daynera asset studio"
    site_title = "Daynera staff"
    index_title = "Eyewear model management"
    login_form = StaffLogin
    site_url = "/"

    def has_permission(self, request):
        return role_for(request.user) in {"admin", "editor"}


staff = StaffSite(name="asset_staff")


class StaffModel(admin.ModelAdmin):
    def has_module_permission(self, request):
        return staff.has_permission(request)

    def has_view_permission(self, request, obj=None):
        return staff.has_permission(request)

    def has_add_permission(self, request):
        return staff.has_permission(request)

    def has_change_permission(self, request, obj=None):
        return staff.has_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


class AdministratorsOnly(StaffModel):
    def has_module_permission(self, request):
        return role_for(request.user) == "admin"

    def has_view_permission(self, request, obj=None):
        return role_for(request.user) == "admin"

    has_change_permission = has_view_permission
    has_add_permission = has_module_permission


@admin.register(StaffRole, site=staff)
class RoleAdmin(AdministratorsOnly):
    list_display = ("user", "role", "assigned_by")
    readonly_fields = ("assigned_by",)

    def save_model(self, request, obj, form, change):
        obj.assigned_by = request.user
        super().save_model(request, obj, form, change)

    def has_delete_permission(self, request, obj=None):
        return role_for(request.user) == "admin" and (obj is None or obj.user_id != request.user.pk)


class ProductForm(forms.ModelForm):
    class Meta:
        model = Product
        fields = "__all__"
        widgets = {name: forms.FileInput for name in (*VIEWS, "cad")}


@admin.register(Product, site=staff)
class ProductAdmin(StaffModel):
    form = ProductForm
    list_display = ("sku", "name", "synthetic", "published", "edited_by", "updated")
    search_fields = ("sku", "name")
    readonly_fields = ("published", "edited_by")
    actions = ("submit_generation",)

    def save_model(self, request, obj, form, change):
        obj.edited_by = request.user
        if change:
            changed = set(form.changed_data) - {"published"}
            obj.save(update_fields=changed | {"edited_by", "updated"})
        else:
            super().save_model(request, obj, form, change)

    @admin.action(description="Submit generation for selected products")
    def submit_generation(self, request, queryset):
        for product in queryset:
            try:
                job = enqueue(product, request.user)
                self.message_user(request, f"Queued {product.sku} · {job.pk}")
            except ValidationError as error:
                self.message_user(request, f"{product.sku}: {' '.join(error.messages)}", messages.ERROR)


@admin.register(Generation, site=staff)
class GenerationAdmin(StaffModel):
    list_display = ("product", "status", "progress", "created", "submitted_by", "approved_by", "inspect")
    list_filter = ("status",)
    readonly_fields = tuple(field.name for field in Generation._meta.fields)
    actions = ("approve_drafts", "publish_versions")

    def has_add_permission(self, request):
        return False

    @admin.display(description="Review")
    def inspect(self, job):
        return format_html('<a href="{}">Open review</a>', reverse("asset_staff:review", args=[job.pk]))

    def get_urls(self):
        return [path("<uuid:job_id>/review/", self.admin_site.admin_view(self.review), name="review")] + super().get_urls()

    def review(self, request, job_id):
        from django.shortcuts import get_object_or_404
        job = get_object_or_404(Generation, pk=job_id)
        links = {name: private_link(job, name, request.user) for name in sorted(PRIVATE_FILES)
                 if (job.directory / name).is_file() and
                 (not name.startswith("output/") or job.status == Generation.Status.DRAFT)}
        images = {name: url for name, url in links.items() if name.endswith((".jpg", ".png"))}
        return TemplateResponse(request, "asset_server/review.html", {
            **self.admin_site.each_context(request), "title": f"Review {job.product.sku}", "job": job,
            "links": links, "images": images,
        })

    def get_actions(self, request):
        return super().get_actions(request) if role_for(request.user) == "admin" else {}

    @admin.action(description="Approve selected generated drafts")
    def approve_drafts(self, request, queryset):
        self.process(request, queryset, approve)

    @admin.action(description="Publish the selected approved version (or roll back)")
    def publish_versions(self, request, queryset):
        if queryset.count() != 1:
            self.message_user(request, "Select one approved version.", messages.ERROR)
            return
        self.process(request, queryset, publish)

    def process(self, request, queryset, operation):
        if role_for(request.user) != "admin":
            from django.core.exceptions import PermissionDenied
            raise PermissionDenied
        for job in queryset:
            try:
                operation(job, request.user)
                self.log_change(request, job, operation.__name__)
                self.message_user(request, f"{operation.__name__.capitalize()} succeeded for {job.pk}")
            except ValidationError as error:
                self.message_user(request, " ".join(error.messages), messages.ERROR)


@admin.register(Publication, site=staff)
class PublicationAdmin(StaffModel):
    list_display = ("version", "published_by", "published_at")
    readonly_fields = list_display

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
