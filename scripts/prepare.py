"""Rebuild the sign templates from the CC BY 4.0 dataset. No photos are saved."""
import json
import sys
from pathlib import Path

import mediapipe as mp
import numpy as np

dataset, model = map(Path, sys.argv[1:])
root = Path(__file__).resolve().parents[1] / "data"
root.mkdir(exist_ok=True)
options = mp.tasks.vision.HandLandmarkerOptions(
    base_options=mp.tasks.BaseOptions(model_asset_path=str(model)),
    min_hand_detection_confidence=0.45,
)
templates = {}
with mp.tasks.vision.HandLandmarker.create_from_options(options) as detector:
    for image in sorted((dataset / "train/images").glob("*.jpg")):
        label = image.name[0].upper()
        result = detector.detect(mp.Image.create_from_file(str(image)))
        if not result.hand_landmarks:
            continue
        xy = np.array([(p.x, p.y) for p in result.hand_landmarks[0]])
        xy -= xy[0].copy()
        xy /= np.max(np.linalg.norm(xy, axis=1))
        if xy[5, 0] > xy[17, 0]:
            xy[:, 0] *= -1
        templates.setdefault(label, []).append(xy.flatten())

# Put a representative upright hand first for the illustrated alphabet.
for label, rows in templates.items():
    sample = [v for v in rows if v[19] < -0.25] or rows
    center = np.median(sample, axis=0)
    rows.sort(key=lambda v: np.linalg.norm(v - center))
    templates[label] = [(v * 1000).round().astype(int).tolist() for v in rows]
    print(label, len(rows))
assert len(templates) == 26
(root / "hands.json").write_text(json.dumps(templates, separators=(",", ":")) + "\n")
