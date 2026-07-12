from decimal import Decimal

from django.db import transaction
from django.db.models import Avg

from core.exceptions import ConflictError, NotFoundError, ValidationError

from apps.sellers.models import SellerProfile, Store, StoreRating


class SellerService:

    @staticmethod
    @transaction.atomic
    def create_seller_profile(user, **data):
        if SellerProfile.objects.filter(user=user).exists():
            raise ConflictError("Seller profile already exists for this user.")
        profile = SellerProfile.objects.create(user=user, **data)
        return profile

    @staticmethod
    @transaction.atomic
    def get_seller_profile(user):
        try:
            return SellerProfile.objects.get(user=user)
        except SellerProfile.DoesNotExist:
            raise NotFoundError("Seller profile not found.")

    @staticmethod
    @transaction.atomic
    def update_seller_profile(user, **data):
        profile = SellerService.get_seller_profile(user)
        for field, value in data.items():
            setattr(profile, field, value)
        profile.save()
        return profile

    @staticmethod
    @transaction.atomic
    def create_store(seller, **data):
        if not SellerProfile.objects.filter(user=seller).exists():
            raise ValidationError("You must create a seller profile first.")
        store = Store.objects.create(seller=seller, **data)
        return store

    @staticmethod
    def get_store_by_slug(slug):
        try:
            return Store.objects.get(slug=slug)
        except Store.DoesNotExist:
            raise NotFoundError("Store not found.")

    @staticmethod
    def get_seller_stores(seller):
        return Store.objects.filter(seller=seller)

    @staticmethod
    def get_featured_stores():
        return Store.objects.filter(is_active=True, is_featured=True)

    @staticmethod
    @transaction.atomic
    def deactivate_store(store, user):
        if store.seller != user and user.role not in ("admin", "super_admin"):
            from core.exceptions import PermissionDeniedError
            raise PermissionDeniedError("You do not have permission to deactivate this store.")
        store.is_active = False
        store.save(update_fields=["is_active"])
        return store

    @staticmethod
    @transaction.atomic
    def update_store_average_rating(store):
        result = store.ratings.aggregate(average=Avg("rating"))
        average = result["average"]
        store.average_rating = Decimal(str(average)) if average else Decimal("0.00")
        store.save(update_fields=["average_rating"])

    @staticmethod
    @transaction.atomic
    def recalculate_store_rating(store):
        SellerService.update_store_average_rating(store)

    @staticmethod
    def create_rating(store, user, rating, comment=""):
        if StoreRating.objects.filter(store=store, user=user).exists():
            raise ConflictError("You have already rated this store.")
        store_rating = StoreRating.objects.create(
            store=store, user=user, rating=rating, comment=comment
        )
        SellerService.update_store_average_rating(store)
        return store_rating

    @staticmethod
    @transaction.atomic
    def update_rating(rating_instance, rating=None, comment=None):
        if rating is not None:
            rating_instance.rating = rating
        if comment is not None:
            rating_instance.comment = comment
        rating_instance.save()
        SellerService.update_store_average_rating(rating_instance.store)
        return rating_instance

    @staticmethod
    @transaction.atomic
    def delete_rating(rating_instance):
        store = rating_instance.store
        rating_instance.delete()
        SellerService.update_store_average_rating(store)

    @staticmethod
    def increment_store_orders(store):
        store.total_orders += 1
        store.save(update_fields=["total_orders"])

    @staticmethod
    def increment_store_products(store):
        store.total_products += 1
        store.save(update_fields=["total_products"])

    @staticmethod
    def decrement_store_products(store):
        if store.total_products > 0:
            store.total_products -= 1
            store.save(update_fields=["total_products"])

    @staticmethod
    def increment_seller_sales(profile, amount):
        profile.total_sales += 1
        profile.total_revenue += Decimal(str(amount))
        profile.save(update_fields=["total_sales", "total_revenue"])
