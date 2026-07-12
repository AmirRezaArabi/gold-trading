import pytest
from decimal import Decimal

from apps.reviews.services.review_service import ReviewService
from apps.reviews.models import Review
from core.exceptions import ApplicationError, ValidationError


@pytest.mark.django_db
class TestReviewService:

    def setup_method(self):
        self.service = ReviewService()

    def test_create_review(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="svcreview@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        review = self.service.create_review(
            user=user,
            product=product,
            data={
                "rating": 5,
                "title": "Great product",
                "comment": "Love it!",
            },
        )
        assert review.pk is not None
        assert review.rating == 5

    def test_create_review_duplicate(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="dupreview@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        self.service.create_review(
            user=user,
            product=product,
            data={"rating": 5},
        )
        with pytest.raises(ApplicationError, match="already reviewed"):
            self.service.create_review(
                user=user,
                product=product,
                data={"rating": 4},
            )

    def test_create_review_invalid_rating(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="invrating@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        with pytest.raises(ValidationError, match="Rating must be"):
            self.service.create_review(
                user=user,
                product=product,
                data={"rating": 6},
            )

    def test_create_review_not_verified(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="notverified@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        review = self.service.create_review(
            user=user,
            product=product,
            data={"rating": 4},
        )
        assert review.is_verified_purchase is False

    def test_mark_helpful(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="helpful@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        review = self.service.create_review(
            user=user,
            product=product,
            data={"rating": 5, "comment": "Helpful review"},
        )
        count = self.service.mark_helpful(review.pk)
        assert count == 1

        count = self.service.mark_helpful(review.pk)
        assert count == 2

    def test_delete_review(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="delreview@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        review = self.service.create_review(
            user=user,
            product=product,
            data={"rating": 3},
        )
        self.service.delete_review(review, user)
        assert Review.objects.filter(pk=review.pk).count() == 0

    def test_delete_review_permission_denied(self, create_user, create_store, seller_user, create_product):
        user1 = create_user(email="del1@example.com")
        user2 = create_user(email="del2@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        review = self.service.create_review(
            user=user1,
            product=product,
            data={"rating": 3},
        )
        with pytest.raises(ApplicationError, match="permission"):
            self.service.delete_review(review, user2)
