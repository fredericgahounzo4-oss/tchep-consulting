import logging

from django.conf import settings
from django.core.mail import EmailMessage

from core.models import SchoolInfo

log = logging.getLogger(__name__)


def staff_recipients() -> list[str]:
    if settings.NOTIFY_EMAILS:
        return settings.NOTIFY_EMAILS
    school = SchoolInfo.load()
    return [school.email] if school and school.email else []


def _send(subject, body, to, reply_to=None):
    if not to:
        return
    try:
        EmailMessage(subject, body, settings.DEFAULT_FROM_EMAIL, to, reply_to=reply_to or None).send(fail_silently=False)
    except Exception:  # un e-mail qui échoue ne doit jamais faire échouer la demande
        log.exception("Échec d'envoi d'e-mail : %s", subject)


def notify_new_preinscription(p) -> None:
    school = SchoolInfo.load()
    _send(
        f"[Préinscription] {p.full_name} — {p.formation_name}",
        (
            f"Nouvelle préinscription {p.reference}\n\n"
            f"Nom : {p.full_name}\nNé(e) le : {p.naissance:%d/%m/%Y}{' à ' + p.lieu if p.lieu else ''}\n"
            f"E-mail : {p.email}\nTéléphone : {p.telephone}\nNationalité : {p.nationalite}\n"
            f"Adresse : {p.adresse or '—'}\n\nCentre : {p.centre_label}\nRentrée : {p.rentree_label}\n"
            f"Formation : {p.formation_name} ({p.formation_level})\n"
        ),
        staff_recipients(),
        reply_to=[p.email],
    )
    phone = school.main_phone if school else ""
    _send(
        f"Votre préinscription {p.reference} — TCHEP Consulting Services",
        (
            f"Bonjour {p.prenoms},\n\n"
            f"Nous avons bien reçu votre demande de préinscription.\n\n"
            f"Référence : {p.reference}\nFormation : {p.formation_name}\n"
            f"Centre : {p.centre_label}\nRentrée : {p.rentree_label}\n\n"
            "Cette demande ne vaut pas encore inscription : l'équipe du centre vous contactera pour "
            "confirmer la disponibilité de la formation et les pièces à fournir."
            + (f"\nVous pouvez aussi nous joindre au {phone}." if phone else "")
            + "\n\nTCHEP Consulting Services"
        ),
        [p.email],
    )


def notify_new_contact(m) -> None:
    _send(
        f"[Contact] {m.sujet}",
        f"De : {m.nom}\nE-mail : {m.email or '—'}\nTéléphone : {m.telephone or '—'}\n\n{m.message}\n",
        staff_recipients(),
        reply_to=[m.email] if m.email else None,
    )
