import os
import socket
import subprocess
import time

import cv2

from django.core.management.base import BaseCommand
from django.utils import timezone

from eyewear_pipeline.pipeline import generate, guide
from asset_server.models import Generation


class Command(BaseCommand):
    help = "Claim and process queued eyewear jobs. Run separately from the web process."

    def add_arguments(self, parser):
        parser.add_argument("--once", action="store_true")
        parser.add_argument("--blender", default=os.environ.get("DAYNERA_BLENDER", "blender"))

    def handle(self, **options):
        states = Generation.Status
        while True:
            job = Generation.objects.filter(status=states.QUEUED).order_by("created").first()
            if job and Generation.objects.filter(pk=job.pk, status=states.QUEUED).update(
                status=states.RUNNING, started=timezone.now(), progress="Extracting front contours",
                generated_by=f"{socket.gethostname()}:{os.getpid()}"[:100]
            ):
                self.process(job, options["blender"])
            if options["once"]:
                return
            time.sleep(2)

    def process(self, job, blender):
        states = Generation.Status
        source = job.directory / "source"
        status, progress, error = states.DRAFT, "Ready for staff review", ""
        try:
            guide(source, job.directory / "guide")
            Generation.objects.filter(pk=job.pk).update(progress="Checking calibration and building mesh")
            generate(source, job.directory / "output", blender)
        except (OSError, TypeError, AttributeError, KeyError, ValueError, OverflowError, cv2.error,
                subprocess.SubprocessError) as problem:
            status = states.REVIEW if isinstance(problem, (TypeError, KeyError, ValueError)) else states.FAILED
            progress = "Review inputs and submit a new version"
            error = str(problem).replace(str(job.directory), "[version]")[:2000]
            self.stderr.write(f"{job.pk}: {error}")
        Generation.objects.filter(pk=job.pk, status=states.RUNNING).update(
            status=status, progress=progress, error=error, finished=timezone.now())
