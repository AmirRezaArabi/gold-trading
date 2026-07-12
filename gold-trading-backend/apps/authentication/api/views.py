from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from ..services.auth_service import AuthService

from .serializers import (
    ChangePasswordSerializer,
    LoginSerializer,
    OTPSendSerializer,
    OTPVerifySerializer,
    RefreshTokenSerializer,
    RegisterSerializer,
    UserSerializer,
)


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.auth_service = AuthService()

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = self.auth_service.register(
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
            first_name=serializer.validated_data.get("first_name", ""),
            last_name=serializer.validated_data.get("last_name", ""),
            phone=serializer.validated_data.get("phone"),
        )

        return Response(
            {
                "success": True,
                "data": {
                    "user": UserSerializer(result["user"]).data,
                    "tokens": result["tokens"],
                },
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.auth_service = AuthService()

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = self.auth_service.login(
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
        )

        return Response(
            {
                "success": True,
                "data": {
                    "user": UserSerializer(result["user"]).data,
                    "tokens": result["tokens"],
                },
            }
        )


class OTPSendView(APIView):
    permission_classes = [AllowAny]

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.auth_service = AuthService()

    def post(self, request):
        serializer = OTPSendSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = self.auth_service.send_otp(
            recipient=serializer.validated_data["recipient"],
            channel=serializer.validated_data["channel"],
        )

        return Response(
            {
                "success": True,
                "data": result,
            }
        )


class OTPVerifyView(APIView):
    permission_classes = [AllowAny]

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.auth_service = AuthService()

    def post(self, request):
        serializer = OTPVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = self.auth_service.verify_otp(
            recipient=serializer.validated_data["recipient"],
            otp_code=serializer.validated_data["otp_code"],
            channel=serializer.validated_data["channel"],
        )

        return Response(
            {
                "success": True,
                "data": {
                    "user": UserSerializer(result["user"]).data,
                    "tokens": result["tokens"],
                },
            }
        )


class UserViewSet(APIView):
    permission_classes = [IsAuthenticated]

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.auth_service = AuthService()

    def get(self, request):
        result = self.auth_service.get_user_profile(request.user)
        return Response(
            {
                "success": True,
                "data": UserSerializer(result["user"]).data,
            }
        )

    def patch(self, request):
        serializer = UserSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        result = self.auth_service.update_profile(request.user, **serializer.validated_data)
        return Response(
            {
                "success": True,
                "data": UserSerializer(result["user"]).data,
            }
        )


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.auth_service = AuthService()

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = self.auth_service.change_password(
            user=request.user,
            old_password=serializer.validated_data["old_password"],
            new_password=serializer.validated_data["new_password"],
        )

        return Response(
            {
                "success": True,
                "data": result,
            }
        )


class RefreshTokenView(APIView):
    permission_classes = [AllowAny]

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.auth_service = AuthService()

    def post(self, request):
        serializer = RefreshTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = self.auth_service.refresh_token(
            refresh_token_str=serializer.validated_data["refresh_token"],
        )

        return Response(
            {
                "success": True,
                "data": result,
            }
        )
