# 👁️ Drishyamitra — AI-Powered Photo Management System

> Organize, search, and share your memories intelligently using DeepFace recognition and Groq-powered natural language understanding.

![Architecture](docs/architecture.png)

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, TailwindCSS, Axios, React Router |
| Backend | Python 3.8+, Flask, SQLAlchemy |
| Database | SQLite (dev) / PostgreSQL (prod) |
| AI — Face Recognition | DeepFace (Facenet512, RetinaFace, MTCNN) |
| AI — NLP Chatbot | Groq API (LLaMA 3) |
| Delivery | Gmail API (OAuth 2.0), WhatsApp Web API |
| Auth | JWT (JSON Web Tokens) |
| Deployment | Docker Compose, Nginx, SSL |

---

## 📁 Project Structure

```
drishyamitra/
├── backend/                  # Flask API server
│   ├── app.py                # App factory & entry point
│   ├── config.py             # Configuration management
│   ├── models/               # SQLAlchemy models
│   ├── routes/               # API route blueprints
│   ├── services/             # Business logic (face, chat, delivery)
│   ├── utils/                # Helpers (JWT, validators)
│   ├── data/                 # Photo, face & delivery storage
│   ├── requirements.txt
│   └── start_server.py
├── frontend/                 # React.js web app
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route-level pages
│   │   ├── services/         # API service layer
│   │   ├── hooks/            # Custom React hooks
│   │   └── context/          # Auth & global state
│   ├── public/
│   ├── package.json
│   └── tailwind.config.js
├── docker-compose.yml
├── nginx.conf
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- pip & npm

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/drishyamitra.git
cd drishyamitra
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Fill in your API keys
python start_server.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local      # Set REACT_APP_API_URL
npm start
```

- **Backend** runs at: `http://localhost:5000`
- **Frontend** runs at: `http://localhost:3000`

---

## 🔑 Environment Variables

### Backend `.env`
```
SECRET_KEY=drishyamitra2024supersecretkey
FLASK_ENV=development
DATABASE_URL=sqlite:///drishyamitra.db
GROQ_API_KEY=
GMAIL_USER=
GMAIL_APP_PASSWORD=
WHATSAPP_API_KEY=
WHATSAPP_API_URL=
UPLOAD_FOLDER=data/photos
FACE_FOLDER=data/faces
DELIVERY_FOLDER=data/delivery_photos
```

### Frontend `.env.local`
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🐳 Docker Deployment

```bash
docker-compose up --build
```

Runs with Nginx reverse proxy on port 80. Enable SSL by adding certificates to `nginx/certs/`.

---

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest tests/ -v

# Frontend tests
cd frontend
npm test
```

---

## 👥 Team

| Name | Role |
|---|---|
| Vaibhav Pant | Team Lead |
| Sachin Singh Karayat | Member |
| Vaibhav Kumar | Member |
| Yash Katiyar | Member |

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
