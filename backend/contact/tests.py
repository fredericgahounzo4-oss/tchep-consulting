from django.core import mail
from django.test import override_settings

from contact.models import ContactMessage
from core.tests import SeededTestCase

URL = "/api/contact/"
OK = {"nom": "Yao", "email": "yao@example.com", "telephone": "", "sujet": "Renseignements", "message": "Bonjour, je souhaite des informations."}


@override_settings(EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
class ContactApiTests(SeededTestCase):
    def test_create_with_email_only(self):
        with self.captureOnCommitCallbacks(execute=True):
            r = self.client.post(URL, OK, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(ContactMessage.objects.get().sujet, "Renseignements")
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].reply_to, ["yao@example.com"])

    def test_behind_proxy_with_several_forwarded_ips(self):
        r = self.client.post(URL, OK, format="json", HTTP_X_FORWARDED_FOR="41.207.1.1, 10.20.30.40")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(ContactMessage.objects.get().ip_address, "41.207.1.1")

    def test_create_with_phone_only(self):
        r = self.client.post(URL, {**OK, "email": "", "telephone": "90 12 34 56"}, format="json")
        self.assertEqual(r.status_code, 201)

    def test_needs_email_or_phone(self):
        r = self.client.post(URL, {**OK, "email": "", "telephone": ""}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertIn("non_field_errors", r.json()["errors"])

    def test_required_fields(self):
        r = self.client.post(URL, {"email": "a@b.co"}, format="json")
        self.assertEqual(set(r.json()["errors"]), {"nom", "sujet", "message"})

    def test_honeypot(self):
        self.assertEqual(self.client.post(URL, {**OK, "website": "x"}, format="json").status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 0)
