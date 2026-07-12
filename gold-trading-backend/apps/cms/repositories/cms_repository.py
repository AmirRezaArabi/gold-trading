from typing import Optional

from django.db.models import Q, QuerySet
from django.utils import timezone

from apps.cms.models import Banner, FAQ, Page


class PageRepository:

    @staticmethod
    def get_all() -> QuerySet:
        return Page.objects.all().order_by("-created_at")

    @staticmethod
    def get_published() -> QuerySet:
        now = timezone.now()
        return Page.objects.filter(
            is_published=True,
        ).exclude(
            published_at__gt=now,
        ).order_by("-published_at")

    @staticmethod
    def get_by_slug(slug: str) -> Optional[Page]:
        try:
            return Page.objects.get(slug=slug)
        except Page.DoesNotExist:
            return None

    @staticmethod
    def get_by_id(page_id: str) -> Optional[Page]:
        try:
            return Page.objects.get(id=page_id)
        except Page.DoesNotExist:
            return None

    @staticmethod
    def create(**kwargs) -> Page:
        return Page.objects.create(**kwargs)

    @staticmethod
    def update(page: Page, **kwargs) -> Page:
        for key, value in kwargs.items():
            setattr(page, key, value)
        page.save()
        return page

    @staticmethod
    def delete(page: Page) -> None:
        page.delete()

    @staticmethod
    def slug_exists(slug: str, exclude_id=None) -> bool:
        qs = Page.objects.filter(slug=slug)
        if exclude_id:
            qs = qs.exclude(id=exclude_id)
        return qs.exists()


class BannerRepository:

    @staticmethod
    def get_all() -> QuerySet:
        return Banner.objects.all().order_by("sort_order", "-created_at")

    @staticmethod
    def get_active() -> QuerySet:
        now = timezone.now()
        return Banner.objects.filter(
            is_active=True,
        ).filter(
            Q(start_date__isnull=True) | Q(start_date__lte=now),
        ).filter(
            Q(end_date__isnull=True) | Q(end_date__gte=now),
        ).order_by("sort_order")

    @staticmethod
    def get_active_banners() -> QuerySet:
        return Banner.objects.filter(is_active=True).order_by("sort_order")

    @staticmethod
    def get_by_position(position: str) -> QuerySet:
        return Banner.objects.filter(
            is_active=True, position=position
        ).order_by("sort_order")

    @staticmethod
    def get_by_id(banner_id: str) -> Optional[Banner]:
        try:
            return Banner.objects.get(id=banner_id)
        except Banner.DoesNotExist:
            return None

    @staticmethod
    def create(**kwargs) -> Banner:
        return Banner.objects.create(**kwargs)

    @staticmethod
    def update(banner: Banner, **kwargs) -> Banner:
        for key, value in kwargs.items():
            setattr(banner, key, value)
        banner.save()
        return banner

    @staticmethod
    def delete(banner: Banner) -> None:
        banner.delete()


class FAQRepository:

    @staticmethod
    def get_all() -> QuerySet:
        return FAQ.objects.all().order_by("sort_order", "question")

    @staticmethod
    def get_active() -> QuerySet:
        return FAQ.objects.filter(is_active=True).order_by("sort_order", "question")

    @staticmethod
    def get_by_category(category: str) -> QuerySet:
        return FAQ.objects.filter(
            is_active=True, category__iexact=category
        ).order_by("sort_order", "question")

    @staticmethod
    def get_by_id(faq_id: str) -> Optional[FAQ]:
        try:
            return FAQ.objects.get(id=faq_id)
        except FAQ.DoesNotExist:
            return None

    @staticmethod
    def create(**kwargs) -> FAQ:
        return FAQ.objects.create(**kwargs)

    @staticmethod
    def update(faq: FAQ, **kwargs) -> FAQ:
        for key, value in kwargs.items():
            setattr(faq, key, value)
        faq.save()
        return faq

    @staticmethod
    def delete(faq: FAQ) -> None:
        faq.delete()

    @staticmethod
    def get_categories() -> list:
        return (
            FAQ.objects.filter(is_active=True)
            .values_list("category", flat=True)
            .distinct()
            .order_by("category")
        )
