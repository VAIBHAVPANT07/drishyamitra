"""
Delivery service: send photos via Gmail (SMTP App Password) or WhatsApp API.
"""

import os
import smtplib
import json
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.image import MIMEImage
from flask import current_app
from models import Photo


def send_via_email(photo_ids: list, recipient: str, message: str = "") -> tuple[bool, str]:
    """Send photos to recipient via Gmail SMTP."""
    gmail_user = current_app.config.get("GMAIL_USER", "")
    gmail_pass = current_app.config.get("GMAIL_APP_PASSWORD", "")

    if not gmail_user or not gmail_pass:
        return False, "Gmail credentials not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD in .env"

    photos = Photo.query.filter(Photo.id.in_(photo_ids)).all()
    if not photos:
        return False, "No photos found for the given IDs"

    msg = MIMEMultipart()
    msg["From"]    = gmail_user
    msg["To"]      = recipient
    msg["Subject"] = "📸 Photos from Drishyamitra"

    body = message or f"Here are {len(photos)} photo(s) shared via Drishyamitra."
    msg.attach(MIMEText(body, "plain"))

    attached = 0
    for photo in photos:
        if not os.path.exists(photo.file_path):
            continue
        with open(photo.file_path, "rb") as f:
            img = MIMEImage(f.read())
            img.add_header("Content-Disposition", "attachment", filename=photo.original_name or photo.filename)
            msg.attach(img)
            attached += 1

    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(gmail_user, gmail_pass)
            server.sendmail(gmail_user, recipient, msg.as_string())
        return True, f"Successfully sent {attached} photo(s) to {recipient}"
    except smtplib.SMTPAuthenticationError:
        return False, "Gmail authentication failed. Check your App Password."
    except Exception as e:
        return False, f"Email delivery failed: {str(e)}"


def send_via_whatsapp(photo_ids: list, recipient: str, message: str = "") -> tuple[bool, str]:
    """Send photos via WhatsApp Cloud API."""
    api_key = current_app.config.get("WHATSAPP_API_KEY", "")
    api_url = current_app.config.get("WHATSAPP_API_URL", "")

    if not api_key:
        return False, "WhatsApp API key not configured. Set WHATSAPP_API_KEY in .env"

    photos = Photo.query.filter(Photo.id.in_(photo_ids)).all()
    if not photos:
        return False, "No photos found for the given IDs"

    try:
        import requests
        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
        text_payload = {
            "messaging_product": "whatsapp",
            "to": recipient,
            "type": "text",
            "text": {"body": message or f"📸 {len(photos)} photo(s) from Drishyamitra"},
        }
        resp = requests.post(api_url, headers=headers, json=text_payload, timeout=10)
        resp.raise_for_status()
        return True, f"Message sent to {recipient} via WhatsApp"
    except Exception as e:
        return False, f"WhatsApp delivery failed: {str(e)}"
