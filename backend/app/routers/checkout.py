from __future__ import annotations

from typing import List
from fastapi import APIRouter, Header, HTTPException

from ..schemas import CheckoutRequest, OrderConfirmation
from ..services import commerce
from ..store import DB

router = APIRouter(tags=["Checkout & Orders"])


def _session_key(x_session_id: str | None) -> str:
    return (x_session_id or "guest-session").strip() or "guest-session"


@router.post("/checkout", response_model=OrderConfirmation, status_code=201)
def checkout(payload: CheckoutRequest, x_session_id: str | None = Header(default=None)) -> OrderConfirmation:
    try:
        return commerce.process_checkout(_session_key(x_session_id), payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/orders", response_model=List[OrderConfirmation])
def list_orders(x_session_id: str | None = Header(default=None)) -> List[OrderConfirmation]:
    return DB.orders.get(_session_key(x_session_id), [])
