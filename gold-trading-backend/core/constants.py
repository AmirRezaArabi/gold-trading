MAX_PRODUCT_IMAGES = 10
MAX_PRODUCT_VIDEOS = 3
MAX_FILE_SIZE_MB = 10
MAX_IMAGE_SIZE_MB = 5

GOLD_KARAT_CHOICES = [
    (10, "10K"),
    (14, "14K"),
    (18, "18K"),
    (21, "21K"),
    (22, "22K"),
    (24, "24K"),
]

ORDER_STATUS_CHOICES = [
    ("pending", "Pending"),
    ("paid", "Paid"),
    ("preparing", "Preparing"),
    ("shipped", "Shipped"),
    ("delivered", "Delivered"),
    ("cancelled", "Cancelled"),
    ("returned", "Returned"),
    ("refunded", "Refunded"),
]

PAYMENT_STATUS_CHOICES = [
    ("pending", "Pending"),
    ("completed", "Completed"),
    ("failed", "Failed"),
    ("refunded", "Refunded"),
]

PAYMENT_METHOD_CHOICES = [
    ("wallet", "Wallet"),
    ("online", "Online Payment"),
    ("gold_wallet", "Gold Wallet"),
    ("mixed", "Mixed Payment"),
]

GOLD_TRANSACTION_TYPE_CHOICES = [
    ("buy", "Buy"),
    ("sell", "Sell"),
    ("transfer", "Transfer"),
    ("convert_to_jewelry", "Convert to Jewelry"),
    ("withdraw", "Withdraw"),
    ("deposit", "Deposit"),
    ("purchase", "Purchase Credit"),
    ("refund", "Refund"),
]

WALLET_TRANSACTION_TYPE_CHOICES = [
    ("deposit", "Deposit"),
    ("withdrawal", "Withdrawal"),
    ("purchase", "Purchase"),
    ("refund", "Refund"),
    ("transfer", "Transfer"),
    ("settlement", "Settlement"),
    ("gold_buy", "Gold Buy"),
    ("gold_sell", "Gold Sell"),
    ("gold_purchase", "Gold Purchase"),
    ("gold_refund", "Gold Refund"),
]

NOTIFICATION_TYPE_CHOICES = [
    ("order", "Order"),
    ("payment", "Payment"),
    ("shipping", "Shipping"),
    ("promotion", "Promotion"),
    ("system", "System"),
    ("review", "Review"),
    ("wallet", "Wallet"),
]

USER_ROLE_CHOICES = [
    ("customer", "Customer"),
    ("seller", "Seller"),
    ("admin", "Admin"),
    ("super_admin", "Super Admin"),
]

PRODUCT_TYPE_CHOICES = [
    ("jewelry", "Jewelry"),
    ("gold_coin", "Gold Coin"),
    ("gold_bar", "Gold Bar"),
    ("investment_gold", "Investment Gold"),
    ("gold_by_gram", "Gold by Gram"),
    ("gift_card", "Gift Card"),
]

SETTLEMENT_STATUS_CHOICES = [
    ("pending", "Pending"),
    ("approved", "Approved"),
    ("processing", "Processing"),
    ("completed", "Completed"),
    ("rejected", "Rejected"),
]

PURITY_CHOICES = [
    ("999", "999 Fine Gold"),
    ("995", "995 Pure Gold"),
    ("990", "990 Gold"),
    ("958", "958 Britannia"),
    ("916", "916 22K"),
    ("750", "750 18K"),
    ("585", "585 14K"),
    ("375", "375 9K"),
]
