from django.contrib import admin

from apps.orders.models import Order, OrderItem, OrderStatusHistory, Payment


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = (
        "product",
        "seller",
        "store_name",
        "product_title",
        "product_image",
        "quantity",
        "weight_grams",
        "price_per_unit",
        "total_price",
        "is_gold_by_gram",
    )


class OrderStatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0
    readonly_fields = ("status", "note", "changed_by", "created_at")


class PaymentInline(admin.TabularInline):
    model = Payment
    extra = 0
    readonly_fields = (
        "amount",
        "method",
        "status",
        "transaction_id",
        "gateway_response",
        "created_at",
    )


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_number",
        "user",
        "status",
        "payment_status",
        "payment_method",
        "total_amount",
        "currency",
        "created_at",
    )
    list_filter = ("status", "payment_status", "payment_method", "currency")
    search_fields = (
        "order_number",
        "user__email",
        "user__first_name",
        "user__last_name",
        "coupon_code",
    )
    readonly_fields = (
        "order_number",
        "created_at",
        "updated_at",
        "cancelled_at",
    )
    inlines = [OrderItemInline, OrderStatusHistoryInline, PaymentInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = (
        "order",
        "product_title",
        "seller",
        "quantity",
        "price_per_unit",
        "total_price",
        "is_gold_by_gram",
    )
    list_filter = ("is_gold_by_gram",)
    search_fields = ("product_title", "order__order_number")


@admin.register(OrderStatusHistory)
class OrderStatusHistoryAdmin(admin.ModelAdmin):
    list_display = (
        "order",
        "status",
        "changed_by",
        "created_at",
    )
    list_filter = ("status",)
    readonly_fields = ("created_at", "updated_at")


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = (
        "order",
        "amount",
        "method",
        "status",
        "transaction_id",
        "created_at",
    )
    list_filter = ("status", "method")
    search_fields = (
        "transaction_id",
        "order__order_number",
    )
    readonly_fields = ("created_at", "updated_at")
