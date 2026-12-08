# ============================================================================
# desktop/build_exe.ps1
# Compila SisteNume en un único ejecutable portable en la raíz: SisteNume.exe
# Embebe index.html, css/* y js/* dentro del .exe usando csc.exe (.NET 4.x)
# ============================================================================
$ErrorActionPreference = "Stop"

$raiz = Split-Path -Parent $PSScriptRoot
$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) {
    throw "No se encontró el compilador C# de .NET Framework en: $csc"
}

$salidaExe = Join-Path $raiz "SisteNume.exe"
$fuenteCs = Join-Path $PSScriptRoot "SisteNumeLauncher.cs"

# Recolectar archivos web de la aplicación para incrustarlos como recursos
$archivosWeb = @(
    "index.html",
    "css\styles.css",
    "assets\favicon.png",
    "assets\icon-512.png",
    "js\core.js",
    "js\teoria.js",
    "js\diagnostico.js",
    "js\laboratorio.js",
    "js\ieee754.js",
    "js\juegos.js",
    "js\qr.js",
    "js\aula.js",
    "js\app.js"
)

$argumentos = @(
    "/nologo",
    "/target:winexe",
    "/optimize+",
    "/out:$salidaExe",
    "/reference:System.Windows.Forms.dll",
    "/reference:System.Drawing.dll",
    "/reference:System.Web.Extensions.dll",
    "/reference:System.IO.Compression.dll",
    "/reference:System.IO.Compression.FileSystem.dll",
    "/reference:System.Xml.dll"
)

foreach ($rel in $archivosWeb) {
    $rutaCompleta = Join-Path $raiz $rel
    if (-not (Test-Path $rutaCompleta)) {
        throw "Falta archivo requerido para compilar: $rutaCompleta"
    }
    $idRecurso = "app/" + ($rel -replace "\\", "/")
    $argumentos += "/resource:$rutaCompleta,$idRecurso"
}

$iconoPath = Join-Path $PSScriptRoot "sistenume.ico"
if (Test-Path $iconoPath) {
    $argumentos += "/win32icon:$iconoPath"
}

$argumentos += $fuenteCs

Write-Host "Compilando SisteNume.exe..." -ForegroundColor Cyan
& $csc @argumentos

if ($LASTEXITCODE -ne 0) {
    throw "Error al compilar SisteNume.exe (código $LASTEXITCODE)."
}

$info = Get-Item $salidaExe
$tamKB = [math]::Round($info.Length / 1KB, 1)
Write-Host "Compilación exitosa: $($info.FullName) ($tamKB KB)" -ForegroundColor Green
