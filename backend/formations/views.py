from django.db.models import Q
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Domain, Formation, Level
from .serializers import FormationSerializer


class FormationViewSet(viewsets.ReadOnlyModelViewSet):
    """Catalogue : ?q=…&domain=…&level=…&ordering=name|-name"""

    serializer_class = FormationSerializer
    lookup_field = "slug"

    def get_queryset(self):
        qs = Formation.objects.filter(is_published=True).select_related("domain", "level")
        p = self.request.query_params
        if q := p.get("q", "").strip():
            qs = qs.filter(Q(name__icontains=q) | Q(domain__name__icontains=q) | Q(level__name__icontains=q))
        if domain := p.get("domain"):
            qs = qs.filter(domain__name=domain)
        if level := p.get("level"):
            qs = qs.filter(level__name=level)
        if p.get("ordering") in {"name", "-name"}:
            qs = qs.order_by(p["ordering"])
        return qs


@api_view(["GET"])
def domains(request):
    return Response(list(Domain.objects.values_list("name", flat=True)))


@api_view(["GET"])
def levels(request):
    return Response(list(Level.objects.values_list("name", flat=True)))
