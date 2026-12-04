# Eyewear asset pipeline

This milestone supports one full-rim acetate design at a time. The included Aurelia input is **synthetic**, including its “photos,” dimensions and review markings. The catalogue SKU is reused so the demo can load in the existing try-on. Staff explicitly approve and publish each version.

## Local setup

Use Python 3.13, [Django 5.2.20](https://www.djangoproject.com/download/), OpenCV headless 4.12.0.88, NumPy 2.2.6, Blender 5.1.2, and the repository's Node.js 24 / npm setup. Blender is a separate executable. Run from the repository root.

~~~powershell
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements-assets.txt
npm ci
$env:DAYNERA_DEV='1'
$env:DAYNERA_BLENDER='C:\Program Files\Blender Foundation\Blender 5.1\blender.exe'
.venv\Scripts\python.exe manage_assets.py migrate
.venv\Scripts\python.exe manage_assets.py createsuperuser
~~~

On macOS/Linux use the venv's bin/python and set the same environment variables with export. Use Blender's full executable path if it is absent from PATH.

Run in separate terminals with the relevant environment variables set in each.

~~~powershell
.venv\Scripts\python.exe manage_assets.py runserver 127.0.0.1:8000
.venv\Scripts\python.exe manage_assets.py asset_worker
npm run dev
~~~

Open the staff dashboard at http://127.0.0.1:8000/asset-admin/ and the storefront at the URL printed by Vite. The Vite development proxy forwards the public asset API to Django. Staff sign in with Django accounts, separate from the demo storefront member portal. To provision another user, run manage_assets.py shell and use Django's get_user_model().objects.create_user, then manage_assets.py changepassword USERNAME. A signed-in Admin assigns the account an Admin or Editor role under Staff roles. A user without an assignment is a Customer. Remove the role assignment to revoke asset access.

## Capture

Use an undistorted JPEG between 480 and 5000 pixels per edge, at most 10 MiB, with sharp focus, diffuse lighting and a plain contrasting background. Remove EXIF orientation ambiguity by saving the displayed pixel orientation into the file before marking points. Use a tripod, avoid wide-angle lenses and keep the frame near the image center. If a calibrated lens profile is available, undistort before marking. The tool rectifies planar perspective, not radial lens distortion or depth parallax.

| View | Position and marks |
| --- | --- |
| front.jpg | Straight-on, both eyes at the same height. Put a rigid 200 × 100 mm rectangle in the rim plane. Mark its corners clockwise from top left, both inner lens openings, the bridge centre and both hinge centres. |
| side.jpg | Camera perpendicular to the first opened temple. Put the calibration rectangle in that side plane. Hinge on the left, tip on the right. Mark hinge, bend stations and tip along the temple centreline. |
| top.jpg | Directly above the open frame with the same hinge-to-tip direction left to right. Put the rectangle in the top reference plane. Mark the same temple stations. Mark the temple on the side where image-down corresponds to outward movement. Identify inward/outward by comparing the temple to the frame center. |
| angled.jpg | Three-quarter reference showing front, bridge, hinge and temple together. Used for visual review. |

Measure in millimetres. Total frame width is the front assembly's outer width, lens width and height are the maximum horizontal and vertical box spans of one lens opening, bridge width is the nearest horizontal distance between the two opening boxes, and temple length follows the opened centreline from hinge to tip. Record both lenses and temples separately outside this tool if they differ materially. This version applies the supplied lens dimensions to both openings and mirrors one reconstructed temple.

Submit optional GLB, OBJ, STL or STEP up to 30 MiB. The worker retains it as a private reference without executing or importing it. The deterministic OpenCV and Blender stages are separate from queue and publication code. A later reconstruction provider can consume the same job snapshot and implement the same draft output contract.

## Staff review and release

1. Save a product draft with SKU, measurements, material, colours, opacity and four JPEGs. From Products, select the row and use **Submit generation**. The worker saves suggestions and an overlay before requiring contour review. Refresh Generation jobs to see status.
2. Open the job's **Open review** page. Click a reference or overlay to read original pixel coordinates. Use the suggested contours where accurate and edit the points where needed. In the product's **Review** JSON, enter calibration rectangles by view, two contour polygons ordered image-left then image-right, bridge point, both hinge points in hinge_y, and matching side/top temple stations. Set reviewed to true only when the marks and view orientation have been checked. The sample review.json shows the exact structure.
3. Save and submit again. Each submission creates a version ID and snapshots the inputs. The worker reports invalid inputs and does not publish anything. For retry after an interrupted worker, submit a fresh job. A timed-out Blender process is recorded as failed. Inspect a killed worker's running record and logs before abandoning it.
4. Inspect the render and numeric report. The validation report compares the two calibrated front opening silhouettes with constrained geometry. Use the side and angled renders for manual silhouette review. Resolve errors or explicitly accept known estimates before approving.
5. An Admin uses **Approve selected generated drafts**, then **Publish the selected approved version**. To roll back, publish a previous approved version. The database records who submitted, processed, approved and published each version, and Django admin records product edits and role changes.

To queue the sample after creating your local staff account:

~~~powershell
.venv\Scripts\python.exe manage_assets.py import_asset_sample samples/eyewear/synthetic-aurelia --staff YOUR_STAFF_USERNAME
~~~

For an independent CLI run:

~~~powershell
.venv\Scripts\python.exe -m eyewear_pipeline.pipeline guide samples/eyewear/synthetic-aurelia .asset-state/sample-guide
.venv\Scripts\python.exe -m eyewear_pipeline.pipeline generate samples/eyewear/synthetic-aurelia .asset-state/sample-output
~~~

Both commands require a new output directory. Regenerate the source fixture with python -m eyewear_pipeline.synthetic PATH using a new path. Source files, model topology and geometry are repeatable with pinned tools. Blender render pixels and encoded GLB bytes may differ by platform or exporter. The manifest captures per-file input and output hashes plus generator settings.

## Outputs and hosting

- **model.glb** contains Frame_L, Frame_R, Frame_Bridge, Lens_L, Lens_R, Temple_L and Temple_R. Names L and R correspond to negative and positive X as viewed from the front. Positive Y is up, positive Z points toward the viewer and temples extend toward negative Z. Units are metres. The bridge anchor is [0, 0, 0].
- **alignment.json** contains SKU, dimensions in millimetres, axes, bridge anchor and the synthetic flag. The public API adds the approved status and versioned GLB URL. The renderer uses a fixed conversion from metres to studio units and an approximate visual hinge for folding.
- **front.png, side.png, angled.png** are orthographic review renders. **report.json** records dimensions, deviations, calibrated front opening overlap, temple path comparison and unresolved issues.
- **manifest.json** captures hashes, tool versions, measurement provenance and the immutable draft state at generation. The authenticated dashboard serves an enriched view with the current approval and publication audit.

The default database and private file store are under .asset-state, outside Vite's public tree. Keep them on a persistent volume restricted to the service accounts. Back up the database and files together. The web process returns private files only after checking current staff permissions and a signed, user-bound link with a five-minute lifetime. Only a currently published approved GLB and its alignment are exposed through /api/eyewear. Static-only hosting falls back to procedural frames.

For hosted use, put a real Django WSGI server and a single Blender worker behind HTTPS on a persistent host. Route /asset-admin/, /asset-private/, /staff-static/ and /api/eyewear/ to the backend or staff-static directory as appropriate. Serve the Vite build at the same origin. Apply request-body limits at the proxy, rate-limit staff login, and run the worker under a restricted OS account without network access. Set DAYNERA_STATE, DAYNERA_SECRET_KEY and DAYNERA_HOSTS, leave DAYNERA_DEV unset, and configure the HTTPS proxy header only behind a proxy that sets it itself. Run collectstatic. Do not map the private or state directory to HTTP. SQLite is for the single-host milestone. No external service or new Vercel deployment is required for local review.

## Verification

~~~powershell
npm run build
$env:DAYNERA_DEV='1'
$env:DAYNERA_TEST_EXPORT=(Resolve-Path .asset-state/sample-output).Path
.venv\Scripts\python.exe manage_assets.py test asset_server
~~~

The tests cover perspective calibration, millimetre-to-metre conversion, invalid inputs, synthetic geometry and GLB bounds and orientation. The access tests exercise direct staff pages and signed file URLs for anonymous users, customers and staff, approval/publication separation, and rollback. With no DAYNERA_TEST_EXPORT, the generated GLB check is skipped.

Real frame photographs, real measurements, validated lens distortion profiles, side/top silhouette agreement, physical accuracy and device-specific try-on still need testing. The model does not prove physical fit, determine lens prescription, or measure wearer PD.
