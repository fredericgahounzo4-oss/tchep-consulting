from django.urls import include, path
from rest_framework.routers import SimpleRouter

from . import views

router = SimpleRouter()
router.register("preinscriptions", views.PreinscriptionViewSet, basename="panel-preinscription")
router.register("messages", views.ContactMessageViewSet, basename="panel-message")
router.register("events", views.EventViewSet, basename="panel-event")
router.register("event-tags", views.EventTagViewSet, basename="panel-event-tag")
router.register("rentrees", views.RentreeViewSet, basename="panel-rentree")

urlpatterns = [
    path("login/", views.login),
    path("me/", views.me),
    path("dashboard/", views.dashboard),
    path("", include(router.urls)),
]
