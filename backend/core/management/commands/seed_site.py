import json
from datetime import date
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from actualites.models import Event, EventTag
from core.models import Advantage, Annexe, Document, PhoneLine, Rentree, SchoolInfo
from core.seed import site as seed
from formations.models import Domain, Formation, Level

SEED_DIR = Path(__file__).resolve().parents[2] / "seed"


class Command(BaseCommand):
    help = (
        "Charge le contenu initial du site (88 formations, centre, annexes, rentrées, événements…). "
        "Sans danger à relancer : ne remplace rien de ce que vous avez modifié, sauf avec --force."
    )

    def add_arguments(self, parser):
        parser.add_argument("--force", action="store_true", help="Réécrit aussi les éléments déjà présents.")
        parser.add_argument(
            "--if-empty", action="store_true",
            help="Ne fait rien si le site a déjà du contenu (pour le démarrage automatique : ne recrée pas ce que vous avez supprimé).",
        )

    @transaction.atomic
    def handle(self, *args, **opts):
        force = opts["force"]
        if opts["if_empty"] and SchoolInfo.objects.exists():
            self.stdout.write("Le site a déjà du contenu : rien à charger.")
            return
        counts: dict[str, int] = {}

        def upsert(model, lookup, defaults, label):
            obj, created = model.objects.get_or_create(**lookup, defaults=defaults)
            if not created and force:
                for k, v in defaults.items():
                    setattr(obj, k, v)
                obj.save()
            counts[label] = counts.get(label, 0) + int(created)
            return obj

        # --- centre -------------------------------------------------------------
        school = SchoolInfo.load()
        if school is None:
            school = SchoolInfo.objects.create(**seed.SCHOOL)
            for line_no, numbers in enumerate(seed.PHONE_LINES, start=1):
                for number, order in numbers:
                    PhoneLine.objects.create(school=school, line=line_no, number=number, order=order)
            counts["centre"] = 1
        elif force:
            for k, v in seed.SCHOOL.items():
                setattr(school, k, v)
            school.main_tel = ""
            school.save()

        for i, (name, img) in enumerate(seed.ANNEXES):
            upsert(Annexe, {"name": name}, {"static_image": img, "order": i}, "annexes")
        for iso in seed.RENTREES:
            upsert(Rentree, {"date": date.fromisoformat(iso)}, {}, "rentrées")
        for i, text in enumerate(seed.DOCUMENTS):
            upsert(Document, {"text": text}, {"order": i}, "pièces")
        for i, text in enumerate(seed.ADVANTAGES):
            upsert(Advantage, {"text": text}, {"order": i}, "avantages")

        # --- formations ---------------------------------------------------------
        data = json.loads((SEED_DIR / "formations.json").read_text(encoding="utf-8"))
        domains = {n: upsert(Domain, {"name": n}, {"order": i}, "domaines") for i, n in enumerate(data["domains"])}
        levels = {n: upsert(Level, {"name": n}, {"order": i}, "niveaux") for i, n in enumerate(data["levels"])}
        for i, f in enumerate(data["formations"]):
            upsert(
                Formation,
                {"slug": f["slug"]},
                {"name": f["name"], "domain": domains[f["domain"]], "level": levels[f["level"]],
                 "duration": f["duration"], "order": i},
                "formations",
            )

        # --- actualités ---------------------------------------------------------
        tags = {n: upsert(EventTag, {"name": n}, {"order": i}, "rubriques") for i, n in enumerate(seed.EVENT_TAGS)}
        for i, (slug, title, text, tag, img, position, iso) in enumerate(seed.EVENTS):
            upsert(
                Event,
                {"slug": slug},
                {"title": title, "text": text, "tag": tags[tag], "static_image": f"/assets/{img}",
                 "position": position, "date": date.fromisoformat(iso) if iso else None, "order": (i + 1) * 10},
                "événements",
            )

        created = ", ".join(f"{v} {k}" for k, v in counts.items() if v) or "rien de nouveau"
        self.stdout.write(self.style.SUCCESS(f"Contenu du site chargé : {created}."))
