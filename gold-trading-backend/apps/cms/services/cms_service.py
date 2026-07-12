from typing import Optional

from django.utils import timezone

from core.exceptions import ApplicationError, NotFoundError, ValidationError
from core.utils import generate_unique_slug

from apps.cms.models import Banner, FAQ, Page
from apps.cms.repositories.cms_repository import (
    BannerRepository,
    FAQRepository,
    PageRepository,
)


class PageService:
    def __init__(self):
        self.page_repo = PageRepository()

    def create_page(self, **kwargs) -> Page:
        title = kwargs.get("title", "")
        if "slug" not in kwargs or not kwargs["slug"]:
            kwargs["slug"] = generate_unique_slug(
                Page(title=title), title, slug_field="slug"
            )
        else:
            slug = kwargs["slug"]
            if self.page_repo.slug_exists(slug):
                raise ApplicationError(
                    "A page with this slug already exists.",
                    code="page_slug_exists",
                )
        page = self.page_repo.create(**kwargs)
        return page

    def update_page(self, page_id: str, **kwargs) -> Page:
        page = self.page_repo.get_by_id(page_id)
        if not page:
            raise NotFoundError("Page not found.")
        if "title" in kwargs and "slug" not in kwargs:
            kwargs["slug"] = generate_unique_slug(
                page, kwargs["title"], slug_field="slug"
            )
        if "slug" in kwargs and kwargs["slug"]:
            if self.page_repo.slug_exists(kwargs["slug"], exclude_id=page.id):
                raise ApplicationError(
                    "A page with this slug already exists.",
                    code="page_slug_exists",
                )
        page = self.page_repo.update(page, **kwargs)
        return page

    def delete_page(self, page_id: str) -> None:
        page = self.page_repo.get_by_id(page_id)
        if not page:
            raise NotFoundError("Page not found.")
        self.page_repo.delete(page)

    def get_page(self, page_id: str) -> Page:
        page = self.page_repo.get_by_id(page_id)
        if not page:
            raise NotFoundError("Page not found.")
        return page

    def get_page_by_slug(self, slug: str) -> Page:
        page = self.page_repo.get_by_slug(slug)
        if not page:
            raise NotFoundError("Page not found.")
        return page

    def get_pages(self, published_only: bool = False) -> Page.objects:
        if published_only:
            return self.page_repo.get_published()
        return self.page_repo.get_all()

    def publish_page(self, page_id: str) -> Page:
        page = self.page_repo.get_by_id(page_id)
        if not page:
            raise NotFoundError("Page not found.")
        page = self.page_repo.update(
            page,
            is_published=True,
            published_at=timezone.now(),
        )
        return page


class BannerService:
    def __init__(self):
        self.banner_repo = BannerRepository()

    def create_banner(self, **kwargs) -> Banner:
        banner = self.banner_repo.create(**kwargs)
        return banner

    def update_banner(self, banner_id: str, **kwargs) -> Banner:
        banner = self.banner_repo.get_by_id(banner_id)
        if not banner:
            raise NotFoundError("Banner not found.")
        banner = self.banner_repo.update(banner, **kwargs)
        return banner

    def delete_banner(self, banner_id: str) -> None:
        banner = self.banner_repo.get_by_id(banner_id)
        if not banner:
            raise NotFoundError("Banner not found.")
        self.banner_repo.delete(banner)

    def get_banner(self, banner_id: str) -> Banner:
        banner = self.banner_repo.get_by_id(banner_id)
        if not banner:
            raise NotFoundError("Banner not found.")
        return banner

    def get_banners(self, active_only: bool = False) -> Banner.objects:
        if active_only:
            return self.banner_repo.get_active_banners()
        return self.banner_repo.get_all()

    def get_banners_by_position(self, position: str) -> Banner.objects:
        return self.banner_repo.get_by_position(position)


class FAQService:
    def __init__(self):
        self.faq_repo = FAQRepository()

    def create_faq(self, **kwargs) -> FAQ:
        faq = self.faq_repo.create(**kwargs)
        return faq

    def update_faq(self, faq_id: str, **kwargs) -> FAQ:
        faq = self.faq_repo.get_by_id(faq_id)
        if not faq:
            raise NotFoundError("FAQ not found.")
        faq = self.faq_repo.update(faq, **kwargs)
        return faq

    def delete_faq(self, faq_id: str) -> None:
        faq = self.faq_repo.get_by_id(faq_id)
        if not faq:
            raise NotFoundError("FAQ not found.")
        self.faq_repo.delete(faq)

    def get_faq(self, faq_id: str) -> FAQ:
        faq = self.faq_repo.get_by_id(faq_id)
        if not faq:
            raise NotFoundError("FAQ not found.")
        return faq

    def get_faqs(self, active_only: bool = False) -> FAQ.objects:
        if active_only:
            return self.faq_repo.get_active()
        return self.faq_repo.get_all()

    def get_faqs_by_category(self, category: str) -> FAQ.objects:
        return self.faq_repo.get_by_category(category)

    def get_categories(self) -> list:
        return self.faq_repo.get_categories()
