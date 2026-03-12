import os
from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt
from config import config

db = SQLAlchemy()
jwt = JWTManager()
bcrypt = Bcrypt()


def create_app(config_name=None):
    if config_name is None:
        config_name = os.getenv("FLASK_ENV", "development")

    app = Flask(__name__)
    app.config.from_object(config[config_name])

    # Extensions
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)
    jwt.init_app(app)
    bcrypt.init_app(app)

    # Ensure data directories exist
    for folder in [
        app.config["UPLOAD_FOLDER"],
        app.config["FACE_FOLDER"],
        app.config["DELIVERY_FOLDER"],
    ]:
        os.makedirs(folder, exist_ok=True)

    # Register blueprints
    from routes.auth import auth_bp
    from routes.photos import photos_bp
    from routes.faces import faces_bp
    from routes.chat import chat_bp
    from routes.delivery import delivery_bp

    app.register_blueprint(auth_bp,     url_prefix="/api/auth")
    app.register_blueprint(photos_bp,   url_prefix="/api/photos")
    app.register_blueprint(faces_bp,    url_prefix="/api/faces")
    app.register_blueprint(chat_bp,     url_prefix="/api/chat")
    app.register_blueprint(delivery_bp, url_prefix="/api/delivery")

    # Health check
    @app.route("/api/health")
    def health():
        return {"status": "ok", "message": "Drishyamitra API is running"}, 200

    # Create tables
    with app.app_context():
        db.create_all()

    return app
