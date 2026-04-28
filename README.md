# BiasGuard AI

![BiasGuard AI](https://img.shields.io/badge/Status-Online-brightgreen.svg) ![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg) ![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB.svg) ![Gemini](https://img.shields.io/badge/AI-Gemini%202.5%20Flash-4285F4.svg)

**BiasGuard AI** is an intelligent AI Bias Monitoring System that observes, analyzes, and corrects AI-generated responses for bias, transparency, and fairness. It evaluates user prompts for stereotypes or harmful framing, provides reasoning, rewrites the prompt to be objective, and generates an unbiased, fact-based response.

## ✨ Features

- **Real-Time Bias Analysis**: Evaluates user prompts for potential bias and stereotypes (score 0-10).
- **Intelligent Prompt Engineering**: Automatically rewrites ambiguous or biased prompts to be neutral and specific.
- **Context-Aware Responses**: Uses Google's Gemini 2.5 Flash to generate concise, evidence-based answers.
- **System Reasoning**: Explains exactly *why* a prompt was flagged and what biases it contained.
- **Stunning UI/UX**: Built with React, Tailwind CSS, Framer Motion, and Three.js for a premium, glassmorphism-styled dark mode experience.
- **Single-Server Deployment**: The FastAPI backend serves both the API and the compiled React application for easy deployment.

## 🛠️ Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion (Animations), Three.js (Background), Axios
- **Backend**: Python 3.12, FastAPI, Uvicorn
- **AI Integration**: OpenAI SDK connected to Google's Gemini API (`gemini-2.5-flash`)
- **Database**: SQLite (for local user authentication)

## 📁 Project Structure

```text
.
├── main.py                # Main FastAPI application and AI pipeline logic
├── requirements.txt       # Python dependencies
├── .env                   # Environment variables (API Keys)
├── Procfile               # Deployment configuration for Heroku/Render
├── build.sh               # Build script for deployment
├── render.yaml            # Render.com deployment blueprint
├── auth/                  # Local authentication API routes and SQLite DB
└── frontend/              # React frontend application
    ├── src/
    │   ├── components/    # Reusable UI components
    │   ├── hooks/         # Custom React hooks (e.g., useAnalysis)
    │   ├── App.tsx        # Main application layout
    │   └── index.css      # Tailwind and global styles
    ├── package.json       # Node.js dependencies
    └── vite.config.ts     # Vite configuration (includes dev proxy)
```

## 🚀 Getting Started (Local Development)

### Prerequisites
- Python 3.10+
- Node.js 18+
- A valid Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Setup Environment Variables
Create a `.env` file in the root directory of the project and add your Gemini API key:
```env
GEMINI_API_KEY="your_api_key_here"
```

### 2. Backend Setup
Install the Python dependencies and start the FastAPI server:
```bash
# Install dependencies
pip install -r requirements.txt

# Start the server with auto-reload
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API will be running at `http://127.0.0.1:8000`.

### 3. Frontend Setup
Open a new terminal window, navigate to the `frontend` directory, install dependencies, and start the Vite dev server:
```bash
cd frontend

# Install Node modules
npm install

# Start the development server
npm run dev
```
The frontend will be running at `http://localhost:5173`. (API requests are automatically proxied to port 8000).

## 🌍 Deployment

BiasGuard AI is configured for single-server deployment. The FastAPI backend will serve the compiled React frontend directly.

### Testing Production Build Locally
1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   cd ..
   ```
2. Start the backend:
   ```bash
   python -m uvicorn main:app --host 127.0.0.1 --port 8000
   ```
3. Visit `http://127.0.0.1:8000` in your browser. You will see the React app served by FastAPI.

### Deploying to Render / Railway / Heroku
The repository is fully ready for deployment.
1. Connect your GitHub repository to your platform of choice.
2. The platform can use `build.sh` or the provided `render.yaml` (for Render) to build both frontend and backend.
3. The `Procfile` defines the startup command: `uvicorn main:app --host 0.0.0.0 --port $PORT`.
4. **Important**: Remember to set the `GEMINI_API_KEY` environment variable in your deployment platform's dashboard.

## 🤝 License
This project is for demonstration and educational purposes.
