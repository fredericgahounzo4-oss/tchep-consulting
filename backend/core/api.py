from rest_framework.exceptions import ValidationError
from rest_framework.views import exception_handler as drf_exception_handler


def _flatten(detail):
    if isinstance(detail, dict):
        return {str(k): _flatten_list(v) for k, v in detail.items()}
    return {"non_field_errors": _flatten_list(detail)}


def _flatten_list(value):
    if isinstance(value, (list, tuple)):
        out = []
        for item in value:
            out.extend(_flatten_list(item))
        return out
    if isinstance(value, dict):
        return [m for v in value.values() for m in _flatten_list(v)]
    return [str(value)]


def exception_handler(exc, context):
    """Réponses d'erreur uniformes : {"detail": "...", "errors": {champ: [messages]}}."""
    response = drf_exception_handler(exc, context)
    if response is None:
        return None
    if isinstance(exc, ValidationError):
        response.data = {
            "detail": "Certaines informations sont invalides.",
            "errors": _flatten(exc.detail),
        }
    return response
