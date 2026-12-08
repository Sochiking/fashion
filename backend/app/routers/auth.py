from __future__ import annotations

from fastapi import APIRouter, Header, HTTPException

from ..schemas import AuthLoginRequest, AuthRegisterRequest, AuthResponse, AuthUser
from ..services import commerce

router = APIRouter(tags=["Authentication"])


@router.post("/auth/register", response_model=AuthResponse, status_code=201)
def register(payload: AuthRegisterRequest) -> AuthResponse:
    try:
        return commerce.register_user(payload)
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.post("/auth/login", response_model=AuthResponse)
def login(payload: AuthLoginRequest) -> AuthResponse:
    try:
        return commerce.login_user(payload)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@router.get("/auth/me", response_model=AuthUser)
def me(authorization: str | None = Header(default=None)) -> AuthUser:
    user = commerce.get_user_by_token(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user
