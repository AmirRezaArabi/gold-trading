from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from core.constants import GOLD_KARAT_CHOICES, PRODUCT_TYPE_CHOICES, PURITY_CHOICES
from core.mixins import TimeStampedModel, UUIDModel, upload_to
from core.utils import generate_unique_slug


class Brand(UUIDModel, TimeStampedModel):
    name = models.CharField(max_length=255, unique=True)
    slug = models.SlugField(max_length=255, unique=True, blank=True)
    logo = models.ImageField(upload_to=upload_to, blank=True, null=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Brand"
        verbose_name_plural = "Brands"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.name)
        super().save(*args, **kwargs)


class Category(UUIDModel, TimeStampedModel):
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, blank=True)
    description = models.TextField(blank=True)
    icon = models.ImageField(upload_to=upload_to, blank=True, null=True)
    image = models.ImageField(upload_to=upload_to, blank=True, null=True)
    parent = models.ForeignKey(
        "self",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="children",
    )
    is_active = models.BooleanField(default=True)
    sort_order = models.IntegerField(default=0)
    lft = models.IntegerField(default=0, editable=False)
    rght = models.IntegerField(default=0, editable=False)
    tree_id = models.IntegerField(default=0, editable=False)
    level = models.IntegerField(default=0, editable=False)

    class Meta:
        ordering = ["tree_id", "lft", "sort_order"]
        verbose_name = "Category"
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        is_new = not self.pk
        if not self.slug:
            self.slug = generate_unique_slug(self, self.name)
        if is_new:
            self._insert_into_tree()
        super().save(*args, **kwargs)

    def _insert_into_tree(self):
        from django.db.models import Max
        if self.parent:
            self.tree_id = self.parent.tree_id
            max_rght = Category.objects.filter(tree_id=self.tree_id).aggregate(
                m=Max("rght")
            )["m"] or 0
            Category.objects.filter(
                tree_id=self.tree_id, lft__gt=max_rght
            ).update(lft=models.F("lft") + 2)
            Category.objects.filter(
                tree_id=self.tree_id, rght__gt=max_rght
            ).update(rght=models.F("rght") + 2)
            self.lft = max_rght + 1
            self.rght = max_rght + 2
            self.level = self.parent.level + 1
        else:
            max_tree = Category.objects.aggregate(m=Max("tree_id"))["m"] or 0
            self.tree_id = max_tree + 1
            max_rght = (
                Category.objects.filter(tree_id=self.tree_id).aggregate(m=Max("rght"))["m"] or 0
            )
            self.lft = max_rght + 1
            self.rght = max_rght + 2
            self.level = 0

    def get_children(self):
        return Category.objects.filter(parent=self)

    def get_descendants(self):
        return Category.objects.filter(
            tree_id=self.tree_id, lft__gt=self.lft, rght__lt=self.rght
        )

    def get_parents(self):
        return Category.objects.filter(
            tree_id=self.tree_id, lft__lt=self.lft, rght__gt=self.rght
        )


class Product(UUIDModel, TimeStampedModel):
    store = models.ForeignKey(
        "sellers.Store",
        on_delete=models.CASCADE,
        related_name="products",
    )
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, blank=True, allow_unicode=True)
    description = models.TextField(blank=True)
    product_type = models.CharField(max_length=50, choices=PRODUCT_TYPE_CHOICES)
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="products",
    )
    brand = models.ForeignKey(
        Brand,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="products",
    )
    weight = models.DecimalField(max_digits=10, decimal_places=3)
    purity = models.CharField(max_length=10, choices=PURITY_CHOICES)
    gold_karat = models.IntegerField(choices=GOLD_KARAT_CHOICES)
    making_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    profit_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    vat_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=15)
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    stock_quantity = models.PositiveIntegerField(default=0)
    minimum_order_quantity = models.DecimalField(
        max_digits=10, decimal_places=2, default=0.01
    )
    views_count = models.PositiveIntegerField(default=0)
    sales_count = models.PositiveIntegerField(default=0)
    average_rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
    )
    review_count = models.PositiveIntegerField(default=0)
    meta_title = models.CharField(max_length=255, blank=True)
    meta_description = models.TextField(blank=True)
    meta_keywords = models.CharField(max_length=500, blank=True)
    seller_notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Product"
        verbose_name_plural = "Products"
        indexes = [
            models.Index(fields=["is_active", "is_featured"]),
            models.Index(fields=["store", "is_active"]),
            models.Index(fields=["category", "is_active"]),
            models.Index(fields=["product_type"]),
            models.Index(fields=["gold_karat"]),
            models.Index(fields=["purity"]),
        ]

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.title)
        super().save(*args, **kwargs)


class ProductImage(UUIDModel, TimeStampedModel):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="images",
    )
    image = models.ImageField(upload_to=upload_to)
    alt_text = models.CharField(max_length=255, blank=True)
    sort_order = models.IntegerField(default=0)
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ["sort_order"]
        verbose_name = "Product Image"
        verbose_name_plural = "Product Images"

    def __str__(self):
        return f"Image for {self.product.title}"

    def save(self, *args, **kwargs):
        if self.is_primary:
            ProductImage.objects.filter(product=self.product, is_primary=True).exclude(
                pk=self.pk
            ).update(is_primary=False)
        super().save(*args, **kwargs)


class ProductVideo(UUIDModel, TimeStampedModel):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="videos",
    )
    video = models.FileField(upload_to=upload_to)
    title = models.CharField(max_length=255, blank=True)
    sort_order = models.IntegerField(default=0)

    class Meta:
        ordering = ["sort_order"]
        verbose_name = "Product Video"
        verbose_name_plural = "Product Videos"

    def __str__(self):
        return f"Video for {self.product.title}"


class ProductVariant(UUIDModel, TimeStampedModel):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="variants",
    )
    name = models.CharField(max_length=255, help_text="e.g. 0.25g, 1g, 2.5g, 10g")
    weight_grams = models.DecimalField(max_digits=10, decimal_places=3)
    price_override = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    sort_order = models.IntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "weight_grams"]
        verbose_name = "Product Variant"
        verbose_name_plural = "Product Variants"
        unique_together = ("product", "name")

    def __str__(self):
        return f"{self.product.title} - {self.name}"
