from langgraph.graph import StateGraph, END
from langgraph.checkpoint.postgres import PostgresSaver
from .state import AgentState
from .nodes import planner_node, developer_node, reviewer_node
import os

def compile_graph():
    workflow = StateGraph(AgentState)

    # Add nodes
    workflow.add_node("planner", planner_node)
    workflow.add_node("developer", developer_node)
    workflow.add_node("reviewer", reviewer_node)

    # Set Entry Point
    workflow.set_entry_point("planner")

    # Edges
    workflow.add_edge("planner", "developer")
    workflow.add_edge("developer", "reviewer")
    
    def reviewer_route(state: AgentState):
        if "PASS" in state.get("reviewer_feedback", ""):
            return END
        else:
            return "developer"

    workflow.add_conditional_edges("reviewer", reviewer_route)

    # For production, we'd use PostgresSaver, but we can start simple if it's not setup.
    # We will assume Postgres is connected via DATABASE_URL
    # For now, we compile without checkpointer if you want to test in memory 
    # Or use Postgres if database URL is valid. For demonstration:
    return workflow.compile()
