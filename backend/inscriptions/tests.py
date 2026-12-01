from unittest.mock import patch

from django.core import mail
from django.test import override_settings

from rest_framework.throttling import ScopedRateThrottle

from core.tests import SeededTestCase
from inscriptions.models import Preinscription

URL = "/api/preinscriptions/"


def payload(**over):
    data = {
        "nom": "KOFFI", "prenoms": "Ama Josiane", "naissance": "2001-05-14", "lieu": "Lomé",
        "email": "Ama@Example.com", "telephone": "+228 90 12 34 56", "nationalite": "Togolaise", "adresse": "Agoè",
        "centre": "principal", "rentree": "2026-12-01", "formation": "aide-soignant-formation", "website": "",
    }
    data.update(over)
    return data


@override_settings(EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
class PreinscriptionApiTests(SeededTestCase):
    def post(self, **over):
        return self.client.post(URL, payload(**over), format="json")

    def test_create_ok_stores_snapshot_and_sends_emails(self):
        with self.captureOnCommitCallbacks(execute=True):
            r = self.post()
        self.assertEqual(r.status_code, 201, r.content)
        body = r.json()
        self.assertRegex(body["reference"], r"^PRE-\d{4}-[A-Z2-9]{6}$")
        p = Preinscription.objects.get()
        self.assertEqual((p.email, p.status, p.centre), ("ama@example.com", "nouveau", None))
        self.assertEqual(p.centre_label, "TCHEP CONSULTING SERVICES")
        self.assertEqual(p.rentree_label, "1er décembre 2026")
        self.assertEqual(p.formation_name, "Aide-soignant")
        self.assertEqual(len(mail.outbox), 2)
        self.assertEqual(mail.outbox[0].to, ["tchepconsulting@gmail.com"])
        self.assertEqual(mail.outbox[1].to, ["ama@example.com"])
        self.assertIn(p.reference, mail.outbox[1].subject)

    def test_annexe_choice(self):
        r = self.post(centre="Akato")
        self.assertEqual(r.status_code, 201)
        p = Preinscription.objects.get()
        self.assertEqual(p.centre.name, "Akato")
        self.assertEqual(p.centre_label, "TCHEP CONSULTING SERVICES — Annexe de Akato")

    def test_validation_errors_mirror_frontend_rules(self):
        r = self.post(nom="", prenoms=" ", email="pas-un-mail", telephone="123", naissance="2999-01-01", nationalite="")
        self.assertEqual(r.status_code, 400)
        errors = r.json()["errors"]
        for field in ("nom", "prenoms", "email", "telephone", "naissance", "nationalite"):
            self.assertIn(field, errors)
        self.assertEqual(Preinscription.objects.count(), 0)

    def test_behind_proxy_with_several_forwarded_ips(self):
        r = self.client.post(URL, payload(), format="json", HTTP_X_FORWARDED_FOR="41.207.1.1, 10.20.30.40")
        self.assertEqual(r.status_code, 201, r.content)
        self.assertEqual(Preinscription.objects.get().ip_address, "41.207.1.1")

    def test_past_rentree_rejected(self):
        from datetime import date

        with patch("core.utils.today", return_value=date(2026, 12, 2)):
            r = self.post(rentree="2026-12-01")
            self.assertEqual(r.status_code, 400)
            self.assertIn("rentree", r.json()["errors"])
            self.assertEqual(self.post(rentree="2027-01-18").status_code, 201)

    def test_unknown_choices_rejected(self):
        self.assertIn("centre", self.post(centre="Atlantide").json()["errors"])
        self.assertIn("rentree", self.post(rentree="2020-01-01").json()["errors"])
        self.assertIn("rentree", self.post(rentree="n'importe quoi").json()["errors"])
        self.assertIn("formation", self.post(formation="inexistante").json()["errors"])

    def test_missing_required_fields(self):
        r = self.client.post(URL, {}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(set(r.json()["errors"]), {"nom", "prenoms", "naissance", "email", "telephone", "nationalite", "rentree", "formation"})

    def test_honeypot_is_silently_dropped(self):
        r = self.post(website="http://spam.example")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Preinscription.objects.count(), 0)

    @patch.dict(ScopedRateThrottle.THROTTLE_RATES, {"forms": "3/hour"})
    def test_rate_limited(self):
        codes = [self.post().status_code for _ in range(5)]
        self.assertEqual(codes, [201, 201, 201, 429, 429])

    def test_email_failure_does_not_break_request(self):
        with override_settings(EMAIL_BACKEND="django.core.mail.backends.smtp.EmailBackend", EMAIL_HOST="127.0.0.1", EMAIL_PORT=1):
            with self.captureOnCommitCallbacks(execute=True):
                r = self.post()
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Preinscription.objects.count(), 1)

    def test_get_not_allowed_and_admin_export(self):
        self.assertEqual(self.client.get(URL).status_code, 405)
        self.post()
        from django.contrib.auth import get_user_model

        get_user_model().objects.create_superuser("admin", "a@a.a", "pw-test-123")
        self.client.force_login(get_user_model().objects.get(username="admin"))
        from django.test import Client

        c = Client()
        c.login(username="admin", password="pw-test-123")
        r = c.post("/admin/inscriptions/preinscription/", {"action": "export_csv", "_selected_action": [Preinscription.objects.get().pk]})
        self.assertEqual(r.status_code, 200)
        text = r.content.decode("utf-8-sig")
        self.assertIn("KOFFI", text)
        self.assertEqual(c.get("/admin/inscriptions/preinscription/").status_code, 200)
