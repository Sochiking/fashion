from __future__ import annotations

from fastapi import APIRouter, Header, HTTPException

from ..schemas import (
    CartItemInput,
    CartPromoRequest,
    CartQuantityUpdate,
    CartSummary,
    DressingBundleRequest,
)
from ..services import commerce

router = APIRouter(tags=["Cart & Wishlist"])


def _session_key(x_session_id: str | None) -> str:
    return (x_session_id or "guest-session").strip() or "guest-session"


@router.get("/cart", response_model=CartSummary)
def get_cart(x_session_id: str | None = Header(default=None)) -> CartSummary:
    return commerce.build_cart_summary(_session_key(x_session_id))


@router.post("/cart/items", response_model=CartSummary)
def add_item(payload: CartItemInput, x_session_id: str | None = Header(default=None)) -> CartSummary:
    try:
        return commerce.add_to_cart(_session_key(x_session_id), payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.patch("/cart/items/{item_key}", response_model=CartSummary)
def update_item(
    item_key: str,
    payload: CartQuantityUpdate,
    x_session_id: str | None = Header(default=None),
) -> CartSummary:
    return commerce.update_cart_item(_session_key(x_session_id), item_key, payload.quantity)


@router.delete("/cart/items/{item_key}", response_model=CartSummary)
def delete_item(item_key: str, x_session_id: str | None = Header(default=None)) -> CartSummary:
    return commerce.remove_cart_item(_session_key(x_session_id), item_key)


@router.post("/cart/promo", response_model=CartSummary)
def apply_promo(payload: CartPromoRequest, x_session_id: str | None = Header(default=None)) -> CartSummary:
    try:
        return commerce.apply_promo_code(_session_key(x_session_id), payload.code)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.delete("/cart/promo", response_model=CartSummary)
def remove_promo(x_session_id: str | None = Header(default=None)) -> CartSummary:
    return commerce.clear_promo_code(_session_key(x_session_id))


@router.post("/cart/bundle", response_model=CartSummary)
def add_bundle(payload: DressingBundleRequest, x_session_id: str | None = Header(default=None)) -> CartSummary:
    return commerce.add_outfit_bundle_to_cart(_session_key(x_session_id), payload)


@router.post("/wishlist/{product_id}", response_model=CartSummary)
def toggle_wishlist(product_id: str, x_session_id: str | None = Header(default=None)) -> CartSummary:
    try:
        return commerce.toggle_wishlist(_session_key(x_session_id), product_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
