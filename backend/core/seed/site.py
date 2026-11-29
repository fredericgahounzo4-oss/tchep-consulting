"""Contenu initial du site : reprend à l'identique les fichiers src/data/*.ts du frontend."""

SCHOOL = {
    "name": "TCHEP Consulting Services",
    "name_upper": "TCHEP CONSULTING SERVICES",
    "tagline": "Centre de formation professionnelle",
    "address": "Agoè Légbassito, à côté du lycée des Sœurs Agata Careli, Lomé, Togo.",
    "diplomas": "Diplômes d’État · Modulaire · CFA · BT · BEP · CAP",
    "required_level": "CEPD, BEPC, BAC et plus",
    "main_phone": "+228 70 23 22 22",
    "email": "tchepconsulting@gmail.com",
    "latitude": "6.258542",
    "longitude": "1.166031",
}

PHONE_LINES = [
    [("70 23 22 22", 0), ("93 35 84 84", 1), ("97 05 48 52", 2)],
    [("99 84 79 42", 0), ("72 40 67 68", 1), ("99 58 93 76", 2)],
]

ANNEXES = [
    ("Apéssito", "/assets/annexe-apessito.jpg"),
    ("Akato", "/assets/annexe-akato.jpg"),
    ("Avédji", "/assets/annexe-avedji.jpg"),
]

RENTREES = [
    "2026-12-01", "2027-01-18", "2027-03-15", "2027-05-17",
    "2027-07-12", "2027-09-20", "2027-10-18", "2027-12-06",
]

DOCUMENTS = [
    "Copie de la pièce de naissance ou pièce d’identité",
    "Copie du dernier diplôme ou relevé",
    "02 photos passeport",
    "Une enveloppe A4",
]

ADVANTAGES = [
    "Cours disponibles en présentiel et en ligne, soir ou jour",
    "Connexion internet disponible",
    "Salles de cours climatisées et aérées",
    "Activités culturelles",
    "Visites d’entreprise",
]

EVENT_TAGS = ["Octobre Rose", "Cérémonie", "Visite d’entreprise"]

# (slug, titre, texte, rubrique, image, cadrage, date)
EVENTS = [
    ("rose-vitalite", "Journée Rose & Vitalité",
     "Une activité collective en plein air pendant la campagne Octobre Rose, à laquelle ont participé les apprenants.",
     "Octobre Rose", "journee-rose-vitalite.jpg", "", "2026-10-24"),
    ("hopital", "Visite à l’Hôpital Dogta-Lafié",
     "Les apprenants de TCHEP Consulting Services en visite à l’Hôpital Dogta-Lafié, pendant la campagne Octobre Rose.",
     "Octobre Rose", "hopital-dogta-lafie.jpg", "center 40%", None),
    ("rassemblement", "Un grand rassemblement Octobre Rose",
     "Un moment de rassemblement et de sensibilisation, vêtus de rose et de blanc, avec TCHEP Consulting Services.",
     "Octobre Rose", "octobre-rose-rassemblement.jpg", "center 70%", None),
    ("remise-diplomes", "Cérémonie de remise des diplômes",
     "Les diplômés, en toges noires et cravates rouges, réunis pour la cérémonie de remise des diplômes.",
     "Cérémonie", "ceremonie-diplomes.jpg", "center 70%", None),
    ("parchemins", "Les diplômés et leurs parchemins",
     "Les diplômés posent avec leurs parchemins, devant la bannière du centre.",
     "Cérémonie", "diplomes-remis.jpg", "center 50%", None),
    ("studio-tv", "Visite d’un studio de télévision",
     "Des apprenants en visite dans un studio de télévision, pour découvrir les métiers de la communication.",
     "Visite d’entreprise", "studio-tv.jpg", "center 45%", None),
    ("port", "Visite d’entreprise au port de Lomé",
     "Les apprenants en visite au port de Lomé, devant les grues et les navires.",
     "Visite d’entreprise", "transport-transit.jpg", "center 62%", None),
]
