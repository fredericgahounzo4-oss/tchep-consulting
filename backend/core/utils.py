import ipaddress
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


def _valid_ip(value: str) -> str | None:
    try:
        return str(ipaddress.ip_address(value.strip()))
    except ValueError:
        return None


def client_ip(request) -> str | None:
    """
    Adresse IP du visiteur, toujours une IP valide (ou None).

    Derrière un proxy (Render…), X-Forwarded-For contient une liste « client, proxy1, proxy2 » :
    PostgreSQL refuse cette liste dans un champ IP, d'où l'extraction d'une seule adresse.
    Si NUM_PROXIES est défini, on prend l'adresse ajoutée par le dernier proxy de confiance ;
    sinon la première de la liste, puis REMOTE_ADDR.
    """
    from django.conf import settings

    forwarded = [a.strip() for a in request.META.get("HTTP_X_FORWARDED_FOR", "").split(",") if a.strip()]
    num_proxies = settings.REST_FRAMEWORK.get("NUM_PROXIES")
    candidates = []
    if forwarded:
        if num_proxies and len(forwarded) >= num_proxies:
            candidates.append(forwarded[-num_proxies])
        candidates.append(forwarded[0])
    candidates.append(request.META.get("REMOTE_ADDR", ""))
    for candidate in candidates:
        if ip := _valid_ip(candidate):
            return ip
    return None
