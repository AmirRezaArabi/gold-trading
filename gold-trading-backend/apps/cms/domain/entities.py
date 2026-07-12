from dataclasses import dataclass
from typing import Optional


@dataclass
class PageEntity:
    title: str
    slug: str
    content: str
    meta_title: str = ""
    meta_description: str = ""
    is_published: bool = False
    id: Optional[str] = None

    def publish(self):
        from django.utils import timezone
        self.is_published = True
        self.published_at = timezone.now()


@dataclass
class BannerEntity:
    title: str
    position: str
    image_url: str
    subtitle: str = ""
    link_url: str = ""
    is_active: bool = True
    sort_order: int = 0
    id: Optional[str] = None

    def is_currently_active(self) -> bool:
        from django.utils import timezone

        now = timezone.now()
        if not self.is_active:
            return False
        return True


@dataclass
class FAQEntity:
    question: str
    answer: str
    category: str = ""
    sort_order: int = 0
    is_active: bool = True
    id: Optional[str] = None
