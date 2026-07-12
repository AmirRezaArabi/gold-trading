from django.contrib import admin

from apps.cms.models import Banner, FAQ, Page


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "slug",
        "is_published",
        "published_at",
        "created_at",
        "updated_at",
    ]
    list_filter = ["is_published"]
    search_fields = ["title", "slug", "content"]
    prepopulated_fields = {"slug": ("title",)}
    list_editable = ["is_published"]
    readonly_fields = ["published_at", "created_at", "updated_at"]


@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "position",
        "sort_order",
        "is_active",
        "start_date",
        "end_date",
        "created_at",
    ]
    list_filter = ["position", "is_active"]
    search_fields = ["title", "subtitle"]
    list_editable = ["is_active", "sort_order"]
    readonly_fields = ["created_at", "updated_at"]


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = [
        "question",
        "category",
        "sort_order",
        "is_active",
        "created_at",
    ]
    list_filter = ["category", "is_active"]
    search_fields = ["question", "answer"]
    list_editable = ["is_active", "sort_order"]
    readonly_fields = ["created_at", "updated_at"]
