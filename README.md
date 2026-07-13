# YouMatter

**YouMatter** is an AI-powered anti-bullying web platform designed for Romanian middle and high school students. It combines empathetic AI conversations, automatic bullying detection, and an anonymous counselor dashboard to promote students' emotional well-being while protecting their privacy.

> 🎓 Bachelor's Thesis Project – Politehnica University of Timișoara

---

## Features

### Student Module
- 🤖 AI empathetic chatbot
- 🛡️ Automatic bullying detection using a Romanian BERT model
- 📝 Text and screenshot analysis (OCR + AI)
- 📊 Daily mood tracker
- 🔔 Automated follow-up questions
- 🌿 Well-being exercises
- 📚 Educational resources about bullying and cyberbullying
- 🧠 Personality, resilience and empathy quizzes
- 🏆 Achievement badges
- ☎️ Emergency support contacts

### Counselor Module
- 📈 Anonymous statistics dashboard
- 📂 Case management
- 🔔 Notifications for medium/high severity cases
- 📅 Intervention planning
- 📄 PDF report export
- 😊 Aggregated school mood analytics

---

## Technology Stack

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- TanStack Query
- Framer Motion
- Recharts

### Backend
- Node.js
- Express
- TypeScript
- PostgreSQL
- JWT Authentication
- bcrypt
- Zod

### Artificial Intelligence
- GPT-4o-mini Fine-tuned (empathetic conversations)
- Romanian BERT Fine-tuned (bullying detection)
- Python
- OCR for screenshot analysis

---

## Architecture

```
React Frontend
        │
 HTTP / JWT
        │
Express API (Node.js)
        │
 PostgreSQL
        │
Python BERT Service
        │
 OpenAI API
```

---

## Privacy & Security

- Student conversations remain private.
- Counselors receive only anonymous metadata and statistics.
- Romanian BERT runs locally for bullying detection.
- Passwords are securely hashed using bcrypt.
- GDPR-oriented privacy design.

---

## Repository Structure

```
backend/
src/
bullying-detection/
ai-training/
public/
scripts/
```

---

## License

This project was developed as part of a Bachelor's Thesis at the Politehnica University of Timișoara.
## Instalare

Pentru instalarea dependențelor frontend:

```bash
npm install
```

Pentru instalarea dependențelor backend:

```bash
cd backend
npm install
```

Pentru modulul de detecție bullying:

```bash
cd bullying-detection
pip install -r requirements-bert.txt
```

## Compilare

Pentru frontend:

```bash
npm run build
```

Pentru backend:

```bash
cd backend
npm run build
```

## Lansarea aplicației

Pentru pornirea backend-ului:

```bash
cd backend
npm run dev
```

Pentru pornirea frontend-ului, din directorul principal al proiectului:

```bash
npm run dev
```

Aplicația va fi disponibilă local la:

```text
http://localhost:5173
```
