"""Početni podaci. Sve se može mijenjati direktno u bazi (DataGrip) ili ovdje prije prvog pokretanja."""
from urllib.parse import quote_plus

from sqlalchemy.orm import Session

from .core.security import hash_password
from .core.config import ADMIN_EMAIL, ADMIN_PASSWORD
from .models import Equipment, Exercise, GymInfo, Meal, Plan, User, Zone
from .repositories.gym_repository import GymRepository
from .repositories.membership_repository import MembershipRepository
from .repositories.nutrition_repository import NutritionRepository
from .repositories.user_repository import UserRepository


def yt(query: str) -> str:
    """YouTube pretraga. Kasnije zamijeni konkretnim linkom na video (kolona video_url)."""
    return "https://www.youtube.com/results?search_query=" + quote_plus(query)


def seed_plans_and_admin(db: Session) -> None:
    memberships = MembershipRepository(db)
    if not memberships.has_plans():
        memberships.add_plans([
            Plan(name="Dnevna ulaznica", description="Jedan dan treniranja", duration_days=1, price=5),
            Plan(name="Mjesečna", description="30 dana neograničenog pristupa", duration_days=30, price=40),
            Plan(name="Tromjesečna", description="90 dana, ušteda 15 KM", duration_days=90, price=105),
            Plan(name="Godišnja", description="365 dana, najbolja cijena", duration_days=365, price=360),
        ])
    users = UserRepository(db)
    if not users.has_admin():
        users.add(User(email=ADMIN_EMAIL, password_hash=hash_password(ADMIN_PASSWORD),
                       full_name="Administrator", role="admin"))


def seed_gym(db: Session) -> None:
    repo = GymRepository(db)
    if repo.has_data():
        return
    repo.add_all([GymInfo(name="FitMate", address="Zmaja od Bosne 12", city="Sarajevo",
                          phone="+387 33 000 000", opening_hours="Pon-Pet 06:00-23:00, Sub-Ned 08:00-20:00",
                          latitude=43.8563, longitude=18.4131)])

    cardio = Zone(name="Kardio", description="Trake, bicikli, eliptični trenažeri",
                  x=3, y=4, w=44, h=30, color="#FFE3D6")
    free = Zone(name="Slobodni tegovi", description="Bučice, šipke, klupe i stalci",
                x=53, y=4, w=44, h=46, color="#E3E8FF")
    machines = Zone(name="Sprave", description="Sprave sa vodilicama i kablovima",
                    x=3, y=40, w=44, h=34, color="#DFF3E4")
    func = Zone(name="Funkcionalni prostor", description="Spuštene prostirke, TRX, kettlebell",
                x=53, y=56, w=44, h=18, color="#FFF2C9")
    repo.flush_add([cardio, free, machines, func])

    eq = lambda name, desc, mg, q, zone: Equipment(name=name, description=desc, muscle_group=mg,
                                                   video_url=yt(q), zone_id=zone.id)
    treadmill = eq("Traka za trčanje", "Podesiv nagib i brzina. Počni sa laganim zagrijavanjem.", "Kardio",
                   "treadmill how to use properly", cardio)
    bike = eq("Sobni bicikl", "Podesi sjedalo tako da noga u donjoj tački ostane blago savijena.", "Noge",
              "stationary bike correct setup", cardio)
    bench = eq("Ravna klupa sa stalkom", "Za potisak sa šipkom. Uvijek koristi sigurnosne držače.", "Grudi",
               "bench press rack safety setup", free)
    dumbbells = eq("Bučice 2-40 kg", "Set bučica na stalku uz ogledalo.", "Cijelo tijelo",
                   "dumbbell training basics", free)
    squat_rack = eq("Stalak za čučanj", "Za čučanj, vojnički potisak i zgibove.", "Noge",
                    "squat rack how to use", free)
    lat = eq("Lat pulldown", "Potez šipke sa gornjeg koloturnika ka prsima.", "Leđa",
             "lat pulldown machine how to", machines)
    leg_press = eq("Leg press", "Potisak nogama pod uglom od 45 stepeni.", "Noge",
                   "leg press machine proper form", machines)
    cable = eq("Kablovska sprava", "Podesiva visina, razni hvatovi.", "Cijelo tijelo",
               "cable machine exercises beginners", machines)
    kettle = eq("Kettlebell set", "Girje od 8 do 24 kg.", "Cijelo tijelo",
                "kettlebell swing beginners", func)
    repo.flush_add([treadmill, bike, bench, dumbbells, squat_rack, lat, leg_press, cable, kettle])

    ex = lambda name, mg, diff, desc, e=None: Exercise(
        name=name, muscle_group=mg, difficulty=diff, description=desc,
        video_url=yt(name + " proper form"), equipment_id=e.id if e else None)
    repo.add_all([
        ex("Potisak sa ravne klupe", "Grudi", "srednje",
           "Lopatice skupljene, stopala čvrsto na podu, šipka se spušta do donjeg dijela grudi.", bench),
        ex("Sklekovi", "Grudi", "lako", "Tijelo u ravnoj liniji, laktovi pod uglom od oko 45 stepeni."),
        ex("Razvlačenje sa bučicama", "Grudi", "srednje",
           "Blago savijeni laktovi, spuštaj do osjećaja istezanja u grudima.", dumbbells),
        ex("Zgibovi", "Leđa", "teško", "Hvat malo širi od ramena, povuci bradu iznad šipke.", squat_rack),
        ex("Lat pulldown", "Leđa", "lako", "Povuci šipku do gornjeg dijela grudi, ne njišući se.", lat),
        ex("Veslanje sa bučicom", "Leđa", "srednje", "Jedna ruka na klupi, ravna leđa, povlači se ka kuku.", dumbbells),
        ex("Čučanj sa šipkom", "Noge", "teško", "Koljena prate smjer stopala, leđa ravna, dubina do paralele.", squat_rack),
        ex("Leg press", "Noge", "lako", "Ne zaključavaj koljena na vrhu pokreta.", leg_press),
        ex("Rumunsko mrtvo dizanje", "Noge", "srednje", "Kukovi nazad, šipka blizu nogu, leđa ravna.", dumbbells),
        ex("Iskoraci", "Noge", "lako", "Dug korak, prednje koljeno iznad stopala."),
        ex("Vojnički potisak", "Ramena", "srednje", "Stisnut trbuh, šipka ide u pravoj liniji iznad glave.", squat_rack),
        ex("Bočno podizanje bučica", "Ramena", "lako", "Laktovi lagano savijeni, podiži do visine ramena.", dumbbells),
        ex("Pregib sa bučicama", "Ruke", "lako", "Laktovi uz tijelo, kontrolisano spuštanje.", dumbbells),
        ex("Triceps na kablu", "Ruke", "lako", "Laktovi fiksirani uz tijelo, potpuno ispruži ruke.", cable),
        ex("Plank", "Trbuh", "lako", "Držati tijelo u ravnoj liniji 30-60 sekundi."),
        ex("Kettlebell zamah", "Cijelo tijelo", "srednje", "Pokret dolazi iz kukova, ne iz ruku.", kettle),
    ])


MEALS = {
    # goal: {tip obroka: [(naziv, opis, kcal, P, UH, M, min)]}
    "lose": {
        "breakfast": [("Zobena kaša sa bobicama", "Zobene pahuljice, mlijeko, borovnice, žlica jogurta", 340, 16, 52, 7, 8),
                      ("Omlet sa povrćem", "3 jajeta, paprika, špinat, parče integralnog hljeba", 360, 26, 22, 18, 10)],
        "lunch": [("Piletina sa rižom i brokolijem", "150 g pilećih prsa, 80 g riže, brokoli", 520, 45, 55, 9, 25),
                  ("Tuna salata sa slanutkom", "Tuna, slanutak, krastavac, paradajz, maslinovo ulje", 480, 38, 40, 18, 10)],
        "dinner": [("Pečena riba sa povrćem", "Oslić, tikvice, šargarepa, limun", 420, 38, 25, 18, 25),
                   ("Pileća supa sa povrćem", "Lagana supa, piletina, povrće, tjestenina", 380, 32, 36, 10, 30)],
        "snack": [("Grčki jogurt sa orasima", "200 g jogurta i šaka oraha", 220, 20, 10, 11, 2),
                  ("Jabuka i kikiriki maslac", "1 jabuka, 1 žlica kikiriki maslaca", 200, 5, 28, 9, 2)],
    },
    "maintain": {
        "breakfast": [("Jaja sa integralnim tostom", "2 jaja, 2 tosta, avokado", 480, 24, 38, 25, 10),
                      ("Musli sa jogurtom i voćem", "Musli, jogurt, banana, med", 450, 18, 70, 10, 5)],
        "lunch": [("Tjestenina sa piletinom", "Integralna tjestenina, piletina, paradajz sos", 680, 44, 80, 18, 25),
                  ("Junetina sa krompirom", "Mršava junetina, pečeni krompir, salata", 700, 46, 68, 24, 35)],
        "dinner": [("Losos sa batatom", "Losos, batat, zelena salata", 620, 40, 48, 28, 30),
                   ("Ćufte sa pireom", "Ćufte od ćuretine, pire, grašak", 580, 42, 55, 20, 35)],
        "snack": [("Sendvič sa sirom i ćuretinom", "Integralni hljeb, sir, ćuretina", 300, 22, 30, 9, 5),
                  ("Orašasti plodovi i suho voće", "Šaka miksa", 280, 8, 24, 17, 1)],
    },
    "gain": {
        "breakfast": [("Zobena kaša sa kikiriki maslacem", "Zobene, mlijeko, banana, kikiriki maslac, med", 720, 30, 98, 24, 10),
                      ("Palačinke sa skutom i voćem", "Proteinske palačinke, skuta, jagode", 680, 38, 84, 20, 20)],
        "lunch": [("Piletina, riža i avokado", "200 g piletine, 120 g riže, avokado", 850, 56, 90, 30, 30),
                  ("Burrito bowl", "Riža, crni grah, junetina, kukuruz, sir", 900, 55, 100, 32, 30)],
        "dinner": [("Junetina sa tjesteninom", "Mljevena junetina, tjestenina, parmezan", 820, 52, 92, 26, 30),
                   ("Losos sa krompirom", "Losos, krompir, maslinovo ulje, povrće", 780, 46, 66, 36, 35)],
        "snack": [("Shake sa bananom i ovsom", "Mlijeko, whey, banana, zobene", 450, 35, 55, 10, 5),
                  ("Sendvič sa tunom i jajetom", "Integralni hljeb, tuna, jaje", 420, 34, 38, 14, 8)],
    },
}


def seed_meals(db: Session) -> None:
    repo = NutritionRepository(db)
    if repo.has_meals():
        return
    meals = []
    for goal, types in MEALS.items():
        for meal_type, items in types.items():
            for name, desc, kcal, p, c, f, mins in items:
                meals.append(Meal(name=name, description=desc, meal_type=meal_type, goal=goal,
                                  calories=kcal, protein=p, carbs=c, fat=f, prep_minutes=mins))
    repo.add_meals(meals)


def seed(db: Session) -> None:
    seed_plans_and_admin(db)
    seed_gym(db)
    seed_meals(db)
