from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Event, EventTag
from .serializers import EventSerializer


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    """Événements publiés. Filtre : ?tag=<rubrique>"""

    serializer_class = EventSerializer
    lookup_field = "slug"

    def get_queryset(self):
        qs = Event.objects.filter(is_published=True).select_related("tag")
        if tag := self.request.query_params.get("tag"):
            qs = qs.filter(tag__name=tag)
        return qs


@api_view(["GET"])
def tags(request):
    return Response(list(EventTag.objects.values_list("name", flat=True)))
