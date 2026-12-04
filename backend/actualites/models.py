from django.db import models
from django.db.models import F
from django.utils.text import slugify


class EventTag(models.Model):
    name = models.CharField("rubrique", max_length=80, unique=True)
    order = models.PositiveSmallIntegerField("ordre", default=0)

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "rubrique d'événement"
        verbose_name_plural = "rubriques d'événements"

    def __str__(self):
        return self.name


class Event(models.Model):
    slug = models.SlugField("identifiant", max_length=120, unique=True, blank=True)
    title = models.CharField("titre", max_length=200)
    text = models.TextField("texte")
    tag = models.ForeignKey(EventTag, on_delete=models.PROTECT, related_name="events", verbose_name="rubrique")
    image = models.ImageField("photo", upload_to="evenements/", blank=True)
    static_image = models.CharField(
        "photo du site (chemin)", max_length=200, blank=True,
        help_text="Chemin d'une image déjà présente dans le site, ex. /assets/studio-tv.jpg. Ignoré si une photo est téléversée.",
    )
    position = models.CharField(
        "cadrage de la photo", max_length=40, blank=True,
        help_text="Position CSS de la photo dans la carte, ex. « center 40% ».",
    )
    date = models.DateField("date", null=True, blank=True)
    order = models.PositiveIntegerField(
        "ordre", default=100, help_text="Plus petit = affiché en premier. Le premier événement est « À la une »."
    )
    is_published = models.BooleanField("publié", default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", F("date").desc(nulls_last=True), "-id"]
        verbose_name = "événement"
        verbose_name_plural = "événements"

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)[:110] or "evenement"
            slug, n = base, 2
            while Event.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug, n = f"{base}-{n}", n + 1
            self.slug = slug
        super().save(*args, **kwargs)
