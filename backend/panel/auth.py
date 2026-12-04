"""Connexion à l'espace d'administration : jeton signé, à durée limitée, réservé aux comptes « équipe » (is_staff)."""
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework import exceptions
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from django.core import signing

SALT = "tchep.panel.v1"


def _fingerprint(user) -> str:
    # change quand le mot de passe change : un nouveau mot de passe invalide les anciens jetons
    return user.password[-16:]


def make_token(user) -> str:
    return signing.dumps({"u": user.pk, "p": _fingerprint(user)}, salt=SALT)


class StaffTokenAuthentication(BaseAuthentication):
    keyword = b"bearer"

    def authenticate(self, request):
        parts = get_authorization_header(request).split()
        if not parts or parts[0].lower() != self.keyword:
            return None
        if len(parts) != 2:
            raise exceptions.AuthenticationFailed("Jeton invalide.")
        try:
            data = signing.loads(parts[1].decode(), salt=SALT, max_age=settings.PANEL_TOKEN_MAX_AGE)
        except (signing.BadSignature, UnicodeDecodeError):
            raise exceptions.AuthenticationFailed("Session expirée. Reconnectez-vous.")
        user = get_user_model().objects.filter(pk=data.get("u"), is_active=True, is_staff=True).first()
        if user is None or data.get("p") != _fingerprint(user):
            raise exceptions.AuthenticationFailed("Session expirée. Reconnectez-vous.")
        return user, None

    def authenticate_header(self, request):
        return "Bearer"
