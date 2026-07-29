from decimal import Decimal, ROUND_HALF_DOWN, ROUND_HALF_UP

from core.exceptions import ValidationError


class GoldCalculationService:

    PLATFORM_FEE_PERCENT = Decimal("3.00")
    PLATFORM_SPREAD_PERCENT = Decimal("2.00")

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
        if quantity != quantity.quantize(Decimal("0.000001"), rounding=ROUND_HALF_UP):
            raise ValidationError("Quantity must have at most 6 decimal places.")

    @staticmethod
    def calculate_buy_preview(amount_irr: Decimal = None, grams: Decimal = None, price_per_gram: Decimal = None) -> dict:
        if not price_per_gram or price_per_gram <= 0:
            raise ValidationError("Valid price per gram is required.")

        buy_price = price_per_gram
        spread_amount = Decimal("0")

        if amount_irr is not None:
            amount_irr = Decimal(str(amount_irr))
            if amount_irr <= 0:
                raise ValidationError("Amount must be positive.")
            gross_grams = amount_irr / buy_price
            platform_fee = amount_irr * GoldCalculationService.PLATFORM_FEE_PERCENT / Decimal("100")
            net_amount = amount_irr - platform_fee
            net_grams = net_amount / buy_price
            net_grams = net_grams.quantize(Decimal("0.000001"), rounding=ROUND_HALF_DOWN)
            result = {
                "method": "money",
                "input_amount": amount_irr,
                "gross_grams": gross_grams.quantize(Decimal("0.000001"), rounding=ROUND_HALF_DOWN),
                "price_per_gram": buy_price,
                "platform_fee": platform_fee.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
                "platform_spread": Decimal("0"),
                "net_grams": net_grams,
                "net_amount": net_amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            }
        elif grams is not None:
            grams = Decimal(str(grams))
            GoldCalculationService.validate_quantity(grams)
            gross_amount = grams * buy_price
            platform_fee = gross_amount * GoldCalculationService.PLATFORM_FEE_PERCENT / Decimal("100")
            net_amount = gross_amount + platform_fee
            result = {
                "method": "grams",
                "input_grams": grams,
                "gross_amount": gross_amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
                "price_per_gram": buy_price,
                "platform_fee": platform_fee.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
                "platform_spread": Decimal("0"),
                "net_amount": net_amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            }

        result["currency"] = "IRR"
        return result

    @staticmethod
    def calculate_sell_preview(grams: Decimal, price_per_gram: Decimal) -> dict:
        grams = Decimal(str(grams))
        GoldCalculationService.validate_quantity(grams)
        if price_per_gram <= 0:
            raise ValidationError("Valid price per gram is required.")

        sell_price = price_per_gram
        gross_amount = grams * sell_price
        platform_fee = gross_amount * GoldCalculationService.PLATFORM_FEE_PERCENT / Decimal("100")
        net_amount = gross_amount - platform_fee
        spread_amount = gross_amount * GoldCalculationService.PLATFORM_SPREAD_PERCENT / Decimal("100")

        return {
            "grams": grams,
            "price_per_gram": sell_price,
            "gross_amount": gross_amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            "platform_fee": platform_fee.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            "platform_spread": spread_amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            "net_amount": net_amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            "fee_percentage": GoldCalculationService.PLATFORM_FEE_PERCENT,
            "currency": "IRR",
        }
