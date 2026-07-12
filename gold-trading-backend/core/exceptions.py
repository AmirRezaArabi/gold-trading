from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


class ApplicationError(Exception):
    def __init__(self, message, code=None, status_code=status.HTTP_400_BAD_REQUEST):
        self.message = message
        self.code = code or "error"
        self.status_code = status_code
        super().__init__(self.message)


class NotFoundError(ApplicationError):
    def __init__(self, message="Resource not found"):
        super().__init__(message, code="not_found", status_code=status.HTTP_404_NOT_FOUND)


class PermissionDeniedError(ApplicationError):
    def __init__(self, message="Permission denied"):
        super().__init__(message, code="permission_denied", status_code=status.HTTP_403_FORBIDDEN)


class ValidationError(ApplicationError):
    def __init__(self, message="Validation failed", errors=None):
        super().__init__(message, code="validation_error", status_code=status.HTTP_400_BAD_REQUEST)
        self.errors = errors or {}


class ConflictError(ApplicationError):
    def __init__(self, message="Resource already exists"):
        super().__init__(message, code="conflict", status_code=status.HTTP_409_CONFLICT)


class GoldPriceError(ApplicationError):
    def __init__(self, message="Gold price unavailable"):
        super().__init__(message, code="gold_price_error", status_code=status.HTTP_503_SERVICE_UNAVAILABLE)


class InsufficientFundsError(ApplicationError):
    def __init__(self, message="Insufficient funds"):
        super().__init__(message, code="insufficient_funds", status_code=status.HTTP_400_BAD_REQUEST)


class InsufficientGoldError(ApplicationError):
    def __init__(self, message="Insufficient gold inventory"):
        super().__init__(message, code="insufficient_gold", status_code=status.HTTP_400_BAD_REQUEST)


def custom_exception_handler(exc, context):
    if isinstance(exc, ApplicationError):
        response_data = {
            "success": False,
            "error": {
                "code": exc.code,
                "message": exc.message,
            },
        }
        if hasattr(exc, "errors") and exc.errors:
            response_data["error"]["details"] = exc.errors
        return Response(response_data, status=exc.status_code)

    response = exception_handler(exc, context)
    if response is not None:
        error_data = {
            "success": False,
            "error": {
                "code": "api_error",
                "message": "An error occurred",
                "details": response.data,
            },
        }
        response.data = error_data
    return response
