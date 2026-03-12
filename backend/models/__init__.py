from datetime import datetime
from app import db


class User(db.Model):
    __tablename__ = "users"

    id         = db.Column(db.Integer, primary_key=True)
    username   = db.Column(db.String(80),  unique=True, nullable=False)
    email      = db.Column(db.String(120), unique=True, nullable=False)
    password   = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    photos  = db.relationship("Photo",  backref="owner", lazy=True, cascade="all, delete-orphan")
    people  = db.relationship("Person", backref="owner", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {"id": self.id, "username": self.username, "email": self.email, "created_at": self.created_at.isoformat()}


class Photo(db.Model):
    __tablename__ = "photos"

    id           = db.Column(db.Integer, primary_key=True)
    user_id      = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    filename     = db.Column(db.String(256), nullable=False)
    original_name= db.Column(db.String(256))
    file_path    = db.Column(db.String(512), nullable=False)
    file_size    = db.Column(db.Integer)
    width        = db.Column(db.Integer)
    height       = db.Column(db.Integer)
    tags         = db.Column(db.Text, default="")       # comma-separated tags
    folder       = db.Column(db.String(128), default="Uncategorized")
    processed    = db.Column(db.Boolean, default=False)  # face detection done?
    uploaded_at  = db.Column(db.DateTime, default=datetime.utcnow)

    faces = db.relationship("Face", backref="photo", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id, "filename": self.filename,
            "original_name": self.original_name,
            "file_path": self.file_path,
            "tags": self.tags.split(",") if self.tags else [],
            "folder": self.folder, "processed": self.processed,
            "uploaded_at": self.uploaded_at.isoformat(),
            "faces": [f.to_dict() for f in self.faces],
        }


class Person(db.Model):
    __tablename__ = "people"

    id              = db.Column(db.Integer, primary_key=True)
    user_id         = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    name            = db.Column(db.String(128), nullable=False)
    face_encoding   = db.Column(db.Text)           # JSON-serialised numpy array
    face_thumbnail  = db.Column(db.String(512))    # path to representative face crop
    photo_count     = db.Column(db.Integer, default=0)
    created_at      = db.Column(db.DateTime, default=datetime.utcnow)

    faces = db.relationship("Face", backref="person", lazy=True)

    def to_dict(self):
        return {
            "id": self.id, "name": self.name,
            "face_thumbnail": self.face_thumbnail,
            "photo_count": self.photo_count,
            "created_at": self.created_at.isoformat(),
        }


class Face(db.Model):
    __tablename__ = "faces"

    id            = db.Column(db.Integer, primary_key=True)
    photo_id      = db.Column(db.Integer, db.ForeignKey("photos.id"), nullable=False)
    person_id     = db.Column(db.Integer, db.ForeignKey("people.id"), nullable=True)
    bounding_box  = db.Column(db.Text)    # JSON: {x, y, w, h}
    confidence    = db.Column(db.Float)
    embedding     = db.Column(db.Text)    # JSON-serialised face embedding
    labeled       = db.Column(db.Boolean, default=False)
    detected_at   = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id, "photo_id": self.photo_id,
            "person_id": self.person_id,
            "person_name": self.person.name if self.person else None,
            "bounding_box": self.bounding_box,
            "confidence": self.confidence,
            "labeled": self.labeled,
        }


class DeliveryHistory(db.Model):
    __tablename__ = "delivery_photo_history"

    id           = db.Column(db.Integer, primary_key=True)
    user_id      = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    photo_ids    = db.Column(db.Text)           # JSON array of photo IDs
    recipient    = db.Column(db.String(256))
    channel      = db.Column(db.String(32))     # "email" | "whatsapp"
    status       = db.Column(db.String(32), default="pending")  # pending|sent|failed
    message      = db.Column(db.Text)
    delivered_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id, "photo_ids": self.photo_ids,
            "recipient": self.recipient, "channel": self.channel,
            "status": self.status, "message": self.message,
            "delivered_at": self.delivered_at.isoformat(),
        }
