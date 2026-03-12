from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.chat_service import process_chat_query

chat_bp = Blueprint("chat", __name__)

@chat_bp.route("/query", methods=["POST"])
@jwt_required()
def chat_query():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    if not data or "message" not in data:
        return jsonify({"error": "message is required"}), 400
    result = process_chat_query(user_id, data["message"])
    return jsonify(result), 200

@chat_bp.route("/history", methods=["GET"])
@jwt_required()
def chat_history():
    return jsonify({"history": []}), 200