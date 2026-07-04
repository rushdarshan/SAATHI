from fastapi import FastAPI, HTTPException
from tools.digilocker import DigiLockerTool
from tools.ckyc import CKYCTool
from tools.aa import AATool
from tools.sbi_core import SBICoreTool
from tools.npci_upi import NPCIUPITool
from tools.otp import OTPTool
from tools.bhashini import BhashiniTool

app = FastAPI(title="SAATHI MCP Server", version="0.1.0")

_tools: dict[str, object] = {
    "fetch_digilocker": DigiLockerTool(),
    "register_ckyc": CKYCTool(),
    "check_ckyc": CKYCTool(),
    "fetch_aa_fip": AATool(),
    "create_account": SBICoreTool(),
    "get_balance": SBICoreTool(),
    "activate_upi": NPCIUPITool(),
    "check_upi_status": NPCIUPITool(),
    "send_otp": OTPTool(),
    "verify_otp": OTPTool(),
    "transcribe": BhashiniTool(),
    "synthesize": BhashiniTool(),
    "detect_language": BhashiniTool(),
}


@app.get("/health")
async def health():
    return {"status": "ok", "tools": list(_tools.keys())}


@app.post("/mcp/tool/{tool_name}")
async def run_tool(tool_name: str, kwargs: dict = {}):
    tool = _tools.get(tool_name)
    if not tool:
        raise HTTPException(status_code=404, detail=f"Tool '{tool_name}' not found")
    result = await tool.execute(**kwargs)
    if not result.success:
        raise HTTPException(status_code=502, detail=result.error)
    return result.dict()
