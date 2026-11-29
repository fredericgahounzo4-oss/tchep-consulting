from django.db import transaction
from rest_framework import status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from core.utils import client_ip

from .notifications import notify_new_preinscription
from .serializers import PreinscriptionSerializer


class PreinscriptionCreateView(APIView):
    """POST /api/preinscriptions/ — enregistre une préinscription."""

    authentication_classes: list = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "forms"

    def post(self, request):
        serializer = PreinscriptionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if data.get("website"):  # champ piège rempli : robot. On répond comme si tout allait bien.
            return Response({"reference": "PRE-0000-000000"}, status=status.HTTP_201_CREATED)

        serializer.validated_data["_ip"] = client_ip(request)
        with transaction.atomic():
            p = serializer.save()
            transaction.on_commit(lambda: notify_new_preinscription(p))
        return Response(
            {
                "reference": p.reference,
                "formation": p.formation_name,
                "centre": p.centre_label,
                "rentree": p.rentree_label,
            },
            status=status.HTTP_201_CREATED,
        )
