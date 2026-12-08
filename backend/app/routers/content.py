from __future__ import annotations

from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query

from ..schemas import (
    BlogCommentInput,
    BlogPost,
    ContactRequest,
    ContactResponse,
    FaqItem,
    NewsletterSubscribeRequest,
    NewsletterSubscribeResponse,
    Review,
    StoreAppointmentRequest,
    StoreAppointmentResponse,
    StoreLocation,
)
from ..services import commerce
from ..store import DB, FAQS, STORES

router = APIRouter(tags=["Editorial & Concierge"])


@router.get("/blogs", response_model=List[BlogPost])
def list_blogs(category: Optional[str] = Query(default=None)) -> List[BlogPost]:
    if category and category.lower() != "all":
        return [b for b in DB.blog_posts if b.category.lower() == category.lower()]
    return DB.blog_posts


@router.get("/blogs/{slug}", response_model=BlogPost)
def get_blog(slug: str) -> BlogPost:
    post = next((b for b in DB.blog_posts if b.slug == slug or b.id == slug), None)
    if not post:
        raise HTTPException(status_code=404, detail="Article not found")
    return post


@router.post("/blogs/{slug}/comments", response_model=BlogPost, status_code=201)
def add_comment(slug: str, payload: BlogCommentInput) -> BlogPost:
    updated = commerce.add_blog_comment(slug, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Article not found")
    return updated


@router.get("/reviews", response_model=List[Review])
def list_reviews(rating: Optional[int] = Query(default=None, ge=1, le=5)) -> List[Review]:
    if rating:
        return [r for r in DB.reviews if r.rating == rating]
    return DB.reviews


@router.get("/stores", response_model=List[StoreLocation])
def list_stores(city: Optional[str] = Query(default=None)) -> List[StoreLocation]:
    if city and city.lower() != "all":
        return [s for s in STORES if s.city.lower() == city.lower()]
    return STORES


@router.post("/stores/appointments", response_model=StoreAppointmentResponse, status_code=201)
def book_appointment(payload: StoreAppointmentRequest) -> StoreAppointmentResponse:
    try:
        return commerce.book_store_appointment(payload)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/faqs", response_model=List[FaqItem])
def list_faqs(category: Optional[str] = Query(default=None)) -> List[FaqItem]:
    if category and category.lower() != "all":
        return [f for f in FAQS if f.category.lower() == category.lower()]
    return FAQS


@router.post("/newsletter", response_model=NewsletterSubscribeResponse, status_code=201)
def subscribe_newsletter(payload: NewsletterSubscribeRequest) -> NewsletterSubscribeResponse:
    return commerce.subscribe_newsletter(payload.email)


@router.post("/contact", response_model=ContactResponse, status_code=201)
def submit_contact(payload: ContactRequest) -> ContactResponse:
    return commerce.submit_contact(payload)
