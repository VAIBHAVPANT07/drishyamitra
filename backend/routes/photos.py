import os
import uuid
from flask import Blueprint, request, jsonify, current_app, send_from_directory
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from app import db
from models import Photo
from services.face_service import process_photo_faces

photos_bp = Blueprint("photos", __name__)

def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower()
        in current_app.config["ALLOWED_EXTENSIONS"]
    )

@photos_bp.route("/upload", methods=["POST"])
@jwt_required()
def upload_photo():
    user_id = int(get_jwt_identity())
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400
    files = request.files.getlist("file")
    uploaded = []
    for file in files:
        if not file or not allowed_file(file.filename):
            continue
        ext = file.filename.rsplit(".", 1)[1].lower()
        unique_name = f"{uuid.uuid4().hex}.{ext}"
        save_path = os.path.join(current_app.config["UPLOAD_FOLDER"], unique_name)
        file.save(save_path)
        photo = Photo(
            user_id=user_id,
            filename=unique_name,
            original_name=secure_filename(file.filename),
            file_path=save_path,
        )
        db.session.add(photo)
        db.session.flush()
        try:
            process_photo_faces(photo.id, save_path)
        except Exception as e:
            current_app.logger.warning(f"Face processing error for {unique_name}: {e}")
        photo.processed = True
        uploaded.append(photo.to_dict())
    db.session.commit()
    return jsonify({"uploaded": len(uploaded), "photos": uploaded}), 201

@photos_bp.route("/", methods=["GET"])
@jwt_required()
def list_photos():
    user_id = int(get_jwt_identity())
    folder  = request.args.get("folder")
    tag     = request.args.get("tag")
    page    = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 20))
    q = Photo.query.filter_by(user_id=user_id)
    if folder:
        q = q.filter_by(folder=folder)
    if tag:
        q = q.filter(Photo.tags.contains(tag))
    paginated = q.order_by(Photo.uploaded_at.desc()).paginate(page=page, per_page=per_page)
    return jsonify({
        "photos": [p.to_dict() for p in paginated.items],
        "total": paginated.total,
        "pages": paginated.pages,
        "page": page,
    }), 200

@photos_bp.route("/<int:photo_id>", methods=["GET"])
@jwt_required()
def get_photo(photo_id):
    user_id = int(get_jwt_identity())
    photo = Photo.query.filter_by(id=photo_id, user_id=user_id).first_or_404()
    return jsonify(photo.to_dict()), 200

@photos_bp.route("/<int:photo_id>", methods=["DELETE"])
@jwt_required()
def delete_photo(photo_id):
    user_id = int(get_jwt_identity())
    photo = Photo.query.filter_by(id=photo_id, user_id=user_id).first_or_404()
    try:
        os.remove(photo.file_path)
    except OSError:
        pass
    db.session.delete(photo)
    db.session.commit()
    return jsonify({"message": "Photo deleted"}), 200

@photos_bp.route("/file/<path:filename>")
@jwt_required()
def serve_photo(filename):
    return send_from_directory(current_app.config["UPLOAD_FOLDER"], filename)

@photos_bp.route("/folders", methods=["GET"])
@jwt_required()
def list_folders():
    user_id = int(get_jwt_identity())
    rows = (
        db.session.query(Photo.folder, db.func.count(Photo.id))
        .filter_by(user_id=user_id)
        .group_by(Photo.folder)
        .all()
    )
    return jsonify([{"folder": r[0], "count": r[1]} for r in rows]), 200