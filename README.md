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
cd mobile
npm install
npx expo install --fix
npx expo start --go --clear
