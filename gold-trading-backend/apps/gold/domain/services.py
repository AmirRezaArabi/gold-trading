from decimal import Decimal, ROUND_HALF_UP

from core.exceptions import ValidationError


class GoldCalculationService:

    @staticmethod
    def calculate_purchase_price(
        quantity_grams: Decimal, price_per_gram: Decimal
    ) -> Decimal:
        GoldCalculationService.validate_quantity(quantity_grams)
        if price_per_gram <= 0:
            raise ValidationError("Price per gram must be greater than zero.")
        total = Decimal(str(quantity_grams)) * Decimal(str(price_per_gram))
        return total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

    @staticmethod
    def calculate_sell_price(
        quantity_grams: Decimal, price_per_gram: Decimal
    ) -> Decimal:
        GoldCalculationService.validate_quantity(quantity_grams)
        if price_per_gram <= 0:
            raise ValidationError("Price per gram must be greater than zero.")
        total = Decimal(str(quantity_grams)) * Decimal(str(price_per_gram))
        return total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

    @staticmethod
    def validate_quantity(quantity: Decimal):
        if quantity <= 0:
            raise ValidationError("Quantity must be greater than zero.")
        if quantity != quantity.quantize(Decimal("0.001"), rounding=ROUND_HALF_UP):
            raise ValidationError("Quantity must have at most 3 decimal places.")
