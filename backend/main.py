from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List
import json
import logging

from agents.graph import compile_graph
from agents.state import AgentState

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

graph = compile_graph()

@app.post("/api/task")
async def create_task(payload: dict):
    # This will kick off our LangGraph multi-agent flow
    prompt = payload.get("prompt")
    config = {"configurable": {"thread_id": "1"}}
    # Create the initial state
    initial_state = {"messages": [("user", prompt)], "current_agent": "planner"}
    
    # We shouldn't await stream synchronously in a post without background task usually, 
    # but for simplicity we will return OK and let UI connect via WS.
    return {"status": "ok", "message": "Task received. Connect to WS to see progress."}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message.get("action") == "start":
                prompt = message.get("prompt")
                config = {"configurable": {"thread_id": "1"}}
                initial_state = AgentState(
                    messages=[("user", prompt)],
                    current_agent="planner",
                    plan="",
                    code_files={},
                    reviewer_feedback=""
                )
                
                # Stream events from the graph
                try:
                    async for chunk in graph.astream(initial_state, config=config):
                        await manager.broadcast(json.dumps(chunk, default=str))
                except Exception as e:
                    logging.exception(e)
                    await manager.broadcast(json.dumps({"error": str(e)}))

    except WebSocketDisconnect:
        manager.disconnect(websocket)
