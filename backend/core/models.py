from django.db import models

from . import utils
from .utils import day_month_fr, tel_from_phone


class SchoolInfo(models.Model):
    """Informations du centre (une seule fiche, modifiable depuis l'administration)."""

    name = models.CharField("nom", max_length=120, default="TCHEP Consulting Services")
    name_upper = models.CharField("nom en majuscules", max_length=120, default="TCHEP CONSULTING SERVICES")
    tagline = models.CharField("slogan", max_length=160, default="Centre de formation professionnelle")
    address = models.CharField("adresse", max_length=255)
    diplomas = models.CharField("diplômes préparés", max_length=200)
    required_level = models.CharField("niveau requis", max_length=120)
    main_phone = models.CharField("téléphone principal", max_length=30, help_text="Ex. : +228 70 23 22 22")
    main_tel = models.CharField(
        "lien téléphone", max_length=40, blank=True, help_text="Laissez vide : calculé automatiquement (tel:+22870232222)."
    )
    email = models.EmailField("e-mail")
    latitude = models.DecimalField("latitude", max_digits=9, decimal_places=6, default="6.258542")
    longitude = models.DecimalField("longitude", max_digits=9, decimal_places=6, default="1.166031")

    class Meta:
        verbose_name = "informations du centre"
        verbose_name_plural = "informations du centre"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        self.pk = 1  # fiche unique
        if not self.main_tel:
            self.main_tel = tel_from_phone(self.main_phone)
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):  # la fiche ne se supprime pas
        return 0, {}

    @classmethod
    def load(cls) -> "SchoolInfo | None":
        return cls.objects.first()


class PhoneLine(models.Model):
    school = models.ForeignKey(SchoolInfo, on_delete=models.CASCADE, related_name="phone_lines")
    line = models.PositiveSmallIntegerField("ligne", default=1, help_text="Numéro de la ligne (1, 2…)")
    number = models.CharField("numéro", max_length=30, help_text="Ex. : 70 23 22 22 (sans l'indicatif)")
    order = models.PositiveSmallIntegerField("ordre", default=0)

    class Meta:
        ordering = ["line", "order", "id"]
        verbose_name = "numéro de téléphone"
        verbose_name_plural = "numéros de téléphone"

    def __str__(self):
        return f"Ligne {self.line} : {self.number}"


class Annexe(models.Model):
    name = models.CharField("nom", max_length=80, unique=True)
    image = models.ImageField("photo", upload_to="annexes/", blank=True)
    static_image = models.CharField(
        "photo du site (chemin)", max_length=200, blank=True,
        help_text="Chemin d'une image déjà présente dans le site, ex. /assets/annexe-akato.jpg. Ignoré si une photo est téléversée.",
    )
    order = models.PositiveSmallIntegerField("ordre", default=0)
    is_active = models.BooleanField("affichée", default=True)

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "annexe"
        verbose_name_plural = "annexes"

    def __str__(self):
        return self.name


class RentreeQuerySet(models.QuerySet):
    def upcoming(self):
        """Rentrées affichées et ouvertes à la préinscription : actives et pas encore passées."""
        return self.filter(is_active=True, date__gte=utils.today())


class Rentree(models.Model):
    date = models.DateField("date de rentrée", unique=True)
    is_active = models.BooleanField("affichée", default=True)

    objects = RentreeQuerySet.as_manager()

    class Meta:
        ordering = ["date"]
        verbose_name = "rentrée"
        verbose_name_plural = "rentrées"

    def __str__(self):
        return self.label_full

    @property
    def label(self) -> str:
        return day_month_fr(self.date)

    @property
    def label_full(self) -> str:
        return f"{self.label} {self.date.year}"


class Document(models.Model):
    text = models.CharField("pièce à fournir", max_length=200)
    order = models.PositiveSmallIntegerField("ordre", default=0)
    is_active = models.BooleanField("affichée", default=True)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "pièce à fournir"
        verbose_name_plural = "pièces à fournir"

    def __str__(self):
        return self.text


class Advantage(models.Model):
    text = models.CharField("avantage", max_length=200)
    order = models.PositiveSmallIntegerField("ordre", default=0)
    is_active = models.BooleanField("affiché", default=True)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "avantage du centre"
        verbose_name_plural = "avantages du centre"

    def __str__(self):
        return self.text
