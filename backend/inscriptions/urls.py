from django.urls import path

from .views import PreinscriptionCreateView

urlpatterns = [path("preinscriptions/", PreinscriptionCreateView.as_view(), name="preinscription-create")]
