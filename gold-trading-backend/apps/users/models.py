from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models

from core.mixins import TimeStampedModel, UUIDModel, upload_to

GENDER_CHOICES = [
    ("male", "Male"),
    ("female", "Female"),
    ("other", "Other"),
    ("prefer_not_to_say", "Prefer not to say"),
]

LOYALTY_LEVEL_CHOICES = [
    ("bronze", "Bronze"),
    ("silver", "Silver"),
    ("gold", "Gold"),
    ("platinum", "Platinum"),
]

LANGUAGE_CHOICES = [
    ("en", "English"),
    ("ar", "Arabic"),
    ("tr", "Turkish"),
    ("fr", "French"),
    ("de", "German"),
]


class UserProfile(TimeStampedModel, UUIDModel):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    bio = models.TextField(max_length=500, blank=True, default="")
    avatar = models.ImageField(upload_to=upload_to, blank=True, null=True)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=20, choices=GENDER_CHOICES, blank=True, default="")
    phone = models.CharField(max_length=20, blank=True, default="")
    city = models.CharField(max_length=100, blank=True, default="")
    country = models.CharField(max_length=100, blank=True, default="")
    language_preference = models.CharField(
        max_length=5,
        choices=LANGUAGE_CHOICES,
        default="en",
    )
    loyalty_points = models.IntegerField(
        default=0,
        validators=[MinValueValidator(0)],
    )
    loyalty_level = models.CharField(
        max_length=10,
        choices=LOYALTY_LEVEL_CHOICES,
        default="bronze",
    )

    class Meta:
        verbose_name = "User Profile"
        verbose_name_plural = "User Profiles"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Profile of {self.user.email}"

    @property
    def full_name(self):
        return f"{self.user.first_name} {self.user.last_name}".strip()

    def calculate_loyalty_level(self):
        if self.loyalty_points >= 15000:
            return "platinum"
        if self.loyalty_points >= 5000:
            return "gold"
        if self.loyalty_points >= 1000:
            return "silver"
        return "bronze"

    def add_loyalty_points(self, points):
        self.loyalty_points += points
        self.loyalty_level = self.calculate_loyalty_level()
        self.save(update_fields=["loyalty_points", "loyalty_level", "updated_at"])

    def deduct_loyalty_points(self, points):
        if self.loyalty_points < points:
            return False
        self.loyalty_points -= points
        self.loyalty_level = self.calculate_loyalty_level()
        self.save(update_fields=["loyalty_points", "loyalty_level", "updated_at"])
        return True


class Address(TimeStampedModel, UUIDModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="addresses",
    )
    title = models.CharField(max_length=50, help_text="e.g. Home, Work, etc.")
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20)
    address_line_1 = models.CharField(max_length=255)
    address_line_2 = models.CharField(max_length=255, blank=True, default="")
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100, blank=True, default="")
    postal_code = models.CharField(max_length=20, blank=True, default="")
    country = models.CharField(max_length=100)
    is_default = models.BooleanField(default=False)
    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
    )
    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
    )

    class Meta:
        verbose_name = "Address"
        verbose_name_plural = "Addresses"
        ordering = ["-is_default", "-created_at"]

    def __str__(self):
        return f"{self.title} - {self.address_line_1}, {self.city}"

    def save(self, *args, **kwargs):
        if self.is_default:
            Address.objects.filter(user=self.user, is_default=True).exclude(
                pk=self.pk
            ).update(is_default=False)
        super().save(*args, **kwargs)
