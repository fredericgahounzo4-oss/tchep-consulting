from rest_framework import serializers

from actualites.models import Event, EventTag
from contact.models import ContactMessage
from core.images import optimize_image
from core.models import Rentree
from core.utils import absolute_file_url, full_date_fr
from inscriptions.models import Preinscription
from core import utils as core_utils

MAX_UPLOAD = 15 * 1024 * 1024  # 15 Mo avant optimisation


class PreinscriptionPanelSerializer(serializers.ModelSerializer):
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Preinscription
        fields = [
            "id", "reference", "status", "status_label", "nom", "prenoms", "naissance", "lieu", "email", "telephone",
            "nationalite", "adresse", "centre_label", "rentree_label", "formation_name", "formation_level",
            "notes", "created_at",
        ]
        read_only_fields = [f for f in fields if f not in ("status", "notes")]


class ContactPanelSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "nom", "email", "telephone", "sujet", "message", "is_handled", "notes", "created_at"]
        read_only_fields = [f for f in fields if f not in ("is_handled", "notes")]


class EventTagPanelSerializer(serializers.ModelSerializer):
    events_count = serializers.SerializerMethodField()

    class Meta:
        model = EventTag
        fields = ["id", "name", "events_count"]

    def get_events_count(self, obj):
        return obj.events.count()

    def validate_name(self, value):
        value = value.strip()
        if EventTag.objects.filter(name__iexact=value).exclude(pk=self.instance.pk if self.instance else None).exists():
            raise serializers.ValidationError("Cette rubrique existe déjà.")
        return value


class EventPanelSerializer(serializers.ModelSerializer):
    title = serializers.CharField(max_length=200)
    text = serializers.CharField(max_length=5000)
    tag_name = serializers.CharField(source="tag.name", read_only=True)
    image = serializers.ImageField(write_only=True, required=False, allow_null=True)
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)
    featured = serializers.BooleanField(write_only=True, required=False, default=False)
    img = serializers.SerializerMethodField()
    date_label = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "id", "slug", "title", "text", "tag", "tag_name", "date", "date_label", "is_published", "order",
            "img", "image", "remove_image", "featured", "created_at",
        ]
        read_only_fields = ["slug", "created_at"]
        extra_kwargs = {"order": {"required": False}, "date": {"required": False, "allow_null": True}}

    def get_img(self, obj):
        return absolute_file_url(self.context.get("request"), obj.image) or obj.static_image or None

    def get_date_label(self, obj):
        return full_date_fr(obj.date) if obj.date else None

    def validate_image(self, upload):
        if upload is None:
            return None
        if upload.size > MAX_UPLOAD:
            raise serializers.ValidationError("Photo trop lourde (15 Mo maximum).")
        try:
            return optimize_image(upload, name_hint=self.initial_data.get("title", "") or "actualite")
        except Exception:
            raise serializers.ValidationError("Image illisible. Utilisez une photo JPG, PNG ou WebP.")

    # --- écriture -------------------------------------------------------------------------------
    def create(self, validated):
        validated.pop("remove_image", None)
        featured = validated.pop("featured", False)
        validated.setdefault("order", 0)  # une nouvelle actualité passe devant les anciennes
        event = Event.objects.create(**validated)
        if featured:
            feature_event(event)
        return event

    def update(self, instance, validated):
        remove = validated.pop("remove_image", False)
        featured = validated.pop("featured", False)
        new_image = validated.get("image")
        if (remove or new_image) and instance.image:
            _delete_file(instance.image)
        if remove and not new_image:
            validated["image"] = ""
            instance.static_image = ""
        event = super().update(instance, validated)
        if featured:
            feature_event(event)
        return event


def feature_event(event: Event) -> None:
    """Place l'actualité « À la une » : elle devient la première de la liste."""
    from django.db.models import F

    Event.objects.exclude(pk=event.pk).update(order=F("order") + 10)
    Event.objects.filter(pk=event.pk).update(order=0)
    event.order = 0


def _delete_file(fieldfile) -> None:
    try:
        fieldfile.delete(save=False)
    except Exception:  # un fichier introuvable ou un stockage injoignable ne doit pas bloquer l'enregistrement
        pass


class RentreePanelSerializer(serializers.ModelSerializer):
    label_full = serializers.CharField(read_only=True)
    is_past = serializers.SerializerMethodField()
    preinscriptions_count = serializers.SerializerMethodField()

    class Meta:
        model = Rentree
        fields = ["id", "date", "label_full", "is_active", "is_past", "preinscriptions_count"]

    def get_is_past(self, obj):
        return obj.date < core_utils.today()

    def get_preinscriptions_count(self, obj):
        return self.context.get("counts", {}).get(obj.pk, 0)
