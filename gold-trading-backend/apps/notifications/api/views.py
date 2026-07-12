from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.pagination import StandardResultsPagination

from apps.notifications.api.serializers import (
    NotificationPreferenceSerializer,
    NotificationSerializer,
)
from apps.notifications.services.notification_service import NotificationService


class NotificationViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination
    serializer_class = NotificationSerializer

    def get_service(self):
        return NotificationService()

    def list(self, request):
        service = self.get_service()
        is_read_param = request.query_params.get("is_read")
        is_read = None
        if is_read_param is not None:
            is_read = is_read_param.lower() in ("true", "1")
        queryset = service.get_notifications(request.user, is_read=is_read)
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = NotificationSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = NotificationSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    def retrieve(self, request, pk=None):
        service = self.get_service()
        try:
            notification = service.get_notification(request.user, pk)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = NotificationSerializer(notification)
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="mark-read")
    def mark_read(self, request, pk=None):
        service = self.get_service()
        try:
            notification = service.mark_read(request.user, pk)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = NotificationSerializer(notification)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["post"], url_path="mark-all-read")
    def mark_all_read(self, request):
        service = self.get_service()
        count = service.mark_all_read(request.user)
        return Response(
            {"success": True, "data": {"marked_count": count}},
        )

    @action(detail=False, methods=["get"], url_path="unread-count")
    def unread_count(self, request):
        service = self.get_service()
        count = service.get_unread_count(request.user)
        return Response(
            {"success": True, "data": {"unread_count": count}},
        )


class NotificationPreferenceViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = NotificationPreferenceSerializer

    def get_service(self):
        return NotificationService()

    def list(self, request):
        service = self.get_service()
        preference = service.get_preferences(request.user)
        serializer = NotificationPreferenceSerializer(preference)
        return Response({"success": True, "data": serializer.data})

    def update(self, request):
        service = self.get_service()
        serializer = NotificationPreferenceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        preference = service.update_preferences(request.user, **serializer.validated_data)
        response_serializer = NotificationPreferenceSerializer(preference)
        return Response({"success": True, "data": response_serializer.data})

    def partial_update(self, request):
        service = self.get_service()
        serializer = NotificationPreferenceSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        preference = service.update_preferences(request.user, **serializer.validated_data)
        response_serializer = NotificationPreferenceSerializer(preference)
        return Response({"success": True, "data": response_serializer.data})
