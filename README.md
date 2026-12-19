# Gym App (Faza 1 + Faza 4)

```
backend/   FastAPI + SQLite   (core / models / schemas / repositories / services / routes)
mobile/    Expo (React Native)
start-backend.ps1   start-mobile.ps1   start-all.ps1
```

## Brzo pokretanje (Windows / PowerShell)

```powershell
.\start-all.ps1
```
Otvara backend u novom prozoru i pokreće Expo. Ako PowerShell blokira skriptu:
`Set-ExecutionPolicy -Scope Process Bypass`, pa ponovo.

Ili odvojeno:
```powershell
.\start-backend.ps1      # pravi venv, instalira requirements.txt, pokreće API na :8000
.\start-mobile.ps1       # nađe IP računara, postavi REACT_NATIVE_PACKAGER_HOSTNAME i API adresu, pokrene Expo Go
.\start-mobile.ps1 -Ip 192.168.1.20   # ručno zadan IP ako automatski ne nađe pravi
```
Telefon i računar moraju biti na istoj WiFi mreži. Windows firewall mora dozvoliti Python/Node na privatnoj mreži (portovi 8000 i 8081).

## Ručno (ako ne koristiš skripte)

Backend:
```bash
cd backend
python -m venv venv
venv\Scripts\activate            # Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Swagger: http://localhost:8000/docs

Mobilna aplikacija:
```bash
cd mobile
npm install
npx expo install --fix
npx expo start --go --clear
```
Ako aplikacija ne nađe server, prije starta postavi `EXPO_PUBLIC_API_URL=http://IP_RACUNARA:8000`.

## QR kod za ulaz
`python make_qr.py` (u `backend/`) pravi `gym_checkin_qr.png`. Prvi sken je prijava, drugi odjava.

## Struktura backenda
| Sloj | Šta radi |
|---|---|
| `models/` | SQLAlchemy tabele (po jedan fajl po cjelini) |
| `schemas/` | Pydantic ulaz/izlaz |
| `repositories/` | Samo pristup bazi (upiti) |
| `services/` | Poslovna logika (pravila, izračuni), koristi repozitorije |
| `routes/` | HTTP rute, tanke; zovu servise. `routes/dependencies.py` spaja Session, Repository i Service |
| `core/` | Konfiguracija, baza, JWT/bcrypt, greške, auth zavisnosti |

## Šta ima u Fazi 4
- **Vježbe i sprave:** 16 vježbi sa opisom, težinom, grupom mišića i vezom na spravu; filter po grupi mišića.
- **Snimci:** kolona `video_url` (u `exercises` i `equipment`). Za sada su to YouTube pretrage, zamijeni ih konkretnim linkovima na vlastite ili odabrane videe direktno u bazi.
- **Mapa teretane:** podaci o teretani (adresa, radno vrijeme, koordinate), tlocrt sa zonama i spravama po zonama, dugme za otvaranje lokacije u mapama. Koordinate u `gym_info` su probne, upiši prave.
- **Preporuke obroka:** unos podataka (spol, godine, visina, težina, aktivnost, cilj), dnevne kalorije (Mifflin-St Jeor) i prijedlog 4 obroka. Obroci su u tabeli `meals`, lako se dodaju novi. Procjena je okvirna.
- **Praćenje treninga:** serije (ponavljanja × kg), historija treninga i napredak po vježbi.

## DataGrip
New, pa Data Source, pa SQLite, File: `backend/gym.db`. Nastaje pri prvom pokretanju backenda.
Tabele: users, plans, memberships, visits, gym_info, zones, equipment, exercises, meals, user_profiles, workouts, workout_sets.

**Ako si već pokrenuo Fazu 1:** nove tabele se prave same, ali seed podaci (vježbe, obroci, teretana) se dodaju samo kad tabele nisu već popunjene. Najlakše je obrisati `backend/gym.db` i pokrenuti ponovo (gube se test nalozi).

Admin: `admin@gym.com` / `admin123` (promijeni prije stvarne upotrebe).
