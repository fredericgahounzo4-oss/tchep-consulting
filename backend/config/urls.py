from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve
from rest_framework.routers import SimpleRouter

from actualites import views as actualites
from core import views as core
from formations import views as formations

router = SimpleRouter()
router.register("formations", formations.FormationViewSet, basename="formation")
router.register("events", actualites.EventViewSet, basename="event")

api = [
    path("health/", core.health),
    path("site/", core.site),
    path("school/", core.school),
    path("annexes/", core.annexes),
    path("rentrees/", core.rentrees),
    path("domains/", formations.domains),
    path("levels/", formations.levels),
    path("event-tags/", actualites.tags),
    path("", include(router.urls)),
    path("", include("inscriptions.urls")),
    path("", include("contact.urls")),
    path("panel/", include("panel.urls")),
]

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(api)),
]

if settings.DEBUG or settings.SERVE_MEDIA:
    urlpatterns += [re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT})]

# Doit rester en dernier : le frontend (React Router) répond à toutes les autres adresses.
urlpatterns += [re_path(r"^(?!api/|admin/|media/|static/)(?P<path>.*)$", core.spa_index)]

admin.site.site_header = "TCHEP Consulting Services — Administration"
admin.site.site_title = "TCHEP Administration"
admin.site.index_title = "Gestion du site"
