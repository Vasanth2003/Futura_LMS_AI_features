# LMS-AI

AI-powered Learning Management System (LMS) content generation API built with Node.js, Express, and Ollama. This service generates course descriptions using locally hosted Large Language Models through Ollama.

## Features

- AI-generated course descriptions
- Short and full course description generation
- Ollama integration for local AI inference
- API key authentication
- Rate limiting and security middleware
- Multi-language support (Tamil and English)
- Structured JSON responses
- Production-ready Express API

## Tech Stack

- Node.js
- Express.js
- Ollama
- Axios
- Helmet
- CORS
- Morgan
- Express Rate Limit
- dotenv

## Project Structure

```text
LMS-AI/
├── controllers/
│   └── courses.js
├── middlewares/
│   └── auth.js
├── prompts/
│   └── course.prompts.js
├── routes/
│   ├── routes.js
│   └── courses.js
├── services/
│   └── ollama.service.js
├── utils/
│   └── lang.utils.js
├── server.js
├── package.json
└── .env
```

## Prerequisites

Before running the project, ensure you have:

- Node.js installed
- Ollama installed and running
- A supported Ollama model downloaded

Example:

```bash
ollama pull llama3.1:8b
```

## Installation

Clone the repository:

```bash
git clone https://github.com/your-username/lms-ai.git
cd lms-ai
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000

API_KEY=your-secret-api-key

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b
OLLAMA_TIMEOUT=120000

ALLOWED_ORIGIN=*
NODE_ENV=development
```

## Running the Application

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

The server will start on:

```text
http://localhost:3000
```

## API Endpoints

### Health Test

```http
GET /hello
```

Response:

```json
{
  "message": "Hello from AI LMS API"
}
```

---

### Generate Course Description

```http
POST /api/course/generate-description
```

Headers:

```http
Content-Type: application/json
x-api-key: YOUR_API_KEY
```

Request Body:

```json
{
  "course_title": "Introduction to Artificial Intelligence",
  "category": "Technology",
  "difficulty_level": "Beginner",
  "language": "English",
  "tags": "AI, Machine Learning",
  "prerequisites": "Basic Computer Knowledge",
  "lang": "en"
}
```

Successful Response:

```json
{
  "success": true,
  "lang": "English",
  "data": {
    "short_description": "...",
    "full_description": "..."
  }
}
```


## Scripts

```json
npm run dev 
```


