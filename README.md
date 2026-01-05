# Project Task Reference

See the main project task and requirements in [Task.md](Task.md).

# Digital Twin: Fullstack AI Chatbot

This project is a fullstack AI-powered Digital Twin, featuring:

- A Next.js frontend for chat and session management
- A FastAPI backend with OpenAI integration, persistent memory (local or S3), and AWS Lambda compatibility

## Features

- Chat with your Digital Twin (OpenAI GPT-4o-mini)
- Session memory and history (local or S3)
- Session management (list, delete, view messages)
- Deployable as an AWS Lambda function
- Frontend deployable to S3/static hosting

---

yarn dev

## Getting Started (Local Development)

### 1. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
# Visit http://localhost:3000
```

### 2. Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
python server.py
# API runs at http://localhost:8000
```

---

## AWS Lambda Deployment (Backend)

1. Build the Lambda package:
   ```bash
   cd backend
   python deploy.py
   # Produces lambda-deployment.zip
   ```
2. Upload `lambda-deployment.zip` to AWS Lambda
3. Set the handler to `lambda_handler.handler` (or as appropriate)
4. Configure environment variables (see `.env`)

## S3 Deployment (Frontend)

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   npm run export
   aws s3 sync out/ s3://<your-s3-bucket>/ --delete
   ```

---

## Environment Variables

See `.env` for required configuration:

- `OPENAI_API_KEY` (required)
- `USE_S3`, `S3_BUCKET`, `MEMORY_DIR` (for backend memory)
- AWS credentials for S3/Lambda

---

## Credits

- Built with [Next.js](https://nextjs.org), [FastAPI](https://fastapi.tiangolo.com/), [OpenAI](https://openai.com/), and AWS
