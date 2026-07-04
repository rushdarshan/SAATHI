import httpx
from agents.config import settings

MCP_BASE = settings.mcp_server_url


async def call_mcp_tool(tool_name: str, **kwargs) -> dict:
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{MCP_BASE}/mcp/tool/{tool_name}", json=kwargs, timeout=10.0)
        resp.raise_for_status()
        return resp.json()
