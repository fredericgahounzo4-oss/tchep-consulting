import re

MONTHS_FR = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre",
]


def day_month_fr(d) -> str:
    """1er décembre, 18 janvier…"""
    day = "1er" if d.day == 1 else str(d.day)
    return f"{day} {MONTHS_FR[d.month - 1]}"


def full_date_fr(d) -> str:
    """24 octobre 2026"""
    return f"{day_month_fr(d)} {d.year}"


def today():
    """Date du jour au Togo (fuseau du projet). Isolée pour pouvoir être figée dans les tests."""
    from django.utils import timezone

    return timezone.localdate()


def absolute_file_url(request, fieldfile) -> str | None:
    """URL absolue d'un fichier téléversé (ImageField), ou None."""
    if not fieldfile:
        return None
    url = fieldfile.url
    return request.build_absolute_uri(url) if request is not None else url


def tel_from_phone(phone: str) -> str:
    """'+228 70 23 22 22' -> 'tel:+22870232222'"""
    cleaned = re.sub(r"[^\d+]", "", phone)
    return f"tel:{cleaned}" if cleaned else ""


def client_ip(request) -> str | None:
    """Adresse IP du client (respecte NUM_PROXIES de DRF)."""
    from rest_framework.throttling import BaseThrottle

    return BaseThrottle().get_ident(request) or None
