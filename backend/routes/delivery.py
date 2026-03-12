from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.delivery_service import send_via_email, send_via_whatsapp
from models import DeliveryHistory
from app import db
import json

delivery_bp = Blueprint("delivery", __name__)

@delivery_bp.route("/send", methods=["POST"])
@jwt_required()
def send_photos():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    required = ("photo_ids", "recipient", "channel")
    if not data or not all(k in data for k in required):
        return jsonify({"error": "photo_ids, recipient and channel are required"}), 400
    channel   = data["channel"].lower()
    photo_ids = data["photo_ids"]
    recipient = data["recipient"]
    message   = data.get("message", "")
    if channel == "email":
        success, detail = send_via_email(photo_ids, recipient, message)
    elif channel == "whatsapp":
        success, detail = send_via_whatsapp(photo_ids, recipient, message)
    else:
        return jsonify({"error": "channel must be 'email' or 'whatsapp'"}), 400
    record = DeliveryHistory(
        user_id=user_id,
        photo_ids=json.dumps(photo_ids),
        recipient=recipient,
        channel=channel,
        status="sent" if success else "failed",
        message=message,
    )
    db.session.add(record)
    db.session.commit()
    return jsonify({
        "success": success,
        "detail": detail,
        "delivery_id": record.id,
    }), 200 if success else 500

@delivery_bp.route("/history", methods=["GET"])
@jwt_required()
def delivery_history():
    user_id = int(get_jwt_identity())
    records = (
        DeliveryHistory.query.filter_by(user_id=user_id)
        .order_by(DeliveryHistory.delivered_at.desc())
        .limit(50)
        .all()
    )
    return jsonify([r.to_dict() for r in records]), 200