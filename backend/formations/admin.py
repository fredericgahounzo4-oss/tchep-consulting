from django.contrib import admin

from .models import Domain, Formation, Level


@admin.register(Domain)
class DomainAdmin(admin.ModelAdmin):
    list_display = ["name", "order"]
    list_editable = ["order"]


@admin.register(Level)
class LevelAdmin(admin.ModelAdmin):
    list_display = ["name", "order"]
    list_editable = ["order"]


@admin.register(Formation)
class FormationAdmin(admin.ModelAdmin):
    list_display = ["name", "domain", "level", "duration", "order", "is_published"]
    list_editable = ["order", "is_published"]
    list_filter = ["domain", "level", "is_published"]
    search_fields = ["name", "slug"]
    list_select_related = ["domain", "level"]
    save_on_top = True
