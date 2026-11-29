from django.contrib import admin

from .models import Advantage, Annexe, Document, PhoneLine, Rentree, SchoolInfo


class PhoneLineInline(admin.TabularInline):
    model = PhoneLine
    extra = 1


@admin.register(SchoolInfo)
class SchoolInfoAdmin(admin.ModelAdmin):
    inlines = [PhoneLineInline]
    fieldsets = [
        ("Identité", {"fields": ["name", "name_upper", "tagline", "diplomas", "required_level"]}),
        ("Coordonnées", {"fields": ["address", "main_phone", "main_tel", "email", "latitude", "longitude"]}),
    ]

    def has_add_permission(self, request):
        return not SchoolInfo.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Annexe)
class AnnexeAdmin(admin.ModelAdmin):
    list_display = ["name", "order", "is_active"]
    list_editable = ["order", "is_active"]


@admin.register(Rentree)
class RentreeAdmin(admin.ModelAdmin):
    list_display = ["__str__", "date", "is_active"]
    list_editable = ["is_active"]
    date_hierarchy = "date"


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ["text", "order", "is_active"]
    list_editable = ["order", "is_active"]


@admin.register(Advantage)
class AdvantageAdmin(admin.ModelAdmin):
    list_display = ["text", "order", "is_active"]
    list_editable = ["order", "is_active"]
