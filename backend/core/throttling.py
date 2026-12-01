from rest_framework.throttling import ScopedRateThrottle

from .utils import client_ip


class FormThrottle(ScopedRateThrottle):
    """Limite d'envoi par visiteur, sur une adresse IP valide (jamais la liste brute de X-Forwarded-For)."""

    def get_ident(self, request):
        return client_ip(request) or super().get_ident(request)
