import enum
import time
from pydantic import BaseModel


class MockMode(str, enum.Enum):
    SUCCESS = "success"
    FAILURE = "failure"
    TIMEOUT = "timeout"


class ToolResult(BaseModel):
    success: bool
    data: dict | None = None
    error: str | None = None
    duration_ms: float = 0.0
    tool_name: str = ""


class ToolError(BaseModel):
    error: str
    retryable: bool = False


class MCPTool:
    def __init__(self, name: str):
        self.name = name
        self.mode = MockMode.SUCCESS

    def set_mode(self, mode: str):
        self.mode = MockMode(mode)

    async def execute(self, **kwargs) -> ToolResult:
        start = time.time()
        try:
            if self.mode == MockMode.TIMEOUT:
                time.sleep(5.1)
                return ToolResult(success=False, tool_name=self.name, error="TIMEOUT", duration_ms=(time.time() - start) * 1000)
            if self.mode == MockMode.FAILURE:
                return ToolResult(success=False, tool_name=self.name, error=self._mock_failure(), duration_ms=(time.time() - start) * 1000)
            data = self._mock_success(**kwargs)
            return ToolResult(success=True, tool_name=self.name, data=data, duration_ms=(time.time() - start) * 1000)
        except Exception as e:
            return ToolResult(success=False, tool_name=self.name, error=str(e), duration_ms=(time.time() - start) * 1000)

    def _mock_success(self, **kwargs) -> dict:
        return {"message": f"{self.name} success"}

    def _mock_failure(self) -> str:
        return f"{self.name.upper()}_UNAVAILABLE"
