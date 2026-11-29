from django.db import models
from django.utils.text import slugify


class Domain(models.Model):
    name = models.CharField("nom", max_length=120, unique=True)
    order = models.PositiveSmallIntegerField("ordre", default=0)

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "domaine"
        verbose_name_plural = "domaines"

    def __str__(self):
        return self.name


class Level(models.Model):
    name = models.CharField("nom", max_length=120, unique=True)
    order = models.PositiveSmallIntegerField("ordre", default=0)

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "niveau / diplôme"
        verbose_name_plural = "niveaux / diplômes"

    def __str__(self):
        return self.name


class Formation(models.Model):
    slug = models.SlugField(
        "identifiant (URL)", max_length=160, unique=True, blank=True,
        help_text="Apparaît dans l'adresse /formations/<identifiant>. Laissez vide pour le générer à partir du nom.",
    )
    name = models.CharField("nom", max_length=200)
    domain = models.ForeignKey(Domain, on_delete=models.PROTECT, related_name="formations", verbose_name="domaine")
    level = models.ForeignKey(Level, on_delete=models.PROTECT, related_name="formations", verbose_name="niveau / diplôme")
    duration = models.CharField("durée", max_length=160)
    photo = models.ImageField(
        "photo", upload_to="formations/", blank=True,
        help_text="Optionnelle. Remplace le visuel par défaut du site. Format conseillé : 800 × 500 px.",
    )
    order = models.PositiveIntegerField("ordre", default=0)
    is_published = models.BooleanField("publiée", default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["domain__order", "order", "name"]
        verbose_name = "formation"
        verbose_name_plural = "formations"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(f"{self.name}-{self.level.name.split(' ')[0]}")[:150] or "formation"
            slug, n = base, 2
            while Formation.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug, n = f"{base}-{n}", n + 1
            self.slug = slug
        super().save(*args, **kwargs)
