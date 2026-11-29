import re
from datetime import date

from rest_framework import serializers

from core.models import Annexe, Rentree
from formations.models import Formation

from .models import Preinscription

PHONE_RE = re.compile(r"^[0-9+().\s-]+$")


class PreinscriptionSerializer(serializers.Serializer):
    """Reprend les champs et les règles du formulaire du frontend."""

    nom = serializers.CharField(max_length=120)
    prenoms = serializers.CharField(max_length=160)
    naissance = serializers.DateField()
    lieu = serializers.CharField(max_length=120, required=False, allow_blank=True, default="")
    email = serializers.EmailField(max_length=254)
    telephone = serializers.CharField(max_length=30)
    nationalite = serializers.CharField(max_length=80)
    adresse = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    centre = serializers.CharField(required=False, allow_blank=True, default="principal")
    rentree = serializers.CharField(help_text="Date de la rentrée, AAAA-MM-JJ")
    formation = serializers.CharField(help_text="Identifiant (slug) de la formation")
    website = serializers.CharField(required=False, allow_blank=True, write_only=True, default="")  # anti-spam

    default_error_messages = {"required": "Champ obligatoire", "blank": "Champ obligatoire"}

    def validate_naissance(self, v):
        today = date.today()
        if v >= today or v.year < 1900:
            raise serializers.ValidationError("Date de naissance invalide")
        return v

    def validate_email(self, v):
        return v.strip().lower()

    def validate_telephone(self, v):
        v = v.strip()
        if not PHONE_RE.match(v) or not 8 <= len(re.sub(r"\D", "", v)) <= 15:
            raise serializers.ValidationError("Téléphone invalide")
        return v

    def validate(self, attrs):
        # centre : « principal » ou le nom d'une annexe affichée
        centre = (attrs.get("centre") or "principal").strip()
        attrs["_annexe"] = None
        if centre.lower() != "principal":
            annexe = Annexe.objects.filter(is_active=True, name__iexact=centre).first()
            if not annexe:
                raise serializers.ValidationError({"centre": "Centre inconnu"})
            attrs["_annexe"] = annexe

        try:
            d = date.fromisoformat(attrs["rentree"])
        except ValueError:
            raise serializers.ValidationError({"rentree": "Rentrée invalide"})
        rentree = Rentree.objects.upcoming().filter(date=d).first()
        if not rentree:
            raise serializers.ValidationError({"rentree": "Cette rentrée n'est plus disponible"})
        attrs["_rentree"] = rentree

        formation = (
            Formation.objects.filter(is_published=True, slug=attrs["formation"])
            .select_related("level")
            .first()
        )
        if not formation:
            raise serializers.ValidationError({"formation": "Formation introuvable"})
        attrs["_formation"] = formation
        return attrs

    def create(self, validated):
        from core.models import SchoolInfo

        annexe, rentree, formation = validated["_annexe"], validated["_rentree"], validated["_formation"]
        school = SchoolInfo.load()
        base = school.name_upper if school else "TCHEP CONSULTING SERVICES"
        return Preinscription.objects.create(
            nom=validated["nom"].strip(),
            prenoms=validated["prenoms"].strip(),
            naissance=validated["naissance"],
            lieu=validated["lieu"].strip(),
            email=validated["email"],
            telephone=validated["telephone"],
            nationalite=validated["nationalite"].strip(),
            adresse=validated["adresse"].strip(),
            centre=annexe,
            centre_label=f"{base} — Annexe de {annexe.name}" if annexe else base,
            rentree=rentree,
            rentree_label=rentree.label_full,
            formation=formation,
            formation_name=formation.name,
            formation_level=formation.level.name,
            ip_address=validated.get("_ip"),
        )
