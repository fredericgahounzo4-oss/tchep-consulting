from django.contrib import admin, messages
from django.utils import timezone

from core.exports import csv_response

from .models import Preinscription


@admin.register(Preinscription)
class PreinscriptionAdmin(admin.ModelAdmin):
    list_display = ["reference", "full_name", "formation_name", "rentree_label", "centre_label", "telephone", "status", "created_at"]
    list_filter = ["status", "rentree", "formation__domain", "created_at"]
    list_editable = ["status"]
    search_fields = ["reference", "nom", "prenoms", "email", "telephone", "formation_name"]
    date_hierarchy = "created_at"
    list_per_page = 50
    actions = ["mark_contacted", "mark_confirmed", "export_csv"]
    readonly_fields = [
        "reference", "nom", "prenoms", "naissance", "lieu", "email", "telephone", "nationalite", "adresse",
        "centre", "centre_label", "rentree", "rentree_label", "formation", "formation_name", "formation_level",
        "ip_address", "created_at", "updated_at",
    ]
    fieldsets = [
        ("Suivi", {"fields": ["reference", "status", "notes", "created_at", "updated_at"]}),
        ("Candidat", {"fields": ["nom", "prenoms", "naissance", "lieu", "email", "telephone", "nationalite", "adresse"]}),
        ("Choix", {"fields": ["centre_label", "rentree_label", "formation_name", "formation_level"]}),
        ("Technique", {"classes": ["collapse"], "fields": ["centre", "rentree", "formation", "ip_address"]}),
    ]

    def has_add_permission(self, request):
        return False  # les dossiers arrivent par le site

    @admin.action(description="Marquer comme « Contacté »")
    def mark_contacted(self, request, queryset):
        n = queryset.filter(status=Preinscription.Status.NEW).update(status=Preinscription.Status.CONTACTED, updated_at=timezone.now())
        self.message_user(request, f"{n} préinscription(s) marquée(s) comme contactée(s).", messages.SUCCESS)

    @admin.action(description="Marquer comme « Inscription confirmée »")
    def mark_confirmed(self, request, queryset):
        n = queryset.update(status=Preinscription.Status.CONFIRMED, updated_at=timezone.now())
        self.message_user(request, f"{n} préinscription(s) confirmée(s).", messages.SUCCESS)

    @admin.action(description="Exporter la sélection en CSV (Excel)")
    def export_csv(self, request, queryset):
        headers = ["Référence", "Statut", "Nom", "Prénoms", "Naissance", "Lieu", "E-mail", "Téléphone", "Nationalité",
                   "Adresse", "Centre", "Rentrée", "Formation", "Niveau", "Reçue le"]
        rows = (
            [p.reference, p.get_status_display(), p.nom, p.prenoms, p.naissance.isoformat(), p.lieu, p.email, p.telephone,
             p.nationalite, p.adresse, p.centre_label, p.rentree_label, p.formation_name, p.formation_level,
             timezone.localtime(p.created_at).strftime("%d/%m/%Y %H:%M")]
            for p in queryset
        )
        return csv_response("preinscriptions.csv", headers, rows)
