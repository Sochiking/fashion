from __future__ import annotations

from typing import Dict, List, Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from ..schemas import (
    CatalogResponse,
    DressingOutfitPreset,
    HomeBootstrapResponse,
    Product,
    ProductReviewInput,
    ProductTabFilter,
    Review,
    SortOption,
)
from ..services import commerce
from ..store import OUTFIT_PRESETS

router = APIRouter(tags=["Catalog"])


class ProductDetailResponse(BaseModel):
    product: Product
    reviews: List[Review]
    related: List[Product]


@router.get("/home", response_model=HomeBootstrapResponse)
def home_bootstrap() -> HomeBootstrapResponse:
    return commerce.get_home_bootstrap()


@router.get("/products", response_model=CatalogResponse)
def list_products(
    category: Optional[str] = Query(default=None),
    subcategory: Optional[str] = Query(default=None),
    tab: Optional[ProductTabFilter] = Query(default=None),
    q: Optional[str] = Query(default=None),
    sort: SortOption = Query(default="featured"),
    minPrice: Optional[float] = Query(default=None),
    maxPrice: Optional[float] = Query(default=None),
    size: Optional[str] = Query(default=None),
    color: Optional[str] = Query(default=None),
    flashSale: Optional[bool] = Query(default=None),
    summerEdit: Optional[bool] = Query(default=None),
    page: int = Query(default=1, ge=1),
    pageSize: int = Query(default=12, ge=1, le=48),
) -> CatalogResponse:
    return commerce.query_catalog(
        category=category,
        subcategory=subcategory,
        tab=tab,
        q=q,
        sort=sort,
        min_price=minPrice,
        max_price=maxPrice,
        size=size,
        color=color,
        flash_sale=flashSale,
        summer_edit=summerEdit,
        page=page,
        page_size=pageSize,
    )


@router.get("/products/{slug}", response_model=ProductDetailResponse)
def get_product(slug: str) -> ProductDetailResponse:
    result = commerce.get_product_detail(slug)
    if not result:
        raise HTTPException(status_code=404, detail="Product not found")
    product, reviews, related = result
    return ProductDetailResponse(product=product, reviews=reviews, related=related)


@router.post("/products/{slug}/reviews", response_model=Review, status_code=201)
def create_product_review(slug: str, payload: ProductReviewInput) -> Review:
    review = commerce.add_product_review(slug, payload)
    if not review:
        raise HTTPException(status_code=404, detail="Product not found")
    return review


@router.get("/outfits", response_model=List[DressingOutfitPreset])
def list_outfit_presets() -> List[DressingOutfitPreset]:
    return OUTFIT_PRESETS
