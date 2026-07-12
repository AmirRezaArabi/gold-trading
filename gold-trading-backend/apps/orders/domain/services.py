from decimal import Decimal

from core.constants import ORDER_STATUS_CHOICES

VALID_STATUS_TRANSITIONS = {
    "pending": ["paid", "cancelled"],
    "paid": ["preparing", "cancelled", "refunded"],
    "preparing": ["shipped", "cancelled"],
    "shipped": ["delivered", "returned"],
    "delivered": ["returned", "refunded"],
    "cancelled": [],
    "returned": ["refunded"],
    "refunded": [],
}


class OrderDomainService:

    @staticmethod
    def validate_status_transition(current_status: str, new_status: str) -> bool:
        allowed = VALID_STATUS_TRANSITIONS.get(current_status, [])
        return new_status in allowed

    @staticmethod
    def get_valid_next_statuses(current_status: str) -> list:
        return VALID_STATUS_TRANSITIONS.get(current_status, [])

    @staticmethod
    def calculate_totals(
        items: list,
        shipping_cost: Decimal = Decimal("0"),
        discount_amount: Decimal = Decimal("0"),
    ) -> dict:
        subtotal = sum(item["total_price"] for item in items)
        total_amount = subtotal + shipping_cost - discount_amount
        if total_amount < 0:
            total_amount = Decimal("0")
        return {
            "subtotal": subtotal,
            "total_amount": total_amount,
        }

    @staticmethod
    def can_cancel(order_status: str) -> bool:
        return order_status in ("pending", "paid")

    @staticmethod
    def validate_order_data(data: dict) -> list:
        errors = []
        if not data.get("items"):
            errors.append("Order must contain at least one item.")
        if not data.get("shipping_address"):
            errors.append("Shipping address is required.")
        if not data.get("payment_method"):
            errors.append("Payment method is required.")
        for i, item in enumerate(data.get("items", [])):
            if item.get("quantity") is not None and Decimal(str(item["quantity"])) <= 0:
                errors.append(f"Item {i + 1}: quantity must be greater than 0.")
            if item.get("price_per_unit") is not None and Decimal(str(item["price_per_unit"])) <= 0:
                errors.append(f"Item {i + 1}: price must be greater than 0.")
        return errors
