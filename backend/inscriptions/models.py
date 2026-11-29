import secrets

from django.db import models

from core.models import Annexe, Rentree
from formations.models import Formation

_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # sans O/0/I/1 pour éviter les confusions


def new_reference() -> str:
    from django.utils import timezone

    return f"PRE-{timezone.now():%Y}-" + "".join(secrets.choice(_ALPHABET) for _ in range(6))


class Preinscription(models.Model):
    class Status(models.TextChoices):
        NEW = "nouveau", "Nouveau"
        CONTACTED = "contacte", "Contacté"
        CONFIRMED = "confirme", "Inscription confirmée"
        REFUSED = "refuse", "Refusé"
        CANCELLED = "annule", "Annulé"

    reference = models.CharField("référence", max_length=20, unique=True, editable=False)
    status = models.CharField("statut", max_length=12, choices=Status.choices, default=Status.NEW, db_index=True)

    nom = models.CharField("nom", max_length=120)
    prenoms = models.CharField("prénoms", max_length=160)
    naissance = models.DateField("date de naissance")
    lieu = models.CharField("lieu de naissance", max_length=120, blank=True)
    email = models.EmailField("e-mail")
    telephone = models.CharField("téléphone", max_length=30)
    nationalite = models.CharField("nationalité", max_length=80)
    adresse = models.CharField("adresse", max_length=255, blank=True)

    centre = models.ForeignKey(
        Annexe, null=True, blank=True, on_delete=models.SET_NULL, related_name="+",
        verbose_name="annexe", help_text="Vide = centre principal.",
    )
    centre_label = models.CharField("centre", max_length=160)
    rentree = models.ForeignKey(Rentree, null=True, on_delete=models.SET_NULL, related_name="+", verbose_name="rentrée")
    rentree_label = models.CharField("rentrée", max_length=40)
    formation = models.ForeignKey(Formation, null=True, on_delete=models.SET_NULL, related_name="+", verbose_name="formation")
    formation_name = models.CharField("formation", max_length=200)
    formation_level = models.CharField("niveau", max_length=120, blank=True)

    notes = models.TextField("notes internes", blank=True)
    ip_address = models.GenericIPAddressField("adresse IP", null=True, blank=True)
    created_at = models.DateTimeField("reçue le", auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField("mise à jour le", auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "préinscription"
        verbose_name_plural = "préinscriptions"

    def __str__(self):
        return f"{self.reference} — {self.nom} {self.prenoms}"

    @property
    def full_name(self) -> str:
        return f"{self.nom} {self.prenoms}".strip()

    def save(self, *args, **kwargs):
        if not self.reference:
            for _ in range(10):
                ref = new_reference()
                if not Preinscription.objects.filter(reference=ref).exists():
                    self.reference = ref
                    break
            else:  # quasi impossible
                raise RuntimeError("Impossible de générer une référence unique.")
        super().save(*args, **kwargs)
