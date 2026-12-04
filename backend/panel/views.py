from datetime import timedelta

from django.conf import settings
from django.contrib.auth import authenticate
from django.db.models import Count, ProtectedError, Q
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action, api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import SimpleRateThrottle

from actualites.models import Event, EventTag
from contact.models import ContactMessage
from core import utils as core_utils
from core.exports import csv_response
from core.models import Rentree
from core.utils import client_ip
from inscriptions.models import Preinscription

from .auth import StaffTokenAuthentication, make_token
from .serializers import (
    ContactPanelSerializer, EventPanelSerializer, EventTagPanelSerializer,
    PreinscriptionPanelSerializer, RentreePanelSerializer, feature_event, _delete_file,
)


class PanelPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100


class PanelMixin:
    authentication_classes = [StaffTokenAuthentication]
    permission_classes = [IsAdminUser]  # compte « équipe » (is_staff) obligatoire


class LoginThrottle(SimpleRateThrottle):
    """10 tentatives de connexion par minute et par adresse IP (freine les essais de mots de passe)."""

    scope = "panel_login"

    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": client_ip(request) or self.get_ident(request)}


# ---------------------------------------------------------------- connexion
@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def login(request):
    username = str(request.data.get("username", "")).strip()
    password = str(request.data.get("password", ""))
    user = authenticate(request, username=username, password=password) if username and password else None
    if user is None or not user.is_active or not user.is_staff:
        return Response({"detail": "Identifiant ou mot de passe incorrect."}, status=status.HTTP_400_BAD_REQUEST)
    return Response({"token": make_token(user), "expires_in": settings.PANEL_TOKEN_MAX_AGE, "user": _user(user)})


def _user(user):
    return {"username": user.username, "name": user.get_full_name() or user.username, "is_superuser": user.is_superuser}


@api_view(["GET"])
@authentication_classes([StaffTokenAuthentication])
@permission_classes([IsAdminUser])
def me(request):
    return Response(_user(request.user))


# ---------------------------------------------------------------- tableau de bord
@api_view(["GET"])
@authentication_classes([StaffTokenAuthentication])
@permission_classes([IsAdminUser])
def dashboard(request):
    today = core_utils.today()
    upcoming = Rentree.objects.upcoming()
    nxt = upcoming.first()
    pre = Preinscription.objects.all()
    msg = ContactMessage.objects.all()
    week = timezone.now() - timedelta(days=7)
    ctx = {"request": request}
    return Response({
        "counts": {
            "new_preinscriptions": pre.filter(status=Preinscription.Status.NEW).count(),
            "preinscriptions_week": pre.filter(created_at__gte=week).count(),
            "total_preinscriptions": pre.count(),
            "unhandled_messages": msg.filter(is_handled=False).count(),
            "total_messages": msg.count(),
            "published_events": Event.objects.filter(is_published=True).count(),
            "draft_events": Event.objects.filter(is_published=False).count(),
            "upcoming_rentrees": upcoming.count(),
        },
        "next_rentree": {"id": nxt.pk, "label": nxt.label_full, "date": nxt.date, "days_left": (nxt.date - today).days} if nxt else None,
        "latest_preinscriptions": PreinscriptionPanelSerializer(pre[:5], many=True, context=ctx).data,
        "latest_messages": ContactPanelSerializer(msg[:5], many=True, context=ctx).data,
    })


# ---------------------------------------------------------------- préinscriptions
class PreinscriptionViewSet(PanelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin,
                            mixins.UpdateModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    serializer_class = PreinscriptionPanelSerializer
    pagination_class = PanelPagination
    http_method_names = ["get", "patch", "delete", "head", "options"]

    def _search(self, qs):
        q = self.request.query_params.get("q", "").strip()
        if q:
            qs = qs.filter(
                Q(reference__icontains=q) | Q(nom__icontains=q) | Q(prenoms__icontains=q) | Q(email__icontains=q)
                | Q(telephone__icontains=q) | Q(formation_name__icontains=q)
            )
        return qs

    def get_queryset(self):
        qs = self._search(Preinscription.objects.all())
        if self.action in ("list", "export"):
            s = self.request.query_params.get("status")
            if s in Preinscription.Status.values:
                qs = qs.filter(status=s)
            if r := self.request.query_params.get("rentree"):
                qs = qs.filter(rentree_id=r) if r.isdigit() else qs
        return qs

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        counts = dict(self._search(Preinscription.objects.all()).values_list("status").annotate(n=Count("id")))
        response.data["status_counts"] = {s: counts.get(s, 0) for s in Preinscription.Status.values}
        return response

    @action(detail=False, methods=["get"])
    def export(self, request):
        headers = ["Référence", "Statut", "Nom", "Prénoms", "Naissance", "Lieu", "E-mail", "Téléphone", "Nationalité",
                   "Adresse", "Centre", "Rentrée", "Formation", "Niveau", "Notes", "Reçue le"]
        rows = (
            [p.reference, p.get_status_display(), p.nom, p.prenoms, p.naissance.isoformat(), p.lieu, p.email, p.telephone,
             p.nationalite, p.adresse, p.centre_label, p.rentree_label, p.formation_name, p.formation_level, p.notes,
             timezone.localtime(p.created_at).strftime("%d/%m/%Y %H:%M")]
            for p in self.get_queryset()
        )
        return csv_response("preinscriptions.csv", headers, rows)


# ---------------------------------------------------------------- messages
class ContactMessageViewSet(PanelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin,
                            mixins.UpdateModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    serializer_class = ContactPanelSerializer
    pagination_class = PanelPagination
    http_method_names = ["get", "patch", "delete", "head", "options"]

    def _search(self, qs):
        q = self.request.query_params.get("q", "").strip()
        if q:
            qs = qs.filter(Q(nom__icontains=q) | Q(sujet__icontains=q) | Q(message__icontains=q)
                           | Q(email__icontains=q) | Q(telephone__icontains=q))
        return qs

    def get_queryset(self):
        qs = self._search(ContactMessage.objects.all())
        if self.action == "list":
            h = self.request.query_params.get("handled")
            if h in ("0", "1"):
                qs = qs.filter(is_handled=(h == "1"))
        return qs

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        base = self._search(ContactMessage.objects.all())
        response.data["handled_counts"] = {"0": base.filter(is_handled=False).count(), "1": base.filter(is_handled=True).count()}
        return response


# ---------------------------------------------------------------- actualités
class EventViewSet(PanelMixin, viewsets.ModelViewSet):
    serializer_class = EventPanelSerializer
    pagination_class = None
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        return Event.objects.select_related("tag")

    def perform_destroy(self, instance):
        if instance.image:
            _delete_file(instance.image)
        instance.delete()

    @action(detail=True, methods=["post"])
    def feature(self, request, pk=None):
        """Met l'actualité « À la une » (première de la liste)."""
        event = self.get_object()
        feature_event(event)
        return Response(self.get_serializer(event).data)


class EventTagViewSet(PanelMixin, mixins.ListModelMixin, mixins.CreateModelMixin, mixins.DestroyModelMixin,
                      viewsets.GenericViewSet):
    serializer_class = EventTagPanelSerializer
    pagination_class = None
    queryset = EventTag.objects.all()

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response({"detail": "Cette rubrique contient des actualités : déplacez-les d'abord."},
                            status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------- dates de rentrée
class RentreeViewSet(PanelMixin, viewsets.ModelViewSet):
    serializer_class = RentreePanelSerializer
    pagination_class = None
    queryset = Rentree.objects.all()
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["counts"] = dict(Preinscription.objects.exclude(rentree=None).values_list("rentree").annotate(n=Count("id")))
        return ctx
