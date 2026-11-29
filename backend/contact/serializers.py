import re

from rest_framework import serializers

PHONE_RE = re.compile(r"^[0-9+().\s-]+$")


class ContactSerializer(serializers.Serializer):
    nom = serializers.CharField(max_length=120)
    email = serializers.EmailField(max_length=254, required=False, allow_blank=True, default="")
    telephone = serializers.CharField(max_length=30, required=False, allow_blank=True, default="")
    sujet = serializers.CharField(max_length=200)
    message = serializers.CharField(max_length=5000)
    website = serializers.CharField(required=False, allow_blank=True, write_only=True, default="")  # anti-spam

    default_error_messages = {"required": "Champ obligatoire", "blank": "Champ obligatoire"}

    def validate_telephone(self, v):
        v = v.strip()
        if v and (not PHONE_RE.match(v) or len(re.sub(r"\D", "", v)) < 6):
            raise serializers.ValidationError("Téléphone invalide")
        return v

    def validate(self, attrs):
        if not attrs.get("email", "").strip() and not attrs.get("telephone", "").strip():
            raise serializers.ValidationError(
                "Indiquez un e-mail ou un téléphone pour que nous puissions vous répondre."
            )
        return attrs
