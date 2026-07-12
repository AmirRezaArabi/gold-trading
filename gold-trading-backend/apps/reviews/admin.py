from django.contrib import admin

from apps.reviews.models import Review, ReviewImage, ReviewReply


class ReviewImageInline(admin.TabularInline):
    model = ReviewImage
    extra = 1
    fields = ["image", "alt_text", "sort_order"]


class ReviewReplyInline(admin.TabularInline):
    model = ReviewReply
    extra = 0
    readonly_fields = ["user", "comment", "created_at"]
    fields = ["user", "comment", "created_at"]


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "user",
        "product",
        "rating",
        "title",
        "is_verified_purchase",
        "is_approved",
        "helpful_count",
        "created_at",
    ]
    list_filter = ["is_approved", "is_verified_purchase", "rating"]
    search_fields = ["user__email", "product__title", "title", "comment"]
    readonly_fields = ["user", "product", "order", "helpful_count", "created_at", "updated_at"]
    list_editable = ["is_approved"]
    inlines = [ReviewImageInline, ReviewReplyInline]
    raw_id_fields = ["user", "product", "order"]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("user", "product", "order")

    def has_change_permission(self, request, obj=None):
        return request.user.role in ("admin", "super_admin")


@admin.register(ReviewImage)
class ReviewImageAdmin(admin.ModelAdmin):
    list_display = ["id", "review", "alt_text", "sort_order"]
    list_filter = ["sort_order"]
    raw_id_fields = ["review"]


@admin.register(ReviewReply)
class ReviewReplyAdmin(admin.ModelAdmin):
    list_display = ["id", "review", "user", "comment", "created_at"]
    list_filter = ["created_at"]
    search_fields = ["user__email", "comment"]
    raw_id_fields = ["review", "user"]
    readonly_fields = ["created_at", "updated_at"]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("user", "review")
