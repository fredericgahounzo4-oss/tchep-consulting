from django.db import models


class ContactMessage(models.Model):
    nom = models.CharField("nom", max_length=120)
    email = models.EmailField("e-mail", blank=True)
    telephone = models.CharField("téléphone", max_length=30, blank=True)
    sujet = models.CharField("sujet", max_length=200)
    message = models.TextField("message", max_length=5000)
    is_handled = models.BooleanField("traité", default=False, db_index=True)
    notes = models.TextField("notes internes", blank=True)
    ip_address = models.GenericIPAddressField("adresse IP", null=True, blank=True)
    created_at = models.DateTimeField("reçu le", auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "message de contact"
        verbose_name_plural = "messages de contact"

    def __str__(self):
        return f"{self.nom} — {self.sujet}"
