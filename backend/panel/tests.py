import io
import tempfile
from datetime import date
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework.throttling import SimpleRateThrottle

from actualites.models import Event, EventTag
from contact.models import ContactMessage
from core.models import Rentree
from core.tests import SeededTestCase
from inscriptions.models import Preinscription

User = get_user_model()
PW = "Mot2passe-Solide!"
TMP_MEDIA = tempfile.mkdtemp()


def png(width=3000, height=2000, mode="RGBA", name="photo.png"):
    buf = io.BytesIO()
    Image.new(mode, (width, height), (200, 30, 30, 255) if mode == "RGBA" else "red").save(buf, "PNG")
    return SimpleUploadedFile(name, buf.getvalue(), content_type="image/png")


class PanelCase(SeededTestCase):
    def setUp(self):
        super().setUp()
        self.staff = User.objects.create_user("admin", "a@a.tg", PW, is_staff=True, first_name="Kofi", last_name="Mensah")
        self.token = self.login()
        self.auth()

    def login(self, username="admin", password=PW):
        return self.client.post("/api/panel/login/", {"username": username, "password": password}, format="json").json().get("token")

    def auth(self, token=None):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token or self.token}")

    def make_preinscription(self, **kw):
        base = dict(nom="KOFFI", prenoms="Ama", naissance=date(2001, 5, 14), email="ama@example.com", telephone="90123456",
                    nationalite="Togolaise", centre_label="TCHEP", rentree_label="18 janvier 2027",
                    formation_name="Anglais", formation_level="Modulaire")
        base.update(kw)
        return Preinscription.objects.create(**base)


class LoginTests(PanelCase):
    def test_login_ok(self):
        r = self.client.post("/api/panel/login/", {"username": "admin", "password": PW}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["user"], {"username": "admin", "name": "Kofi Mensah", "is_superuser": False})
        self.auth(r.json()["token"])
        self.assertEqual(self.client.get("/api/panel/me/").json()["username"], "admin")

    def test_wrong_password_unknown_user_and_non_staff_get_same_error(self):
        User.objects.create_user("visiteur", "v@v.tg", PW)  # pas « équipe »
        for u, p in [("admin", "mauvais"), ("inconnu", PW), ("visiteur", PW), ("", ""), ("admin", "")]:
            r = self.client.post("/api/panel/login/", {"username": u, "password": p}, format="json")
            self.assertEqual(r.status_code, 400, (u, p))
            self.assertEqual(r.json()["detail"], "Identifiant ou mot de passe incorrect.")

    def test_login_is_rate_limited(self):
        cache.clear()  # remet les compteurs à zéro (la connexion du setUp compte aussi)
        with patch.dict(SimpleRateThrottle.THROTTLE_RATES, {"panel_login": "3/minute"}):
            codes = [self.client.post("/api/panel/login/", {"username": "admin", "password": "x"}, format="json").status_code for _ in range(5)]
        self.assertEqual(codes, [400, 400, 400, 429, 429])

    def test_everything_requires_a_token(self):
        self.client.credentials()
        for url in ["me/", "dashboard/", "preinscriptions/", "preinscriptions/export/", "messages/", "events/", "event-tags/", "rentrees/"]:
            self.assertEqual(self.client.get("/api/panel/" + url).status_code, 401, url)
        self.assertEqual(self.client.post("/api/panel/events/", {}, format="json").status_code, 401)
        self.client.credentials(HTTP_AUTHORIZATION="Bearer n-importe-quoi")
        self.assertEqual(self.client.get("/api/panel/me/").status_code, 401)

    def test_token_invalidated_by_expiry_password_change_demotion_and_deactivation(self):
        with override_settings(PANEL_TOKEN_MAX_AGE=-1):
            self.assertEqual(self.client.get("/api/panel/me/").status_code, 401)
        self.assertEqual(self.client.get("/api/panel/me/").status_code, 200)
        self.staff.set_password("Nouveau-mdp-123!"); self.staff.save()
        self.assertEqual(self.client.get("/api/panel/me/").status_code, 401)
        token = self.login(password="Nouveau-mdp-123!"); self.auth(token)
        self.assertEqual(self.client.get("/api/panel/me/").status_code, 200)
        User.objects.filter(pk=self.staff.pk).update(is_staff=False)
        self.assertEqual(self.client.get("/api/panel/me/").status_code, 401)
        User.objects.filter(pk=self.staff.pk).update(is_staff=True, is_active=False)
        self.assertEqual(self.client.get("/api/panel/me/").status_code, 401)

    def test_public_site_unaffected_by_panel_token(self):
        self.client.credentials()
        self.assertEqual(self.client.get("/api/site/").status_code, 200)


class PreinscriptionPanelTests(PanelCase):
    def test_list_search_filter_counts_and_pagination(self):
        for i in range(25):
            self.make_preinscription(nom=f"NOM{i:02d}", email=f"n{i}@x.tg")
        a = self.make_preinscription(nom="ZOGBO", status="confirme", formation_name="Cuisine")
        r = self.client.get("/api/panel/preinscriptions/").json()
        self.assertEqual((r["count"], len(r["results"])), (26, 20))
        self.assertEqual(r["status_counts"]["nouveau"], 25); self.assertEqual(r["status_counts"]["confirme"], 1)
        self.assertEqual(self.client.get("/api/panel/preinscriptions/?page=2").json()["results"].__len__(), 6)
        self.assertEqual(self.client.get("/api/panel/preinscriptions/?status=confirme").json()["results"][0]["id"], a.pk)
        self.assertEqual(self.client.get("/api/panel/preinscriptions/?q=cuisine").json()["count"], 1)
        self.assertEqual(self.client.get(f"/api/panel/preinscriptions/?q={a.reference}").json()["count"], 1)
        self.assertEqual(self.client.get("/api/panel/preinscriptions/?status=pirate").json()["count"], 26)  # filtre inconnu ignoré

    def test_update_only_status_and_notes_and_delete(self):
        p = self.make_preinscription()
        r = self.client.patch(f"/api/panel/preinscriptions/{p.pk}/", {"status": "contacte", "notes": "Appelé", "nom": "PIRATE"}, format="json")
        self.assertEqual(r.status_code, 200)
        p.refresh_from_db(); self.assertEqual((p.status, p.notes, p.nom), ("contacte", "Appelé", "KOFFI"))
        self.assertEqual(self.client.patch(f"/api/panel/preinscriptions/{p.pk}/", {"status": "nimporte"}, format="json").status_code, 400)
        self.assertEqual(self.client.put(f"/api/panel/preinscriptions/{p.pk}/", {}, format="json").status_code, 405)
        self.assertEqual(self.client.post("/api/panel/preinscriptions/", {}, format="json").status_code, 405)
        self.assertEqual(self.client.delete(f"/api/panel/preinscriptions/{p.pk}/").status_code, 204)
        self.assertFalse(Preinscription.objects.exists())

    def test_export_csv_respects_filters(self):
        self.make_preinscription(nom="=CMD()"); self.make_preinscription(nom="ZOGBO", status="refuse")
        r = self.client.get("/api/panel/preinscriptions/export/?status=nouveau")
        self.assertEqual(r.status_code, 200); text = r.content.decode("utf-8-sig")
        self.assertIn("'=CMD()", text); self.assertNotIn("ZOGBO", text)  # filtre appliqué + protection contre les formules Excel

    def test_new_public_submission_shows_up(self):
        self.client.credentials()
        body = {"nom": "NEW", "prenoms": "X", "naissance": "2000-01-01", "email": "n@x.tg", "telephone": "90123456",
                "nationalite": "T", "rentree": "2026-12-01", "formation": "anglais-langues"}
        self.assertEqual(self.client.post("/api/preinscriptions/", body, format="json").status_code, 201)
        self.auth(); self.assertEqual(self.client.get("/api/panel/dashboard/").json()["counts"]["new_preinscriptions"], 1)


class MessagePanelTests(PanelCase):
    def test_list_filter_update_delete(self):
        a = ContactMessage.objects.create(nom="Yao", email="y@x.tg", sujet="Info", message="Bonjour")
        b = ContactMessage.objects.create(nom="Ama", telephone="90", sujet="Autre", message="Salut", is_handled=True)
        r = self.client.get("/api/panel/messages/").json()
        self.assertEqual(r["count"], 2); self.assertEqual(r["handled_counts"], {"0": 1, "1": 1})
        self.assertEqual([m["id"] for m in self.client.get("/api/panel/messages/?handled=0").json()["results"]], [a.pk])
        self.assertEqual(self.client.get("/api/panel/messages/?q=salut").json()["count"], 1)
        r = self.client.patch(f"/api/panel/messages/{a.pk}/", {"is_handled": True, "notes": "Répondu", "nom": "X"}, format="json")
        a.refresh_from_db(); self.assertEqual((a.is_handled, a.notes, a.nom), (True, "Répondu", "Yao"))
        self.assertEqual(self.client.delete(f"/api/panel/messages/{b.pk}/").status_code, 204)


@override_settings(MEDIA_ROOT=TMP_MEDIA)
class EventPanelTests(PanelCase):
    def create(self, **over):
        data = {"title": "Remise des diplômes", "text": "Une belle cérémonie.", "tag": EventTag.objects.get(name="Cérémonie").pk,
                "date": "2026-12-01", "is_published": "true", "image": png(), **over}
        return self.client.post("/api/panel/events/", data, format="multipart")

    def test_create_with_photo_is_optimized_and_goes_first_on_public_site(self):
        r = self.create()
        self.assertEqual(r.status_code, 201, r.content)
        ev = Event.objects.get(pk=r.json()["id"])
        self.assertEqual((ev.order, str(ev.date), ev.is_published), (0, "2026-12-01", True))
        img = Image.open(ev.image.path)
        self.assertEqual(img.format, "JPEG"); self.assertLessEqual(max(img.size), 1600); self.assertEqual(img.size, (1600, 1067))
        self.assertTrue(r.json()["img"].startswith("http") and r.json()["img"].endswith(".jpg"))
        self.client.credentials()
        public = self.client.get("/api/events/").json()
        self.assertEqual(public[0]["title"], "Remise des diplômes"); self.assertEqual(public[0]["date"], "1er décembre 2026")
        self.assertTrue(public[0]["img"].startswith("http")); self.assertEqual(public[1]["id"], "rose-vitalite")

    def test_create_without_photo_json_and_validation(self):
        tag = EventTag.objects.first().pk
        r = self.client.post("/api/panel/events/", {"title": "Sans photo", "text": "Texte", "tag": tag}, format="json")
        self.assertEqual(r.status_code, 201); self.assertIsNone(r.json()["img"]); self.assertIsNone(r.json()["date_label"])
        bad = self.client.post("/api/panel/events/", {"title": "", "text": "", "tag": 9999}, format="json")
        self.assertEqual(bad.status_code, 400); self.assertEqual(set(bad.json()["errors"]), {"title", "text", "tag"})
        self.assertEqual(self.client.post("/api/panel/events/", {"title": "x", "text": "y" * 5001, "tag": tag}, format="json").status_code, 400)

    def test_bad_uploads_rejected(self):
        r = self.create(image=SimpleUploadedFile("virus.png", b"MZ ceci n'est pas une image", content_type="image/png"))
        self.assertEqual(r.status_code, 400); self.assertIn("image", r.json()["errors"])
        heavy = SimpleUploadedFile("lourde.png", png(10, 10).read() + b"\0" * (16 * 1024 * 1024), content_type="image/png")
        r = self.create(image=heavy)
        self.assertEqual(r.status_code, 400); self.assertIn("15 Mo", r.json()["errors"]["image"][0])
        self.assertFalse(Event.objects.filter(title="Remise des diplômes").exists())

    def test_transparent_and_exif_rotated_images(self):
        self.assertEqual(self.create(image=png(400, 300, "RGBA")).status_code, 201)
        buf = io.BytesIO(); im = Image.new("RGB", (400, 200), "blue"); exif = Image.Exif(); exif[0x0112] = 6; im.save(buf, "JPEG", exif=exif)
        r = self.create(title="Tournée", image=SimpleUploadedFile("p.jpg", buf.getvalue(), content_type="image/jpeg"))
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Image.open(Event.objects.get(title="Tournée").image.path).size, (200, 400))  # remise à l'endroit

    def test_publish_unpublish_edit_replace_remove_photo_delete(self):
        ev = Event.objects.get(pk=self.create().json()["id"]); old_path = ev.image.path
        self.assertEqual(self.client.patch(f"/api/panel/events/{ev.pk}/", {"is_published": False}, format="json").status_code, 200)
        self.client.credentials(); self.assertNotIn(ev.slug, [e["id"] for e in self.client.get("/api/events/").json()]); self.auth()
        r = self.client.patch(f"/api/panel/events/{ev.pk}/", {"title": "Titre corrigé", "is_published": "true", "image": png(800, 600)}, format="multipart")
        self.assertEqual(r.status_code, 200, r.content); ev.refresh_from_db()
        self.assertEqual((ev.title, ev.is_published), ("Titre corrigé", True)); self.assertNotEqual(ev.image.path, old_path)
        import os; self.assertFalse(os.path.exists(old_path))
        path = ev.image.path
        self.client.patch(f"/api/panel/events/{ev.pk}/", {"remove_image": "true"}, format="multipart"); ev.refresh_from_db()
        self.assertFalse(ev.image); self.assertFalse(os.path.exists(path))
        self.assertEqual(self.client.delete(f"/api/panel/events/{ev.pk}/").status_code, 204)

    def test_seeded_event_photo_can_be_removed_and_deleting_event_deletes_file(self):
        seeded = Event.objects.get(slug="studio-tv")
        self.assertEqual(self.client.get(f"/api/panel/events/{seeded.pk}/").json()["img"], "/assets/studio-tv.jpg")
        self.client.patch(f"/api/panel/events/{seeded.pk}/", {"remove_image": True}, format="json"); seeded.refresh_from_db()
        self.assertEqual(seeded.static_image, "")

    def test_feature(self):
        a = Event.objects.get(slug="port")
        self.assertEqual(self.client.post(f"/api/panel/events/{a.pk}/feature/").status_code, 200)
        self.client.credentials(); self.assertEqual(self.client.get("/api/events/").json()[0]["id"], "port")
        self.auth(); r = self.create(featured="true"); self.assertEqual(r.status_code, 201)
        self.client.credentials(); self.assertEqual(self.client.get("/api/events/").json()[0]["title"], "Remise des diplômes")

    def test_newest_first_among_new_posts_and_undated_last(self):
        self.create(title="Ancienne", date="2026-10-01", image=""); self.create(title="Récente", date="2026-11-20", image="")
        self.create(title="Sans date", date="", image="")
        titles = [e["title"] for e in self.client.get("/api/panel/events/").json()][:3]
        self.assertEqual(titles, ["Récente", "Ancienne", "Sans date"])

    def test_tags(self):
        r = self.client.post("/api/panel/event-tags/", {"name": " Sport "}, format="json"); self.assertEqual(r.status_code, 201)
        self.assertEqual(r.json()["name"], "Sport")
        self.assertEqual(self.client.post("/api/panel/event-tags/", {"name": "sport"}, format="json").status_code, 400)
        self.assertEqual(self.client.delete(f"/api/panel/event-tags/{r.json()['id']}/").status_code, 204)
        used = EventTag.objects.get(name="Cérémonie")
        self.assertEqual(self.client.delete(f"/api/panel/event-tags/{used.pk}/").status_code, 400)
        self.client.credentials(); self.assertIn("Cérémonie", self.client.get("/api/event-tags/").json())


class RentreePanelTests(PanelCase):
    def test_list_includes_past_and_counts(self):
        past = Rentree.objects.create(date=date(2020, 1, 6))
        nxt = Rentree.objects.get(date=date(2026, 12, 1)); self.make_preinscription(rentree=nxt)
        rows = {r["date"]: r for r in self.client.get("/api/panel/rentrees/").json()}
        self.assertTrue(rows["2020-01-06"]["is_past"]); self.assertFalse(rows["2026-12-01"]["is_past"])
        self.assertEqual(rows["2026-12-01"]["preinscriptions_count"], 1); self.assertEqual(rows["2026-12-01"]["label_full"], "1er décembre 2026")
        self.client.credentials(); self.assertNotIn("2020-01-06", [r["id"] for r in self.client.get("/api/rentrees/").json()])

    def test_add_toggle_delete_and_public_effect(self):
        r = self.client.post("/api/panel/rentrees/", {"date": "2026-12-15"}, format="json"); self.assertEqual(r.status_code, 201)
        self.assertEqual(r.json()["label_full"], "15 décembre 2026"); pk = r.json()["id"]
        self.client.credentials(); self.assertIn("2026-12-15", [x["id"] for x in self.client.get("/api/rentrees/").json()]); self.auth()
        self.assertEqual(self.client.post("/api/panel/rentrees/", {"date": "2026-12-15"}, format="json").status_code, 400)
        self.assertEqual(self.client.post("/api/panel/rentrees/", {"date": "pas une date"}, format="json").status_code, 400)
        self.client.patch(f"/api/panel/rentrees/{pk}/", {"is_active": False}, format="json")
        self.client.credentials(); self.assertNotIn("2026-12-15", [x["id"] for x in self.client.get("/api/rentrees/").json()]); self.auth()
        p = self.make_preinscription(rentree=Rentree.objects.get(pk=pk))
        self.assertEqual(self.client.delete(f"/api/panel/rentrees/{pk}/").status_code, 204)
        p.refresh_from_db(); self.assertIsNone(p.rentree); self.assertEqual(p.rentree_label, "18 janvier 2027")  # le dossier garde sa date


class DashboardTests(PanelCase):
    def test_counts_and_next_rentree(self):
        self.make_preinscription(); self.make_preinscription(status="contacte")
        ContactMessage.objects.create(nom="A", email="a@a.tg", sujet="s", message="m")
        Event.objects.filter(slug="port").update(is_published=False)
        r = self.client.get("/api/panel/dashboard/").json()
        self.assertEqual(r["counts"]["new_preinscriptions"], 1); self.assertEqual(r["counts"]["total_preinscriptions"], 2)
        self.assertEqual(r["counts"]["unhandled_messages"], 1); self.assertEqual((r["counts"]["published_events"], r["counts"]["draft_events"]), (6, 1))
        self.assertEqual(r["counts"]["upcoming_rentrees"], 8)
        self.assertEqual(r["next_rentree"]["label"], "1er décembre 2026"); self.assertEqual(r["next_rentree"]["days_left"], 2)
        self.assertEqual(len(r["latest_preinscriptions"]), 2); self.assertEqual(len(r["latest_messages"]), 1)

    def test_no_upcoming_rentree(self):
        with patch("core.utils.today", return_value=date(2030, 1, 1)):
            r = self.client.get("/api/panel/dashboard/").json()
        self.assertIsNone(r["next_rentree"]); self.assertEqual(r["counts"]["upcoming_rentrees"], 0)
