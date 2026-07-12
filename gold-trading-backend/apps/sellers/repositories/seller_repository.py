from django.db.models import Q, QuerySet

from apps.sellers.models import SellerProfile, Store, StoreRating


class SellerProfileRepository:

    @staticmethod
    def get_by_user(user) -> SellerProfile:
        return SellerProfile.objects.get(user=user)

    @staticmethod
    def get_by_id(profile_id) -> SellerProfile:
        return SellerProfile.objects.get(pk=profile_id)

    @staticmethod
    def filter_by_user(user) -> QuerySet:
        return SellerProfile.objects.filter(user=user)

    @staticmethod
    def filter_verified() -> QuerySet:
        return SellerProfile.objects.filter(is_verified=True)

    @staticmethod
    def filter_unverified() -> QuerySet:
        return SellerProfile.objects.filter(is_verified=False)

    @staticmethod
    def exists_for_user(user) -> bool:
        return SellerProfile.objects.filter(user=user).exists()

    @staticmethod
    def create(**data) -> SellerProfile:
        return SellerProfile.objects.create(**data)

    @staticmethod
    def update(profile, **data) -> SellerProfile:
        for field, value in data.items():
            setattr(profile, field, value)
        profile.save()
        return profile

    @staticmethod
    def count() -> int:
        return SellerProfile.objects.count()

    @staticmethod
    def search(query: str) -> QuerySet:
        return SellerProfile.objects.filter(
            Q(business_name__icontains=query)
            | Q(business_registration_number__icontains=query)
        )


class StoreRepository:

    @staticmethod
    def get_by_slug(slug) -> Store:
        return Store.objects.get(slug=slug)

    @staticmethod
    def get_by_id(store_id) -> Store:
        return Store.objects.get(pk=store_id)

    @staticmethod
    def get_by_seller(seller) -> QuerySet:
        return Store.objects.filter(seller=seller)

    @staticmethod
    def get_active() -> QuerySet:
        return Store.objects.filter(is_active=True)

    @staticmethod
    def get_featured() -> QuerySet:
        return Store.objects.filter(is_active=True, is_featured=True)

    @staticmethod
    def filter_by_city(city: str) -> QuerySet:
        return Store.objects.filter(city__icontains=city, is_active=True)

    @staticmethod
    def filter_by_country(country: str) -> QuerySet:
        return Store.objects.filter(country__icontains=country, is_active=True)

    @staticmethod
    def exists_by_seller_and_name(seller, name: str) -> bool:
        return Store.objects.filter(seller=seller, name__iexact=name).exists()

    @staticmethod
    def exists_by_slug(slug: str, exclude_id=None) -> bool:
        qs = Store.objects.filter(slug=slug)
        if exclude_id:
            qs = qs.exclude(pk=exclude_id)
        return qs.exists()

    @staticmethod
    def create(**data) -> Store:
        return Store.objects.create(**data)

    @staticmethod
    def update(store, **data) -> Store:
        for field, value in data.items():
            setattr(store, field, value)
        store.save()
        return store

    @staticmethod
    def count() -> int:
        return Store.objects.count()

    @staticmethod
    def count_active() -> int:
        return Store.objects.filter(is_active=True).count()

    @staticmethod
    def search(query: str) -> QuerySet:
        return Store.objects.filter(
            Q(name__icontains=query) | Q(description__icontains=query),
            is_active=True,
        )


class StoreRatingRepository:

    @staticmethod
    def get_by_store(store) -> QuerySet:
        return StoreRating.objects.filter(store=store)

    @staticmethod
    def get_by_user(user) -> QuerySet:
        return StoreRating.objects.filter(user=user)

    @staticmethod
    def get_by_store_and_user(store, user) -> StoreRating:
        return StoreRating.objects.get(store=store, user=user)

    @staticmethod
    def exists_for_store_and_user(store, user) -> bool:
        return StoreRating.objects.filter(store=store, user=user).exists()

    @staticmethod
    def get_store_average(store) -> float:
        from django.db.models import Avg
        result = store.ratings.aggregate(average=Avg("rating"))
        return result["average"] or 0.0

    @staticmethod
    def create(**data) -> StoreRating:
        return StoreRating.objects.create(**data)

    @staticmethod
    def update(rating_instance, **data) -> StoreRating:
        for field, value in data.items():
            setattr(rating_instance, field, value)
        rating_instance.save()
        return rating_instance

    @staticmethod
    def delete(rating_instance):
        rating_instance.delete()

    @staticmethod
    def count_by_store(store) -> int:
        return StoreRating.objects.filter(store=store).count()
