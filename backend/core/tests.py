import json
from datetime import date
from pathlib import Path

from unittest.mock import patch

from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from core.models import Rentree
from core.utils import client_ip, day_month_fr, full_date_fr, tel_from_phone


class SeededTestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_site", verbosity=0)

    def setUp(self):
        cache.clear()  # remet les compteurs de limitation à zéro
        self.client = APIClient()
        patcher = patch("core.utils.today", return_value=date(2026, 11, 29))  # « aujourd'hui » figé
        patcher.start()
        self.addCleanup(patcher.stop)


class SeedIfEmptyTests(TestCase):
    def test_if_empty_does_not_recreate_deleted_items(self):
        from formations.models import Formation

        call_command("seed_site", "--if-empty", verbosity=0)
        self.assertEqual(Formation.objects.count(), 88)
        Formation.objects.filter(slug="anglais-langues").delete()
        call_command("seed_site", "--if-empty", verbosity=0)
        self.assertEqual(Formation.objects.count(), 87)


class ClientIpTests(TestCase):
    """Régression : sur Render, X-Forwarded-For contient plusieurs adresses et PostgreSQL rejetait la valeur (erreur 500)."""

    def ip(self, **meta):
        from django.test import RequestFactory

        return client_ip(RequestFactory().get("/", **meta))

    def test_variants(self):
        self.assertEqual(self.ip(HTTP_X_FORWARDED_FOR="41.207.1.1, 10.20.30.40"), "41.207.1.1")
        self.assertEqual(self.ip(HTTP_X_FORWARDED_FOR="41.207.1.1"), "41.207.1.1")
        self.assertEqual(self.ip(HTTP_X_FORWARDED_FOR="2a05:d014::1, 10.0.0.1"), "2a05:d014::1")
        self.assertEqual(self.ip(HTTP_X_FORWARDED_FOR="n'importe quoi", REMOTE_ADDR="1.2.3.4"), "1.2.3.4")
        self.assertEqual(self.ip(REMOTE_ADDR="9.9.9.9"), "9.9.9.9")
        self.assertIsNone(self.ip(REMOTE_ADDR=""))

    @override_settings(REST_FRAMEWORK={**__import__("django.conf", fromlist=["settings"]).settings.REST_FRAMEWORK, "NUM_PROXIES": 1})
    def test_num_proxies_takes_last_trusted(self):
        self.assertEqual(self.ip(HTTP_X_FORWARDED_FOR="6.6.6.6, 41.207.1.1"), "41.207.1.1")


class NullByteTests(SeededTestCase):
    def test_null_bytes_rejected_not_500(self):
        for url in ("/api/formations/?q=%00", "/api/formations/%00/", "/api/events/?tag=a%00b"):
            self.assertEqual(self.client.get(url).status_code, 400, url)
        self.assertEqual(self.client.get("/api/formations/?q=pharmacie").status_code, 200)


class UtilsTests(TestCase):
    def test_french_labels(self):
        self.assertEqual(day_month_fr(date(2026, 12, 1)), "1er décembre")
        self.assertEqual(day_month_fr(date(2027, 1, 18)), "18 janvier")
        self.assertEqual(day_month_fr(date(2027, 8, 2)), "2 août")
        self.assertEqual(full_date_fr(date(2026, 10, 24)), "24 octobre 2026")

    def test_tel(self):
        self.assertEqual(tel_from_phone("+228 70 23 22 22"), "tel:+22870232222")


class SiteApiTests(SeededTestCase):
    def test_site_bundle_matches_frontend_content(self):
        data = self.client.get("/api/site/").json()
        self.assertEqual(len(data["formations"]), 88)
        self.assertEqual(len(data["domains"]), 7)
        self.assertEqual(len(data["levels"]), 7)
        self.assertEqual(data["school"]["mainTel"], "tel:+22870232222")
        self.assertEqual(data["school"]["lines"], [["70 23 22 22", "93 35 84 84", "97 05 48 52"], ["99 84 79 42", "72 40 67 68", "99 58 93 76"]])
        self.assertEqual([a["name"] for a in data["annexes"]], ["Apéssito", "Akato", "Avédji"])
        self.assertEqual(data["annexes"][1]["img"], "/assets/annexe-akato.jpg")
        self.assertEqual(data["rentrees"][0], {"id": "2026-12-01", "label": "1er décembre", "year": "2026", "iso": "2026-12-01"})
        self.assertEqual(len(data["documents"]), 4)
        self.assertEqual(len(data["advantages"]), 5)
        self.assertEqual(data["events"][0]["id"], "rose-vitalite")
        self.assertEqual(data["events"][0]["date"], "24 octobre 2026")
        self.assertIsNone(data["events"][1]["date"])
        self.assertEqual(data["eventTags"], ["Octobre Rose", "Cérémonie", "Visite d’entreprise"])

    def test_seed_formations_identical_to_frontend_file(self):
        seed = json.loads((Path(__file__).parent / "seed" / "formations.json").read_text(encoding="utf-8"))
        api = self.client.get("/api/site/").json()["formations"]
        expected = {f["slug"]: f for f in seed["formations"]}
        self.assertEqual({f["slug"] for f in api}, set(expected))
        for f in api:
            e = expected[f["slug"]]
            self.assertEqual((f["name"], f["domain"], f["level"], f["duration"]), (e["name"], e["domain"], e["level"], e["duration"]))
            self.assertIsNone(f["photo"])

    def test_formation_list_filters_and_detail(self):
        r = self.client.get("/api/formations/", {"domain": "Langues étrangères"}).json()
        self.assertEqual({f["domain"] for f in r}, {"Langues étrangères"})
        self.assertEqual(len(r), 5)
        r = self.client.get("/api/formations/", {"q": "pharmacie"}).json()
        self.assertTrue(r and all("pharmacie" in (f["name"] + f["domain"] + f["level"]).lower() for f in r))
        names = [f["name"] for f in self.client.get("/api/formations/", {"ordering": "-name"}).json()]
        self.assertEqual(names, sorted(names, reverse=True))
        self.assertEqual(self.client.get("/api/formations/anglais-langues/").json()["name"], "Anglais")
        self.assertEqual(self.client.get("/api/formations/nope/").status_code, 404)

    def test_unpublished_hidden(self):
        from formations.models import Formation

        Formation.objects.filter(slug="anglais-langues").update(is_published=False)
        self.assertEqual(self.client.get("/api/formations/anglais-langues/").status_code, 404)
        self.assertEqual(len(self.client.get("/api/site/").json()["formations"]), 87)

    def test_events_filter(self):
        r = self.client.get("/api/events/", {"tag": "Cérémonie"}).json()
        self.assertEqual([e["id"] for e in r], ["remise-diplomes", "parchemins"])

    def test_inactive_rentree_hidden(self):
        Rentree.objects.filter(date=date(2026, 12, 1)).update(is_active=False)
        self.assertNotIn("2026-12-01", [r["id"] for r in self.client.get("/api/rentrees/").json()])

    def test_past_rentrees_disappear_and_next_one_comes(self):
        ids = lambda: [r["id"] for r in self.client.get("/api/rentrees/").json()]
        self.assertEqual(ids()[0], "2026-12-01")
        with patch("core.utils.today", return_value=date(2026, 12, 2)):  # le 1er décembre est passé
            self.assertEqual(ids()[0], "2027-01-18")
            self.assertNotIn("2026-12-01", [r["id"] for r in self.client.get("/api/site/").json()["rentrees"]])
        with patch("core.utils.today", return_value=date(2028, 1, 1)):  # tout est passé
            self.assertEqual(ids(), [])

    def test_health_and_unknown_api_path(self):
        self.assertEqual(self.client.get("/api/health/").json(), {"status": "ok"})
        self.assertEqual(self.client.get("/api/inconnu/").status_code, 404)

    def test_spa_fallback(self):
        with override_settings(FRONTEND_DIST=Path("/nonexistent")):
            self.assertEqual(self.client.get("/formations").status_code, 404)  # frontend non compilé
            self.assertEqual(self.client.get("/assets/x.jpg").status_code, 404)

    def test_seed_is_idempotent_and_keeps_admin_edits(self):
        from formations.models import Formation

        Formation.objects.filter(slug="anglais-langues").update(duration="Modifiée")
        call_command("seed_site", verbosity=0)
        self.assertEqual(Formation.objects.count(), 88)
        self.assertEqual(Formation.objects.get(slug="anglais-langues").duration, "Modifiée")
        call_command("seed_site", "--force", verbosity=0)
        self.assertNotEqual(Formation.objects.get(slug="anglais-langues").duration, "Modifiée")

    def test_formation_slug_autogenerated(self):
        from formations.models import Domain, Formation, Level

        f = Formation.objects.create(name="Test Éclair", domain=Domain.objects.first(), level=Level.objects.first(), duration="1 mois")
        self.assertTrue(f.slug.startswith("test-eclair"))
        g = Formation.objects.create(name="Test Éclair", domain=f.domain, level=f.level, duration="1 mois")
        self.assertNotEqual(f.slug, g.slug)
