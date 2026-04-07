from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
import os
import json
from .state import AgentState
from dotenv import load_dotenv

load_dotenv(override=True)

# We use OpenAI as requested
llm = ChatOpenAI(
    model="gpt-4o", 
    temperature=0, 
    api_key=os.environ.get("OPENAI_API_KEY")
)

def planner_node(state: AgentState) -> AgentState:
    messages = state["messages"]
    prompt = """You are an expert Software Architect and Product Manager.
Given the user's request, create a detailed step-by-step technical plan and structure outlining how to build it.
Output your plan in clear markdown."""
    
    response = llm.invoke([SystemMessage(content=prompt)] + messages)
    state["plan"] = response.content
    state["current_agent"] = "developer"
    state["messages"].append(response)
    return state

def developer_node(state: AgentState) -> AgentState:
    messages = state["messages"]
    plan = state.get("plan", "")
    feedback = state.get("reviewer_feedback", "")
    
    prompt = f"""You are an Expert Software Developer.
Here is the architectural plan:
{plan}

Here is feedback from the reviewer (if any):
{feedback}

Please write the full code. Output JSON format mapping filename to complete string content.
Example: {{"main.py": "print('hello')"}}
IMPORTANT: Output ONLY valid JSON inside a ```json block, no other text."""

    response = llm.invoke([SystemMessage(content=prompt)] + messages)
    
    # Simple JSON extraction
    content = response.content
    try:
        if "```json" in content:
            json_str = content.split("```json")[1].split("```")[0].strip()
            state["code_files"] = json.loads(json_str)
        else:
            state["code_files"] = json.loads(content)
    except Exception as e:
        state["code_files"] = {"error.txt": f"Failed to parse code output: {e}\nRaw={content}"}

    state["current_agent"] = "reviewer"
    state["messages"].append(response)
    return state

def reviewer_node(state: AgentState) -> AgentState:
    messages = state["messages"]
    code_files = state.get("code_files", {})
    
    prompt = f"""You are a strict Code Reviewer.
Review the following code:
{json.dumps(code_files, indent=2)}

If the code is complete, functional, and passes review, output exactly "PASS".
Otherwise, output specific feedback on what needs to be fixed."""

    response = llm.invoke([SystemMessage(content=prompt)] + messages)
    
    state["reviewer_feedback"] = response.content
    state["current_agent"] = "planner" # if fail, go back... wait no, developer
    state["messages"].append(response)
    return state
