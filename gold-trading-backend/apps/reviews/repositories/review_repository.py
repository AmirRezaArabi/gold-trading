from typing import Optional
from uuid import UUID

from django.db.models import Avg, Count, QuerySet

from apps.reviews.models import Review, ReviewReply


class ReviewRepository:
    def get_queryset(self) -> QuerySet:
        return Review.objects.select_related("user", "product", "order").prefetch_related(
            "images", "replies", "replies__user"
        )

    def get_by_id(self, review_id: UUID) -> Optional[Review]:
        return self.get_queryset().filter(pk=review_id).first()

    def get_by_user_and_product(self, user, product) -> Optional[Review]:
        return Review.objects.filter(user=user, product=product).first()

    def get_product_reviews(self, product, approved_only: bool = True) -> QuerySet:
        qs = self.get_queryset().filter(product=product)
        if approved_only:
            qs = qs.filter(is_approved=True)
        return qs.order_by("-created_at")

    def get_user_reviews(self, user) -> QuerySet:
        return self.get_queryset().filter(user=user).order_by("-created_at")

    def get_approved_reviews(self) -> QuerySet:
        return self.get_queryset().filter(is_approved=True).order_by("-created_at")

    def create(self, **kwargs) -> Review:
        return Review.objects.create(**kwargs)

    def update(self, review: Review, **kwargs) -> Review:
        for field, value in kwargs.items():
            setattr(review, field, value)
        review.save()
        return review

    def delete(self, review: Review) -> None:
        review.delete()

    def count_product_reviews(self, product) -> int:
        return Review.objects.filter(product=product, is_approved=True).count()

    def average_product_rating(self, product) -> float:
        result = Review.objects.filter(
            product=product, is_approved=True
        ).aggregate(avg=Avg("rating"))
        return result["avg"] or 0.0

    def user_has_review_for_product(self, user, product) -> bool:
        return Review.objects.filter(user=user, product=product).exists()

    def get_all(self, approved_only: bool = True) -> QuerySet:
        qs = self.get_queryset()
        if approved_only:
            qs = qs.filter(is_approved=True)
        return qs.order_by("-created_at")


class ReviewReplyRepository:
    def get_queryset(self) -> QuerySet:
        return ReviewReply.objects.select_related("user", "review")

    def get_by_id(self, reply_id: UUID) -> Optional[ReviewReply]:
        return self.get_queryset().filter(pk=reply_id).first()

    def get_by_review(self, review) -> QuerySet:
        return self.get_queryset().filter(review=review).order_by("created_at")

    def create(self, **kwargs) -> ReviewReply:
        return ReviewReply.objects.create(**kwargs)

    def update(self, reply: ReviewReply, **kwargs) -> ReviewReply:
        for field, value in kwargs.items():
            setattr(reply, field, value)
        reply.save()
        return reply

    def delete(self, reply: ReviewReply) -> None:
        reply.delete()
