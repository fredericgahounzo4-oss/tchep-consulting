from django.contrib import admin
from django.utils import timezone

from core.exports import csv_response

from .models import ContactMessage


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ["nom", "sujet", "email", "telephone", "is_handled", "created_at"]
    list_filter = ["is_handled", "created_at"]
    list_editable = ["is_handled"]
    search_fields = ["nom", "sujet", "message", "email", "telephone"]
    date_hierarchy = "created_at"
    actions = ["mark_handled", "export_csv"]
    readonly_fields = ["nom", "email", "telephone", "sujet", "message", "ip_address", "created_at"]
    fields = ["is_handled", "notes", "nom", "email", "telephone", "sujet", "message", "created_at", "ip_address"]

    def has_add_permission(self, request):
        return False

    @admin.action(description="Marquer comme traité")
    def mark_handled(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_handled=True)} message(s) marqué(s) comme traité(s).")

    @admin.action(description="Exporter la sélection en CSV (Excel)")
    def export_csv(self, request, queryset):
        rows = (
            [m.nom, m.email, m.telephone, m.sujet, m.message, "oui" if m.is_handled else "non",
             timezone.localtime(m.created_at).strftime("%d/%m/%Y %H:%M")]
            for m in queryset
        )
        return csv_response("messages-contact.csv", ["Nom", "E-mail", "Téléphone", "Sujet", "Message", "Traité", "Reçu le"], rows)
