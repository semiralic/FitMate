# Pokreće Expo sa ispravnom IP adresom računara (isti WiFi kao telefon).
# Pokretanje:  .\start-mobile.ps1            (automatski nađe IP)
#              .\start-mobile.ps1 -Ip 192.168.1.20   (ručno)
param(
    [string]$Ip,
    [int]$ApiPort = 8000
)

function Get-LanIp {
    # 1) Wi-Fi adapter
    $wifi = Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi" -ErrorAction SilentlyContinue |
        Where-Object { $_.IPAddress -notlike "169.254.*" } | Select-Object -First 1
    if ($wifi) { return $wifi.IPAddress }

    # 2) bilo koji adapter koji ima default gateway (Ethernet, ...), bez virtuelnih
    $cfg = Get-NetIPConfiguration |
        Where-Object { $_.IPv4DefaultGateway -and $_.IPv4Address -and $_.InterfaceAlias -notmatch "vEthernet|VirtualBox|VMware|WSL|Hyper-V|Loopback" } |
        Select-Object -First 1
    if ($cfg) { return $cfg.IPv4Address.IPAddress }
    return $null
}

if (-not $Ip) { $Ip = Get-LanIp }
if (-not $Ip) {
    Write-Host "Nisam uspio naći IP adresu. Pokreni ponovo sa: .\start-mobile.ps1 -Ip 192.168.x.x" -ForegroundColor Red
    exit 1
}

Write-Host "IP računara: $Ip" -ForegroundColor Green
Write-Host "API adresa:  http://${Ip}:$ApiPort" -ForegroundColor Green

$env:REACT_NATIVE_PACKAGER_HOSTNAME = $Ip
$env:EXPO_PUBLIC_API_URL = "http://${Ip}:$ApiPort"

Set-Location (Join-Path $PSScriptRoot "mobile")
if (-not (Test-Path "node_modules")) {
    Write-Host "Prvo pokretanje: npm install..." -ForegroundColor Yellow
    npm install
    npx expo install --fix
}
npx expo start --go --clear
