from django.conf import settings
from django.http import FileResponse, Http404, JsonResponse
from rest_framework.decorators import api_view
from rest_framework.response import Response

from actualites.models import Event, EventTag
from actualites.serializers import EventSerializer
from formations.models import Domain, Formation, Level
from formations.serializers import FormationSerializer

from .models import Advantage, Annexe, Document, Rentree, SchoolInfo
from .serializers import AnnexeSerializer, RentreeSerializer, SchoolSerializer


def _school(request):
    school = SchoolInfo.load()
    return SchoolSerializer(school, context={"request": request}).data if school else None


@api_view(["GET"])
def health(request):
    return Response({"status": "ok"})


@api_view(["GET"])
def school(request):
    return Response(_school(request))


@api_view(["GET"])
def annexes(request):
    qs = Annexe.objects.filter(is_active=True)
    return Response(AnnexeSerializer(qs, many=True, context={"request": request}).data)


@api_view(["GET"])
def rentrees(request):
    qs = Rentree.objects.upcoming()
    return Response(RentreeSerializer(qs, many=True).data)


@api_view(["GET"])
def site(request):
    """Tout le contenu du site en un seul appel (même forme que les fichiers src/data du frontend)."""
    ctx = {"request": request}
    data = {
        "school": _school(request),
        "annexes": AnnexeSerializer(Annexe.objects.filter(is_active=True), many=True, context=ctx).data,
        "rentrees": RentreeSerializer(Rentree.objects.upcoming(), many=True).data,
        "documents": list(Document.objects.filter(is_active=True).values_list("text", flat=True)),
        "advantages": list(Advantage.objects.filter(is_active=True).values_list("text", flat=True)),
        "domains": list(Domain.objects.values_list("name", flat=True)),
        "levels": list(Level.objects.values_list("name", flat=True)),
        "formations": FormationSerializer(
            Formation.objects.filter(is_published=True).select_related("domain", "level"), many=True, context=ctx
        ).data,
        "events": EventSerializer(
            Event.objects.filter(is_published=True).select_related("tag"), many=True, context=ctx
        ).data,
        "eventTags": list(EventTag.objects.values_list("name", flat=True)),
    }
    response = Response(data)
    response["Cache-Control"] = "public, max-age=60"
    return response


def spa_index(request, path=""):
    """Sert le frontend compilé (React Router gère ensuite les routes). Les fichiers absents -> 404."""
    last = path.rsplit("/", 1)[-1]
    index = settings.FRONTEND_DIST / "index.html"
    if "." in last:
        raise Http404
    if not index.is_file():
        return JsonResponse(
            {"detail": "Frontend non compilé. Lancez « npm run build » dans frontend/ ou utilisez l'API sous /api/."},
            status=404,
        )
    return FileResponse(open(index, "rb"), content_type="text/html; charset=utf-8")
