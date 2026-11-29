from rest_framework import serializers

from .models import Annexe, Rentree, SchoolInfo
from .utils import absolute_file_url


class SchoolSerializer(serializers.ModelSerializer):
    """Même forme que l'objet SCHOOL du frontend."""

    nameUpper = serializers.CharField(source="name_upper")
    requiredLevel = serializers.CharField(source="required_level")
    mainPhone = serializers.CharField(source="main_phone")
    mainTel = serializers.CharField(source="main_tel")
    lines = serializers.SerializerMethodField()
    latitude = serializers.FloatField()
    longitude = serializers.FloatField()

    class Meta:
        model = SchoolInfo
        fields = [
            "name", "nameUpper", "tagline", "address", "diplomas", "requiredLevel",
            "lines", "mainPhone", "mainTel", "email", "latitude", "longitude",
        ]

    def get_lines(self, obj):
        groups: dict[int, list[str]] = {}
        for p in obj.phone_lines.all():
            groups.setdefault(p.line, []).append(p.number)
        return [groups[k] for k in sorted(groups)]


class AnnexeSerializer(serializers.ModelSerializer):
    img = serializers.SerializerMethodField()

    class Meta:
        model = Annexe
        fields = ["name", "img"]

    def get_img(self, obj):
        return absolute_file_url(self.context.get("request"), obj.image) or obj.static_image or None


class RentreeSerializer(serializers.ModelSerializer):
    id = serializers.DateField(source="date", format="%Y-%m-%d")
    iso = serializers.DateField(source="date", format="%Y-%m-%d")
    label = serializers.CharField(read_only=True)
    year = serializers.SerializerMethodField()

    class Meta:
        model = Rentree
        fields = ["id", "label", "year", "iso"]

    def get_year(self, obj):
        return str(obj.date.year)
