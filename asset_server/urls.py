from django.urls import path

from .admin import staff
from . import views

urlpatterns = [
    path("asset-admin/", staff.urls),
    path("asset-private/<str:token>/", views.staff_file, name="private-asset"),
    path("api/eyewear/<slug:sku>/alignment.json", views.alignment, name="published-alignment"),
    path("api/eyewear/<slug:sku>/<uuid:version>/model.glb", views.model, name="published-model"),
]
