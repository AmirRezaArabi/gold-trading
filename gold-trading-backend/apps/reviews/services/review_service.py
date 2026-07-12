from decimal import Decimal
from typing import Optional
from uuid import UUID

from django.db import transaction
from django.db.models import F

from core.exceptions import ApplicationError, NotFoundError, ValidationError

from apps.reviews.repositories.review_repository import ReviewReplyRepository, ReviewRepository


class ReviewService:
    def __init__(self):
        self.review_repo = ReviewRepository()
        self.reply_repo = ReviewReplyRepository()

    @transaction.atomic
    def create_review(self, user, product, data: dict) -> "Review":
        from apps.reviews.models import Review

        existing = self.review_repo.get_by_user_and_product(user, product)
        if existing:
            raise ApplicationError(
                "You have already reviewed this product.",
                code="duplicate_review",
            )

        rating = data.get("rating")
        if not isinstance(rating, int) or not 1 <= rating <= 5:
            raise ValidationError("Rating must be an integer between 1 and 5.")

        order = None
        is_verified = False
        order_id = data.get("order_id")
        if order_id:
            from apps.orders.models import Order

            try:
                order = Order.objects.get(
                    pk=order_id,
                    user=user,
                    status="delivered",
                    items__product=product,
                )
                is_verified = True
            except Order.DoesNotExist:
                pass
        else:
            from apps.orders.models import Order

            has_delivered = Order.objects.filter(
                user=user,
                status="delivered",
                items__product=product,
            ).exists()
            if has_delivered:
                is_verified = True
                delivered_order = Order.objects.filter(
                    user=user,
                    status="delivered",
                    items__product=product,
                ).order_by("-delivered_at").first()
                if delivered_order:
                    order = delivered_order

        review = self.review_repo.create(
            user=user,
            product=product,
            rating=rating,
            title=data.get("title", ""),
            comment=data.get("comment", ""),
            order=order,
            is_verified_purchase=is_verified,
        )

        images_data = data.get("images", [])
        if images_data:
            for idx, img_data in enumerate(images_data):
                ReviewImage = review.images.model
                ReviewImage.objects.create(
                    review=review,
                    image=img_data.get("image"),
                    alt_text=img_data.get("alt_text", ""),
                    sort_order=img_data.get("sort_order", idx),
                )

        self._update_product_stats(product)

        return self.review_repo.get_by_id(review.id)

    @transaction.atomic
    def update_review(self, review, user, data: dict) -> "Review":
        if review.user != user:
            raise ApplicationError(
                "You can only edit your own reviews.",
                code="permission_denied",
                status_code=403,
            )

        if "rating" in data:
            rating = data["rating"]
            if not isinstance(rating, int) or not 1 <= rating <= 5:
                raise ValidationError("Rating must be an integer between 1 and 5.")

        update_fields = {}
        for field in ("rating", "title", "comment"):
            if field in data:
                update_fields[field] = data[field]

        if update_fields:
            review = self.review_repo.update(review, **update_fields)

        images_data = data.get("images")
        if images_data is not None:
            review.images.all().delete()
            for idx, img_data in enumerate(images_data):
                ReviewImage = review.images.model
                ReviewImage.objects.create(
                    review=review,
                    image=img_data.get("image"),
                    alt_text=img_data.get("alt_text", ""),
                    sort_order=img_data.get("sort_order", idx),
                )

        self._update_product_stats(review.product)

        return self.review_repo.get_by_id(review.id)

    @transaction.atomic
    def delete_review(self, review, user) -> None:
        if review.user != user and user.role not in ("admin", "super_admin"):
            raise ApplicationError(
                "You do not have permission to delete this review.",
                code="permission_denied",
                status_code=403,
            )

        product = review.product
        self.review_repo.delete(review)
        self._update_product_stats(product)

    @transaction.atomic
    def mark_helpful(self, review_id: UUID) -> int:
        from apps.reviews.models import Review

        Review.objects.filter(pk=review_id).update(helpful_count=F("helpful_count") + 1)
        review = self.review_repo.get_by_id(review_id)
        if not review:
            raise NotFoundError("Review not found.")
        return review.helpful_count

    def get_product_reviews(self, product) -> "QuerySet":
        return self.review_repo.get_product_reviews(product)

    def get_user_reviews(self, user) -> "QuerySet":
        return self.review_repo.get_user_reviews(user)

    def get_review(self, review_id: UUID):
        review = self.review_repo.get_by_id(review_id)
        if not review:
            raise NotFoundError("Review not found.")
        return review

    def approve_review(self, review) -> "Review":
        review = self.review_repo.update(review, is_approved=True)
        self._update_product_stats(review.product)
        return review

    def reject_review(self, review) -> "Review":
        review = self.review_repo.update(review, is_approved=False)
        self._update_product_stats(review.product)
        return review

    @transaction.atomic
    def add_reply(self, review, user, comment: str):
        from apps.reviews.models import ReviewReply

        if not comment or not comment.strip():
            raise ValidationError("Reply comment cannot be empty.")

        reply = self.reply_repo.create(
            review=review,
            user=user,
            comment=comment.strip(),
        )
        return self.reply_repo.get_by_id(reply.id)

    @transaction.atomic
    def delete_reply(self, reply, user) -> None:
        if reply.user != user and user.role not in ("admin", "super_admin"):
            raise ApplicationError(
                "You do not have permission to delete this reply.",
                code="permission_denied",
                status_code=403,
            )
        self.reply_repo.delete(reply)

    def _update_product_stats(self, product) -> None:
        from apps.products.models import Product

        avg_rating = self.review_repo.average_product_rating(product)
        review_count = self.review_repo.count_product_reviews(product)
        Product.objects.filter(pk=product.pk).update(
            average_rating=Decimal(str(round(avg_rating, 2))),
            review_count=review_count,
        )
