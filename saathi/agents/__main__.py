import uuid
import uvicorn
from fastapi import FastAPI, HTTPException
from langgraph.checkpoint.memory import MemorySaver
from agents.workflows.router import WORKFLOW_BUILDERS

app = FastAPI(title="SAATHI Agents Service", version="0.1.0")

_compiled_apps: dict = {}

_INTERRUPT_BEFORE = {
    "onboarding": ["vkyc_session"],
    "guardian": ["decision"],
    "greeter": [],
}


@app.on_event("startup")
async def startup():
    for name, builder in WORKFLOW_BUILDERS.items():
        graph = builder()
        checkpointer = MemorySaver()
        interrupt_before = _INTERRUPT_BEFORE.get(name, [])
        compiled = graph.compile(checkpointer=checkpointer, interrupt_before=interrupt_before)
        _compiled_apps[name] = compiled
        print(f"  ✓ {name} workflow compiled (interrupt_before={interrupt_before})")


@app.get("/health")
async def health():
    return {"status": "ok", "workflows": list(_compiled_apps.keys())}


@app.get("/workflows")
async def list_workflows():
    return {
        "workflows": {
            name: {"interrupt_before": _INTERRUPT_BEFORE.get(name, [])}
            for name in _compiled_apps
        }
    }


@app.post("/workflow/{workflow_name}/invoke")
async def invoke_workflow(workflow_name: str, body: dict):
    app = _compiled_apps.get(workflow_name)
    if not app:
        raise HTTPException(status_code=404, detail=f"Unknown workflow: {workflow_name}")
    thread_id = body.get("thread_id") or str(uuid.uuid4())
    config = {"configurable": {"thread_id": thread_id}}
    result = await app.ainvoke(body.get("input_state", {}), config)
    state = app.get_state(config)
    next_nodes = list(state.next) if state.next else []
    return {
        "thread_id": thread_id,
        "result": result,
        "status": "interrupted" if next_nodes else "completed",
        "next_nodes": next_nodes,
    }


@app.post("/workflow/{workflow_name}/resume/{thread_id}")
async def resume_workflow(workflow_name: str, thread_id: str, body: dict = {}):
    app = _compiled_apps.get(workflow_name)
    if not app:
        raise HTTPException(status_code=404, detail=f"Unknown workflow: {workflow_name}")
    config = {"configurable": {"thread_id": thread_id}}
    state_update = body.get("state_update", {})
    result = await app.ainvoke(state_update, config)
    state = app.get_state(config)
    next_nodes = list(state.next) if state.next else []
    return {
        "thread_id": thread_id,
        "result": result,
        "status": "interrupted" if next_nodes else "completed",
        "next_nodes": next_nodes,
    }


@app.get("/workflow/{workflow_name}/state/{thread_id}")
async def get_workflow_state(workflow_name: str, thread_id: str):
    app = _compiled_apps.get(workflow_name)
    if not app:
        raise HTTPException(status_code=404, detail=f"Unknown workflow: {workflow_name}")
    config = {"configurable": {"thread_id": thread_id}}
    try:
        state = app.get_state(config)
        next_nodes = list(state.next) if state.next else []
        return {
            "thread_id": thread_id,
            "values": state.values,
            "next_nodes": next_nodes,
            "status": "interrupted" if next_nodes else "completed",
        }
    except Exception:
        raise HTTPException(status_code=404, detail="Thread not found")


def main():
    uvicorn.run("agents.__main__:app", host="0.0.0.0", port=8101, reload=True)


if __name__ == "__main__":
    main()
