# Pokreće FastAPI backend (pravi venv i instalira requirements.txt ako treba).
Set-Location (Join-Path $PSScriptRoot "backend")

if (-not (Test-Path "venv")) {
    Write-Host "Pravim virtualno okruženje i instaliram zavisnosti..." -ForegroundColor Yellow
    py -m venv venv
    & .\venv\Scripts\python.exe -m pip install --upgrade pip
    & .\venv\Scripts\python.exe -m pip install -r requirements.txt
}
if (-not (Test-Path "gym_checkin_qr.png")) { & .\venv\Scripts\python.exe make_qr.py }

& .\venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
