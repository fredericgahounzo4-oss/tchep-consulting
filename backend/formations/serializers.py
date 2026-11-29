from rest_framework import serializers

from core.utils import absolute_file_url

from .models import Formation


class FormationSerializer(serializers.ModelSerializer):
    domain = serializers.CharField(source="domain.name")
    level = serializers.CharField(source="level.name")
    photo = serializers.SerializerMethodField()

    class Meta:
        model = Formation
        fields = ["slug", "name", "domain", "level", "duration", "photo"]

    def get_photo(self, obj):
        return absolute_file_url(self.context.get("request"), obj.photo)
