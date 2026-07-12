import hashlib
import uuid
from decimal import Decimal

from django.utils.text import slugify


def generate_unique_slug(instance, title, slug_field="slug"):
    slug = slugify(title)
    Model = instance.__class__
    unique_slug = slug
    counter = 1
    while Model.objects.filter(**{slug_field: unique_slug}).exclude(pk=instance.pk).exists():
        unique_slug = f"{slug}-{counter}"
        counter += 1
    return unique_slug


def generate_order_number():
    return f"GT-{uuid.uuid4().hex[:10].upper()}"


def calculate_dynamic_price(weight_grams, gold_price_per_gram, making_fee, profit_percentage, vat_percentage):
    from decimal import ROUND_HALF_UP
    subtotal = Decimal(str(weight_grams)) * Decimal(str(gold_price_per_gram))
    profit = subtotal * Decimal(str(profit_percentage)) / Decimal("100")
    subtotal_with_profit = subtotal + profit
    vat = subtotal_with_profit * Decimal(str(vat_percentage)) / Decimal("100")
    total = subtotal_with_profit + vat
    making = Decimal(str(making_fee))
    total_with_making = total + making
    return total_with_making.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def format_gold_weight(grams):
    return f"{float(grams):.2f}g"


def generate_otp():
    import random
    return str(random.randint(100000, 999999))


def hash_file(file_obj):
    hasher = hashlib.sha256()
    for chunk in file_obj.chunks():
        hasher.update(chunk)
    return hasher.hexdigest()
