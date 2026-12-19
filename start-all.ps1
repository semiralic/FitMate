# Otvara backend u novom prozoru, pa pokreće Expo u ovom.
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", (Join-Path $PSScriptRoot "start-backend.ps1")
Start-Sleep -Seconds 3
& (Join-Path $PSScriptRoot "start-mobile.ps1")
