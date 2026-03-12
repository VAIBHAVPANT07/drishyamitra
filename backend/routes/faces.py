from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from models import Face, Person, Photo

faces_bp = Blueprint("faces", __name__)

@faces_bp.route("/unlabeled", methods=["GET"])
@jwt_required()
def unlabeled_faces():
    user_id = int(get_jwt_identity())
    faces = (
        Face.query.join(Photo)
        .filter(Photo.user_id == user_id, Face.labeled == False)
        .limit(50)
        .all()
    )
    return jsonify([f.to_dict() for f in faces]), 200

@faces_bp.route("/<int:face_id>/label", methods=["POST"])
@jwt_required()
def label_face(face_id):
    user_id = int(get_jwt_identity())
    data = request.get_json()
    if not data or "name" not in data:
        return jsonify({"error": "name is required"}), 400
    face = Face.query.get_or_404(face_id)
    person = Person.query.filter_by(user_id=user_id, name=data["name"]).first()
    if not person:
        person = Person(user_id=user_id, name=data["name"])
        db.session.add(person)
        db.session.flush()
    face.person_id = person.id
    face.labeled = True
    person.photo_count = (
        Face.query.filter_by(person_id=person.id, labeled=True).count() + 1
    )
    db.session.commit()
    return jsonify({"message": f"Face labeled as {person.name}", "person": person.to_dict()}), 200

@faces_bp.route("/people", methods=["GET"])
@jwt_required()
def list_people():
    user_id = int(get_jwt_identity())
    people = Person.query.filter_by(user_id=user_id).order_by(Person.photo_count.desc()).all()
    return jsonify([p.to_dict() for p in people]), 200

@faces_bp.route("/people/<int:person_id>/photos", methods=["GET"])
@jwt_required()
def person_photos(person_id):
    user_id = int(get_jwt_identity())
    person = Person.query.filter_by(id=person_id, user_id=user_id).first_or_404()
    faces  = Face.query.filter_by(person_id=person_id).all()
    photos = [face.photo.to_dict() for face in faces if face.photo]
    return jsonify({"person": person.to_dict(), "photos": photos}), 200