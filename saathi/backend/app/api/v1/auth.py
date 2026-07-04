from fastapi import APIRouter, HTTPException
from app.schemas.auth import OTPRequest, OTPVerifyRequest, TokenResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/otp/send")
async def send_otp(req: OTPRequest):
    return {"message": "OTP sent", "phone": req.phone, "purpose": req.purpose}


@router.post("/otp/verify")
async def verify_otp(req: OTPVerifyRequest):
    if req.otp != "000000":
        raise HTTPException(status_code=401, detail="Invalid OTP")
    return TokenResponse(access_token="mock-jwt-token", customer_id="mock-customer-id")


@router.post("/refresh")
async def refresh_token():
    return TokenResponse(access_token="refreshed-mock-jwt-token")
