from django.contrib import admin

from .models import Event, EventTag


@admin.register(EventTag)
class EventTagAdmin(admin.ModelAdmin):
    list_display = ["name", "order"]
    list_editable = ["order"]


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ["title", "tag", "date", "order", "is_published"]
    list_editable = ["order", "is_published"]
    list_filter = ["tag", "is_published"]
    search_fields = ["title", "text"]
    date_hierarchy = "date"
