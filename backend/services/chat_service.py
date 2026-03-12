"""
Chatbot service powered by Groq (LLaMA 3).
Parses natural-language photo queries and returns relevant photos + actions.
"""

import os
import json
import re
from flask import current_app
from models import Photo, Person, Face
from app import db

SYSTEM_PROMPT = """You are Drishyamitra's AI photo assistant. 
The user manages a personal photo library. Parse their natural language request and return a JSON response.

Your JSON response MUST follow this schema:
{
  "intent": "search" | "send_email" | "send_whatsapp" | "organize" | "general",
  "person_names": ["name1", "name2"],   // people mentioned
  "time_filter": "last month" | "2022" | null,
  "event_filter": "Diwali" | "birthday" | null,
  "recipient": "email@example.com or phone number" | null,
  "message": "any message to send with photos" | null,
  "reply": "friendly conversational reply to the user"
}

Only return valid JSON. No markdown.
"""


def process_chat_query(user_id: int, user_message: str) -> dict:
    groq_key = current_app.config.get("GROQ_API_KEY", "")

    parsed = _call_groq(groq_key, user_message) if groq_key else _mock_parse(user_message)

    # Execute the intent
    result_photos = []
    action_taken  = None

    intent = parsed.get("intent", "general")
    person_names  = parsed.get("person_names", [])
    time_filter   = parsed.get("time_filter")
    event_filter  = parsed.get("event_filter")

    if intent in ("search", "send_email", "send_whatsapp"):
        result_photos = _query_photos(user_id, person_names, time_filter, event_filter)

    if intent == "send_email" and parsed.get("recipient"):
        from services.delivery_service import send_via_email
        ids = [p["id"] for p in result_photos]
        ok, detail = send_via_email(ids, parsed["recipient"], parsed.get("message", ""))
        action_taken = {"channel": "email", "recipient": parsed["recipient"], "success": ok, "detail": detail}

    elif intent == "send_whatsapp" and parsed.get("recipient"):
        from services.delivery_service import send_via_whatsapp
        ids = [p["id"] for p in result_photos]
        ok, detail = send_via_whatsapp(ids, parsed["recipient"], parsed.get("message", ""))
        action_taken = {"channel": "whatsapp", "recipient": parsed["recipient"], "success": ok, "detail": detail}

    return {
        "reply": parsed.get("reply", "Here are the results."),
        "intent": intent,
        "photos": result_photos,
        "action": action_taken,
        "parsed": parsed,
    }


def _query_photos(user_id: int, person_names: list, time_filter, event_filter) -> list:
    """Build a SQLAlchemy query from parsed intent fields."""
    query = Photo.query.filter_by(user_id=user_id)

    if event_filter:
        query = query.filter(
            db.or_(
                Photo.folder.ilike(f"%{event_filter}%"),
                Photo.tags.ilike(f"%{event_filter}%"),
            )
        )

    if time_filter:
        year_match = re.search(r"\b(20\d{2})\b", time_filter)
        if year_match:
            from sqlalchemy import extract
            query = query.filter(extract("year", Photo.uploaded_at) == int(year_match.group(1)))

    photos = query.all()

    if person_names:
        # Filter to photos that contain the named people
        people = (
            Person.query.filter(
                Person.user_id == user_id,
                Person.name.in_([n.title() for n in person_names]),
            ).all()
        )
        person_ids = {p.id for p in people}
        if person_ids:
            face_photo_ids = {
                f.photo_id
                for f in Face.query.filter(Face.person_id.in_(person_ids)).all()
            }
            photos = [p for p in photos if p.id in face_photo_ids]

    return [p.to_dict() for p in photos[:50]]


def _call_groq(api_key: str, message: str) -> dict:
    try:
        from groq import Groq
        client = Groq(api_key=api_key)
        response = client.chat.completions.create(
            model=current_app.config.get("GROQ_MODEL", "llama3-8b-8192"),
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user",   "content": message},
            ],
            temperature=0.2,
            max_tokens=500,
        )
        raw = response.choices[0].message.content.strip()
        return json.loads(raw)
    except Exception as e:
        current_app.logger.warning(f"Groq API error: {e}")
        return _mock_parse(message)


def _mock_parse(message: str) -> dict:
    """Fallback simple keyword parser when Groq is not configured."""
    msg_lower = message.lower()
    intent = "search"
    recipient = None

    if "email" in msg_lower or "send" in msg_lower:
        intent = "send_email"
        email_match = re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", message)
        if email_match:
            recipient = email_match.group(0)

    if "whatsapp" in msg_lower:
        intent = "send_whatsapp"

    return {
        "intent": intent,
        "person_names": [],
        "time_filter": None,
        "event_filter": None,
        "recipient": recipient,
        "message": None,
        "reply": f"I searched for: \"{message}\". Configure your GROQ_API_KEY for full natural language support.",
    }
