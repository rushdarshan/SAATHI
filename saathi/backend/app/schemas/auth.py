from pydantic import BaseModel


class OTPRequest(BaseModel):
    phone: str
    purpose: str = "login"


class OTPVerifyRequest(BaseModel):
    phone: str
    otp: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = 3600
    customer_id: str = ""
