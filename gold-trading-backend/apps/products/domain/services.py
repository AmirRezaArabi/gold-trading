from decimal import ROUND_HALF_UP, Decimal


class DynamicPricingService:
    def calculate_price(
        self,
        weight_grams: Decimal,
        gold_price_per_gram: Decimal,
        making_fee: Decimal,
        profit_percentage: Decimal,
        vat_percentage: Decimal,
    ) -> Decimal:
        subtotal = weight_grams * gold_price_per_gram
        profit = subtotal * profit_percentage / Decimal("100")
        subtotal_with_profit = subtotal + profit + making_fee
        vat = subtotal_with_profit * vat_percentage / Decimal("100")
        total = subtotal_with_profit + vat
        return total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
