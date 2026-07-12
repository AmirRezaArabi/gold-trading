import pytest
from decimal import Decimal

from apps.reviews.models import Review, ReviewImage, ReviewReply
from apps.products.models import Product
from apps.orders.models import Order


@pytest.mark.django_db
class TestReviewModel:

    def test_create_review(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="reviewer@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        review = Review.objects.create(
            user=user,
            product=product,
            rating=5,
            title="Excellent product",
            comment="Very happy with this purchase",
        )
        assert review.pk is not None
        assert review.rating == 5
        assert review.is_verified_purchase is False

    def test_unique_review_per_user_product(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="unique@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        Review.objects.create(
            user=user,
            product=product,
            rating=4,
        )
        with pytest.raises(Exception):
            Review.objects.create(
                user=user,
                product=product,
                rating=5,
            )

    def test_verified_purchase(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="verified@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        review = Review.objects.create(
            user=user,
            product=product,
            rating=5,
            is_verified_purchase=True,
        )
        assert review.is_verified_purchase is True

    def test_review_str(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="reviewstr@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        review = Review.objects.create(
            user=user,
            product=product,
            rating=4,
        )
        result = str(review)
        assert "4/5" in result
        assert "reviewstr@example.com" in result

    def test_review_reply(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="replyuser@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        review = Review.objects.create(
            user=user,
            product=product,
            rating=5,
        )
        reply = ReviewReply.objects.create(
            review=review,
            user=seller_user,
            comment="Thank you for your review!",
        )
        assert reply.pk is not None
        assert review.replies.count() == 1
