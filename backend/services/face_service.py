"""
Face detection & recognition service using DeepFace.
Models: Facenet512 (recognition) + RetinaFace (detection)
"""

import os
import json
import numpy as np
from flask import current_app
from app import db
from models import Face, Person, Photo


def process_photo_faces(photo_id: int, image_path: str):
    """Detect faces in an image and attempt recognition against known people."""
    try:
        from deepface import DeepFace
    except ImportError:
        current_app.logger.warning("DeepFace not installed — skipping face processing.")
        return

    model_name      = current_app.config.get("DEEPFACE_MODEL", "Facenet512")
    detector_backend= current_app.config.get("DEEPFACE_DETECTOR", "retinaface")
    threshold       = current_app.config.get("FACE_RECOGNITION_THRESHOLD", 0.40)

    # 1. Detect all faces
    try:
        detections = DeepFace.extract_faces(
            img_path=image_path,
            detector_backend=detector_backend,
            enforce_detection=False,
        )
    except Exception as e:
        current_app.logger.warning(f"Face extraction failed: {e}")
        return

    photo = Photo.query.get(photo_id)
    if not photo:
        return

    known_people = Person.query.filter_by(user_id=photo.user_id).all()

    for det in detections:
        confidence = float(det.get("confidence", 0))
        if confidence < 0.5:
            continue  # skip low-confidence detections

        facial_area = det.get("facial_area", {})
        bbox = json.dumps({
            "x": facial_area.get("x", 0),
            "y": facial_area.get("y", 0),
            "w": facial_area.get("w", 0),
            "h": facial_area.get("h", 0),
        })

        # 2. Generate embedding for this face
        embedding_vector = None
        matched_person   = None
        try:
            rep = DeepFace.represent(
                img_path=image_path,
                model_name=model_name,
                detector_backend=detector_backend,
                enforce_detection=False,
            )
            if rep:
                embedding_vector = rep[0]["embedding"]
                # 3. Try to match against known people
                matched_person = _find_matching_person(
                    embedding_vector, known_people, threshold
                )
        except Exception as e:
            current_app.logger.warning(f"Embedding generation failed: {e}")

        face = Face(
            photo_id=photo_id,
            person_id=matched_person.id if matched_person else None,
            bounding_box=bbox,
            confidence=confidence,
            embedding=json.dumps(embedding_vector) if embedding_vector else None,
            labeled=matched_person is not None,
        )
        db.session.add(face)

        if matched_person:
            matched_person.photo_count = (matched_person.photo_count or 0) + 1

    db.session.commit()


def _find_matching_person(embedding: list, people: list, threshold: float):
    """Return the closest matching Person or None."""
    best_person = None
    best_dist   = float("inf")
    emb_array   = np.array(embedding)

    for person in people:
        if not person.face_encoding:
            continue
        try:
            known = np.array(json.loads(person.face_encoding))
            # Cosine distance
            dot   = np.dot(emb_array, known)
            norms = np.linalg.norm(emb_array) * np.linalg.norm(known)
            dist  = 1 - (dot / norms) if norms > 0 else 1.0
            if dist < best_dist:
                best_dist   = dist
                best_person = person
        except Exception:
            continue

    return best_person if best_dist <= threshold else None
