import json
from django.core import signing
from django.http import FileResponse, Http404, HttpResponseForbidden, JsonResponse
from django.urls import reverse
from django.views.decorators.http import require_safe

from eyewear_pipeline.pipeline import OUTPUTS, VIEWS
from .models import Generation, Product, role_for

SALT = "daynera-asset-preview-v1"
SOURCES = {"source/" + name for name in (
    "product.json", "review.json", *(f"{view}.jpg" for view in VIEWS),
    "reference.glb", "reference.obj", "reference.stl", "reference.step", "reference.stp")}
PRIVATE_FILES = SOURCES | {f"output/{name}" for name in OUTPUTS} | {"guide/contours.png", "guide/suggestions.json"}


def private_link(job, name, user):
    token = signing.dumps([str(job.pk), name, user.pk], salt=SALT)
    return reverse("private-asset", args=[token])


@require_safe
def staff_file(request, token):
    if role_for(request.user) not in {"admin", "editor"}:
        return HttpResponseForbidden()
    try:
        job_id, name, user_id = signing.loads(token, salt=SALT, max_age=300)
    except (signing.BadSignature, TypeError, ValueError):
        raise Http404
    if user_id != request.user.pk or name not in PRIVATE_FILES:
        raise Http404
    job = Generation.objects.filter(pk=job_id).first()
    path = job.directory / name if job else None
    if not path or not path.is_file():
        raise Http404
    if name == "output/manifest.json":
        with path.open(encoding="utf-8") as stream:
            data = json.load(stream)
        data.update(approval_status="approved" if job.approved_at else "draft", version=str(job.pk),
                    submitted_by=job.submitted_by_id, generated_by=job.generated_by,
                    approved_by=job.approved_by_id, approved_at=job.approved_at,
                    publications=list(job.publication_set.values("published_by_id", "published_at")))
        response = JsonResponse(data)
    else:
        response = FileResponse(path.open("rb"), as_attachment=name.startswith("source/reference."))
    response["Cache-Control"] = "private, no-store"
    response["X-Content-Type-Options"] = "nosniff"
    return response


def published(sku):
    product = Product.objects.select_related("published").filter(sku=sku, published__approved_at__isnull=False,
                                                                published__status=Generation.Status.DRAFT).first()
    if not product:
        raise Http404
    return product.published


@require_safe
def alignment(request, sku):
    job = published(sku)
    filename = job.directory / "output" / "alignment.json"
    if not filename.is_file():
        raise Http404
    with filename.open(encoding="utf-8") as stream:
        data = json.load(stream)
    data["model_url"] = reverse("published-model", args=[sku, job.pk])
    data["approval_status"] = "approved"
    response = JsonResponse(data)
    response["Cache-Control"] = "no-cache"
    return response


@require_safe
def model(request, sku, version):
    job = published(sku)
    filename = job.directory / "output" / "model.glb"
    if job.pk != version or not filename.is_file():
        raise Http404
    response = FileResponse(filename.open("rb"), content_type="model/gltf-binary")
    response["Cache-Control"] = "no-cache"
    return response
