from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.users.api.serializers import (
    AddressCreateSerializer,
    AddressSerializer,
    UserProfileSerializer,
)
from apps.users.services.user_service import UserService


class UserProfileViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = UserProfileSerializer

    def get_service(self):
        return UserService()

    @action(detail=False, methods=["get", "put", "patch"], url_path="me")
    def me(self, request):
        service = self.get_service()

        if request.method == "GET":
            profile = service.get_profile(request.user)
            if not profile:
                return Response(
                    {"success": False, "error": {"code": "not_found", "message": "Profile not found."}},
                    status=status.HTTP_404_NOT_FOUND,
                )
            serializer = self.get_serializer(profile)
            return Response({"success": True, "data": serializer.data})

        data = request.data.copy()
        if isinstance(data, dict):
            profile = service.update_profile(request.user, data)
            serializer = self.get_serializer(profile)
            return Response({"success": True, "data": serializer.data})

        return Response(
            {"success": False, "error": {"code": "invalid_data", "message": "Invalid data format."}},
            status=status.HTTP_400_BAD_REQUEST,
        )

    @action(detail=False, methods=["get"], url_path="loyalty")
    def loyalty(self, request):
        service = self.get_service()
        info = service.get_loyalty_info(request.user)
        return Response({"success": True, "data": info})

    @action(detail=False, methods=["post"], url_path="loyalty/add")
    def add_loyalty_points(self, request):
        service = self.get_service()
        points = request.data.get("points")
        if not points:
            return Response(
                {"success": False, "error": {"code": "validation_error", "message": "Points field is required."}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            points = int(points)
        except (TypeError, ValueError):
            return Response(
                {"success": False, "error": {"code": "validation_error", "message": "Points must be an integer."}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            profile = service.add_loyalty_points(request.user, points)
        except Exception as e:
            return Response(
                {"success": False, "error": {"code": "validation_error", "message": str(e)}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = self.get_serializer(profile)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["post"], url_path="loyalty/deduct")
    def deduct_loyalty_points(self, request):
        service = self.get_service()
        points = request.data.get("points")
        if not points:
            return Response(
                {"success": False, "error": {"code": "validation_error", "message": "Points field is required."}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            points = int(points)
        except (TypeError, ValueError):
            return Response(
                {"success": False, "error": {"code": "validation_error", "message": "Points must be an integer."}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            profile = service.deduct_loyalty_points(request.user, points)
        except Exception as e:
            return Response(
                {"success": False, "error": {"code": "validation_error", "message": str(e)}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = self.get_serializer(profile)
        return Response({"success": True, "data": serializer.data})


class AddressViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]

    def get_service(self):
        return UserService()

    def get_serializer_class(self):
        if self.action == "create":
            return AddressCreateSerializer
        if self.action in ("update", "partial_update"):
            return AddressCreateSerializer
        return AddressSerializer

    def list(self, request):
        service = self.get_service()
        addresses = service.get_addresses(request.user)
        serializer = AddressSerializer(addresses, many=True)
        return Response({"success": True, "data": serializer.data})

    def retrieve(self, request, pk=None):
        service = self.get_service()
        try:
            address = service.get_address(request.user, pk)
        except Exception:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Address not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = AddressSerializer(address)
        return Response({"success": True, "data": serializer.data})

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        service = self.get_service()
        address = service.create_address(request.user, serializer.validated_data)
        response_serializer = AddressSerializer(address)
        return Response(
            {"success": True, "data": response_serializer.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, pk=None):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        service = self.get_service()
        try:
            address = service.update_address(request.user, pk, serializer.validated_data)
        except Exception:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Address not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        response_serializer = AddressSerializer(address)
        return Response({"success": True, "data": response_serializer.data})

    def partial_update(self, request, pk=None):
        serializer = self.get_serializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        service = self.get_service()
        try:
            address = service.update_address(request.user, pk, serializer.validated_data)
        except Exception:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Address not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        response_serializer = AddressSerializer(address)
        return Response({"success": True, "data": response_serializer.data})

    def destroy(self, request, pk=None):
        service = self.get_service()
        try:
            service.delete_address(request.user, pk)
        except Exception:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Address not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"], url_path="set-default")
    def set_default(self, request, pk=None):
        service = self.get_service()
        try:
            address = service.set_default_address(request.user, pk)
        except Exception:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Address not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = AddressSerializer(address)
        return Response({"success": True, "data": serializer.data})
