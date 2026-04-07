# 🚀 AI Software Engineer Assistant

Welcome to the **Multi-Agent Software Developer AI**! This system is a powerful, production-ready full-stack application that utilizes an embedded team of AI agents capable of planning, actively writing, and thoughtfully reviewing code independently.

Think of it like a "mini AI team" that executes features end-to-end on your behalf.

![AI Dev Team UI](https://img.shields.io/badge/UI-Next.js_|_React-blue)
![LangGraph Backend](https://img.shields.io/badge/Backend-FastAPI_|_LangGraph-green)
![LLM Model](https://img.shields.io/badge/Powered_by-OpenAI_GPT--4o-blueviolet)

---

## 🛠️ Architecture

The system is separated into two decoupled components functioning over WebSockets for rapid, real-time data streaming.

### 1. The Backend (Python)
- **FastAPI**: A high-performance, asynchronous web framework running the WebSocket server.
- **LangGraph**: Serves as the orchestrator logic mapping out a Graph state machine of specialized agents:
  - `Planner Agent`: Ingests your requests and creates a technical architecture plan.
  - `Developer Agent`: Reads the plan and actively writes the required code output dynamically.
  - `Reviewer Agent`: Performs autonomous quality assurance checks on the code output. If it fails, the logic routes back to the Developer.
- **LLM Engine**: Connected to `OpenAI` via `langchain-openai`.

### 2. The Frontend (Node.js/Next.js)
- **Next.js 14/15**: Uses the intuitive App Router paired with React to deliver a rich, beautiful Client experience.
- **Real-Time Dashboards**:
  - A persistent **Activity Log** pipeline feeding realtime LLM reasoning metrics (using LangGraph streams) directly to the user interface.
  - An interactive **Code Formatter view** for visualizing generated application files seamlessly.

---

## ⚡ Setup & Run Instructions

### 1. Configure the Backend Environment
Drop your LLM credentials into the `.env` placeholder.
```bash
cd backend
# Rename `.env.example` to `.env` or just drop your keys into the existing `.env`
# OPENAI_API_KEY="sk-..."
```
### 2. Start Python API (FastAPI)
Launch a terminal instance:
```bash
cd backend
python -m venv venv
# Windows: .\venv\Scripts\activate
# Mac/Unix: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
### 3. Start Next.js App
Launch a secondary terminal instance:
```bash
cd frontend
npm install
npm run dev
```

Navigate to `http://localhost:3000` to interact with your team.
