from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://saathi:changeme@localhost:5432/saathi"
    secret_key: str = "change-me-in-production"
    environment: str = "development"
    log_level: str = "INFO"

    mcp_server_url: str = "http://localhost:8100"
    agents_service_url: str = "http://localhost:8101"
    temporal_host: str = "localhost:7233"
    temporal_enabled: bool = False

    kill_switch_active: bool = False

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
