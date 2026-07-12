from django.urls import path

from .views import (
    ChangePasswordView,
    LoginView,
    OTPSendView,
    OTPVerifyView,
    RefreshTokenView,
    RegisterView,
    UserViewSet,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("otp/send/", OTPSendView.as_view(), name="auth-otp-send"),
    path("otp/verify/", OTPVerifyView.as_view(), name="auth-otp-verify"),
    path("me/", UserViewSet.as_view(), name="auth-me"),
    path("change-password/", ChangePasswordView.as_view(), name="auth-change-password"),
    path("token/refresh/", RefreshTokenView.as_view(), name="auth-token-refresh"),
]
