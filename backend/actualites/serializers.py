from rest_framework import serializers

from core.utils import absolute_file_url, full_date_fr

from .models import Event


class EventSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="slug")
    tag = serializers.CharField(source="tag.name")
    img = serializers.SerializerMethodField()
    position = serializers.SerializerMethodField()
    date = serializers.SerializerMethodField()
    iso = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = ["id", "title", "text", "tag", "img", "position", "date", "iso"]

    def get_img(self, obj):
        return absolute_file_url(self.context.get("request"), obj.image) or obj.static_image or None

    def get_position(self, obj):
        return obj.position or None

    def get_date(self, obj):
        return full_date_fr(obj.date) if obj.date else None

    def get_iso(self, obj):
        return obj.date.isoformat() if obj.date else None
