import json
from pathlib import Path
from contextlib import closing
import struct
import tempfile

import cv2
import numpy as np
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.test import Client, SimpleTestCase, TestCase, override_settings
from django.urls import reverse

from eyewear_pipeline.pipeline import CONVENTION, OUTPUTS, homography, photo, prepare, rectify, validate
from .models import Generation, Product, Publication, StaffRole
from .services import approve, publish
from .views import private_link

SAMPLE = Path(__file__).resolve().parents[1] / "samples/eyewear/synthetic-aurelia"


def assert_export(test, filename):
    data = filename.read_bytes()
    test.assertEqual(data[:4], b"glTF")
    version, size, count, chunk_type = struct.unpack_from("<IIII", data, 4)
    test.assertEqual((version, size, chunk_type), (2, len(data), 0x4E4F534A))
    gltf = json.loads(data[20:20+count])
    objects = {node["name"]: node for node in gltf["nodes"]}
    required = {"Frame_L", "Frame_R", "Frame_Bridge", "Lens_L", "Lens_R", "Temple_L", "Temple_R"}
    test.assertEqual(required, set(objects))

    def bounds(name):
        node = objects[name]
        test.assertNotIn("translation", node)
        test.assertNotIn("rotation", node)
        test.assertNotIn("scale", node)
        mesh = gltf["meshes"][node["mesh"]]
        return gltf["accessors"][mesh["primitives"][0]["attributes"]["POSITION"]]

    left, right = bounds("Lens_L"), bounds("Lens_R")
    test.assertAlmostEqual(left["max"][0] - left["min"][0], .050, places=5)
    test.assertAlmostEqual(left["max"][1] - left["min"][1], .038, places=5)
    test.assertAlmostEqual(right["min"][0] - left["max"][0], .021, places=5)
    test.assertAlmostEqual(bounds("Frame_R")["max"][0] - bounds("Frame_L")["min"][0], .132, places=5)
    test.assertLess(bounds("Temple_L")["min"][2], -.12)
    test.assertAlmostEqual(objects["Temple_L"]["extras"]["centerline_length_mm"], 140, places=3)
    test.assertEqual(gltf["materials"][1]["alphaMode"], "BLEND")


class CalibrationTests(SimpleTestCase):
    def test_homography_undoes_perspective(self):
        image = np.zeros((700, 1000, 3), np.uint8)
        corners = [[110, 100], [900, 135], [845, 550], [150, 505]]
        matrix = homography(corners, image)
        inverse = np.linalg.inv(matrix)
        plane = [[73.5, 44.25], [123.5, 44.25]]
        pixels = cv2.perspectiveTransform(np.float32(plane).reshape(-1, 1, 2), inverse)
        recovered = rectify(pixels, matrix)
        np.testing.assert_allclose(recovered, plane, atol=.001)
        self.assertAlmostEqual(float(recovered[1, 0]-recovered[0, 0])/1000, .05, places=6)

    def test_sample_is_constrained(self):
        _product, contours, temple, _hinges, comparison, _reference = prepare(SAMPLE)
        left, right = np.array(contours[0]), np.array(contours[1])
        self.assertAlmostEqual(np.ptp(left[:, 0]), 50)
        self.assertAlmostEqual(np.ptp(right[:, 1]), 38)
        self.assertAlmostEqual(right[:, 0].min() - left[:, 0].max(), 21)
        self.assertAlmostEqual(np.linalg.norm(np.diff(temple, axis=0), axis=1).sum(), 140, places=4)
        self.assertEqual(comparison["lens_0"]["front_opening_iou"], 1)

    def test_invalid_inputs(self):
        product = json.loads((SAMPLE / "product.json").read_text())
        del product["dimensions_mm"]["bridge_width"]
        with self.assertRaisesRegex(ValueError, "bridge_width"):
            validate(product)
        with self.assertRaisesRegex(ValueError, "calibration"):
            homography([[100, 100], [200, 100], [300, 100], [500, 100]], np.zeros((500, 600)))
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / "blur.jpg"
            cv2.imwrite(str(target), np.full((600, 800), 100, np.uint8))
            with self.assertRaisesRegex(ValueError, "sharpness"):
                photo(target)


class PermissionsTests(TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.enterContext(override_settings(PRIVATE_ROOT=Path(temporary.name)))
        users = get_user_model()
        self.admin = users.objects.create_user(username="admin")
        self.editor = users.objects.create_user(username="editor")
        self.customer = users.objects.create_user(username="customer", is_staff=True)
        StaffRole.objects.create(user=self.admin, role="admin")
        StaffRole.objects.create(user=self.editor, role="editor")
        product = json.loads((SAMPLE / "product.json").read_text())
        self.product = Product.objects.create(**product.pop("dimensions_mm"), **product)
        self.job = self.version()
        self.align = reverse("published-alignment", args=[self.product.sku])

    def version(self):
        job = Generation.objects.create(product=self.product, submitted_by=self.editor, status="draft")
        (job.directory / "output").mkdir(parents=True)
        (job.directory / "source").mkdir()
        for name in OUTPUTS:
            (job.directory / "output" / name).write_bytes(b"fixture")
        (job.directory / "source/front.jpg").write_bytes(b"fixture")
        (job.directory / "output/alignment.json").write_text(json.dumps({"sku": self.product.sku}))
        return job

    def test_direct_access(self):
        source = private_link(self.job, "source/front.jpg", self.editor)
        draft = private_link(self.job, "output/model.glb", self.editor)
        review = reverse("asset_staff:review", args=[self.job.pk])
        admin = reverse("asset_staff:asset_server_product_changelist")
        guessed = f"/unrouted-private/uploads/{self.job.pk}/front.jpg"
        for user in (None, self.customer):
            client = Client()
            if user:
                client.force_login(user)
            for endpoint in (review, admin):
                response = client.get(endpoint)
                self.assertEqual(response.status_code, 302)
                self.assertIn("/asset-admin/login/", response.url)
                response = client.post(endpoint, {"role": "admin", "action": "approve_drafts"})
                self.assertEqual(response.status_code, 302)
            for url in (source, draft):
                self.assertEqual(client.get(url).status_code, 403)
            self.assertEqual(client.get(guessed).status_code, 404)
            self.assertEqual(client.get(self.align).status_code, 404)
        self.client.force_login(self.editor)
        self.assertEqual(self.client.get(review).status_code, 200)
        with closing(self.client.get(source)) as response:
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response["Cache-Control"], "private, no-store")
        with closing(self.client.get(draft)) as response:
            self.assertEqual(response.status_code, 200)
        with self.assertRaises(PermissionError):
            approve(self.job, self.editor)
        with self.assertRaises(PermissionError):
            publish(self.job, self.editor)
        self.assertEqual(self.client.get(reverse("asset_staff:asset_server_staffrole_changelist")).status_code, 403)
        another = private_link(self.job, "output/model.glb", self.admin)
        self.assertEqual(self.client.get(another).status_code, 404)

    def test_approval_publication_and_rollback(self):
        with self.assertRaises(ValidationError):
            publish(self.job, self.admin)
        approve(self.job, self.admin)
        self.assertEqual(self.client.get(self.align).status_code, 404)
        publish(self.job, self.admin)
        first_url = self.client.get(self.align).json()["model_url"]
        with closing(self.client.get(first_url)) as response:
            self.assertEqual(response.status_code, 200)
        newer = self.version()
        approve(newer, self.admin)
        publish(newer, self.admin)
        self.assertEqual(self.client.get(first_url).status_code, 404)
        publish(self.job, self.admin)
        with closing(self.client.get(first_url)) as response:
            self.assertEqual(response.status_code, 200)
        self.assertEqual(Publication.objects.count(), 3)
        self.assertEqual(self.client.get(private_link(self.job, "source/front.jpg", self.admin)).status_code, 403)


class ExportedAssetTests(SimpleTestCase):
    def test_export_if_requested(self):
        import os
        output = os.environ.get("DAYNERA_TEST_EXPORT")
        if not output:
            self.skipTest("Point DAYNERA_TEST_EXPORT to the generated output directory")
        root = Path(output)
        assert_export(self, root / "model.glb")
        alignment = json.loads((root / "alignment.json").read_text())
        self.assertEqual(alignment["axes"], CONVENTION)
        self.assertEqual(alignment["units"], "m")
        self.assertEqual(alignment["bridge_anchor"], [0, 0, 0])
        self.assertTrue(alignment["synthetic"])
        self.assertEqual(json.loads((root / "manifest.json").read_text())["approval_status"], "draft")
