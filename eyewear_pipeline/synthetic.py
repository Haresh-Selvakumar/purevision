"""Deterministic synthetic photographs and manually authored review fixture."""
import argparse
from pathlib import Path

import cv2
import numpy as np

from .pipeline import dump


def sample(folder):
    folder.mkdir(parents=True, exist_ok=False)
    calibration = [[100, 100], [900, 100], [900, 500], [100, 500]]
    left = [[258, 255], [276, 236], [418, 236], [458, 252], [458, 355], [429, 388],
            [289, 388], [258, 360]]
    right = [[1000-x, y] for x, y in reversed(left)]
    front = np.full((600, 1000, 3), 246, np.uint8)
    for poly in (left, right):
        cv2.polylines(front, [np.int32(poly)], True, (38, 30, 32), 18, cv2.LINE_AA)
    cv2.line(front, (456, 278), (544, 278), (38, 30, 32), 15, cv2.LINE_AA)
    side = [[195, 228], [345, 228], [601, 241], [738, 298]]
    top = [[195, 228], [345, 227], [601, 224], [738, 212]]
    for view, points in (("side", side), ("top", top)):
        img = np.full_like(front, 246)
        cv2.polylines(img, [np.int32(points)], False, (25, 22, 22), 16, cv2.LINE_AA)
        for x, y in calibration:
            cv2.drawMarker(img, (x, y), (0, 0, 0), markerSize=32, thickness=3)
        cv2.imwrite(str(folder / f"{view}.jpg"), img)
    for x, y in calibration:
        cv2.drawMarker(front, (x, y), (0, 0, 0), markerSize=32, thickness=3)
    cv2.imwrite(str(folder / "front.jpg"), front)
    transform = cv2.getPerspectiveTransform(np.float32([[0,0],[999,0],[999,599],[0,599]]),
                                            np.float32([[95,80],[870,4],[957,530],[44,582]]))
    cv2.imwrite(str(folder / "angled.jpg"), cv2.warpPerspective(front, transform, (1000,600),
                                                                borderValue=(246,246,246)))
    dump(folder / "product.json", {
        "sku": "DYN-AT-101", "name": "Synthetic Aurelia demonstration", "synthetic": True,
        "material": "acetate", "frame_colour": "#39251c", "lens_colour": "#99b9af", "lens_opacity": .18,
        "dimensions_mm": {"frame_width": 132, "lens_width": 50, "lens_height": 38,
                          "bridge_width": 21, "temple_length": 140}})
    dump(folder / "review.json", {"reviewed": True, "calibration": {v: calibration for v in ("front","side","top")},
                                 "contours": [left, right], "bridge": [500,278],
                                 "temple": {"side": side, "top": top}, "hinge_y": [[254, 268], [746, 268]]})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    sample(parser.parse_args().folder)
