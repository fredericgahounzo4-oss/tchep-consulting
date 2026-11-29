from django.db import transaction
from rest_framework import status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from core.utils import client_ip
from inscriptions.notifications import notify_new_contact

from .models import ContactMessage
from .serializers import ContactSerializer


class ContactCreateView(APIView):
    """POST /api/contact/ — enregistre un message du formulaire de contact."""

    authentication_classes: list = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "forms"

    def post(self, request):
        serializer = ContactSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        d = serializer.validated_data
        if d.get("website"):  # robot
            return Response({"ok": True}, status=status.HTTP_201_CREATED)
        with transaction.atomic():
            m = ContactMessage.objects.create(
                nom=d["nom"].strip(), email=d["email"].strip(), telephone=d["telephone"],
                sujet=d["sujet"].strip(), message=d["message"].strip(), ip_address=client_ip(request),
            )
            transaction.on_commit(lambda: notify_new_contact(m))
        return Response({"ok": True, "id": m.pk}, status=status.HTTP_201_CREATED)
