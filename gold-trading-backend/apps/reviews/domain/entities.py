from dataclasses import dataclass, field
from datetime import datetime
from typing import List, Optional
from uuid import UUID


@dataclass
class ReviewImageEntity:
    id: Optional[UUID] = None
    review_id: Optional[UUID] = None
    image: str = ""
    alt_text: str = ""
    sort_order: int = 0


@dataclass
class ReviewReplyEntity:
    id: Optional[UUID] = None
    review_id: Optional[UUID] = None
    user_id: Optional[UUID] = None
    comment: str = ""
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


@dataclass
class ReviewEntity:
    user_id: UUID
    product_id: UUID
    rating: int
    title: str
    comment: str
    order_id: Optional[UUID] = None
    is_verified_purchase: bool = False
    is_approved: bool = True
    helpful_count: int = 0
    id: Optional[UUID] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    images: List[ReviewImageEntity] = field(default_factory=list)
    replies: List[ReviewReplyEntity] = field(default_factory=list)

    def validate_rating(self):
        if not 1 <= self.rating <= 5:
            raise ValueError("Rating must be between 1 and 5")
