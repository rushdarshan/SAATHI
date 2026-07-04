from pydantic_settings import BaseSettings


class AgentSettings(BaseSettings):
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    langchain_tracing_v2: bool = False
    langchain_api_key: str = ""

    database_url: str = "postgresql+asyncpg://saathi:changeme@localhost:5432/saathi"
    mcp_server_url: str = "http://localhost:8100"
    audit_endpoint: str = "http://localhost:8000/api/v1/audit/log"
    temporal_host: str = "localhost:7233"

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = AgentSettings()
