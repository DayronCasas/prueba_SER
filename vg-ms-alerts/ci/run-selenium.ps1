$ErrorActionPreference = 'Stop'
$projectDir = Split-Path -Parent $PSScriptRoot
$composeFile = Join-Path $PSScriptRoot 'compose.selenium.yml'
$composeProject = "alerts-selenium-$PID"
$started = $false
$result = 1

$toolsDir = Join-Path $projectDir '.portable-tools'
$jdkDir = Join-Path $toolsDir 'jdk-17'
$mavenDir = Join-Path $toolsDir 'maven-3.9.15'

function Install-PortableZip($url, $checksum, $algorithm, $destination, $expectedFile) {
    $tempDir = Join-Path $toolsDir ("download-" + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null
    try {
        $zip = Join-Path $tempDir 'package.zip'
        Write-Host "Descargando $url"
        Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing
        if ((Get-FileHash -LiteralPath $zip -Algorithm $algorithm).Hash -ne $checksum.Trim()) {
            throw 'La suma de verificacion no coincide; descarga cancelada.'
        }
        $extract = Join-Path $tempDir 'extracted'
        Expand-Archive -LiteralPath $zip -DestinationPath $extract
        $matches = @(Get-ChildItem -LiteralPath $extract -Directory | Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName $expectedFile) })
        if ($matches.Count -ne 1) { throw "El archivo descargado no contiene $expectedFile." }
        Move-Item -LiteralPath $matches[0].FullName -Destination $destination
    } finally {
        if (Test-Path -LiteralPath $tempDir) { Remove-Item -LiteralPath $tempDir -Recurse -Force }
    }
}

function Initialize-PortableTools {
    New-Item -ItemType Directory -Path $toolsDir -Force | Out-Null
    if (-not (Test-Path -LiteralPath (Join-Path $jdkDir 'bin\javac.exe'))) {
        if (Test-Path -LiteralPath $jdkDir) { throw "JDK portable incompleto en $jdkDir. Elimina esa carpeta y vuelve a ejecutar." }
        $architecture = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
        if ($architecture -ne 'AMD64') { throw 'La descarga automatica del JDK requiere Windows x64. La arquitectura detectada no es compatible.' }
        $metadata = Invoke-RestMethod -Uri 'https://api.adoptium.net/v3/assets/latest/17/hotspot?architecture=x64&image_type=jdk&os=windows&vendor=eclipse' -UseBasicParsing
        $package = @($metadata)[0].binary.package
        if (-not $package.link -or -not $package.checksum) { throw 'No se pudo obtener la descarga verificada del JDK de Adoptium.' }
        Install-PortableZip $package.link $package.checksum 'SHA256' $jdkDir 'bin\javac.exe'
    }
    if (-not (Test-Path -LiteralPath (Join-Path $mavenDir 'bin\mvn.cmd'))) {
        if (Test-Path -LiteralPath $mavenDir) { throw "Maven portable incompleto en $mavenDir. Elimina esa carpeta y vuelve a ejecutar." }
        $url = 'https://archive.apache.org/dist/maven/maven-3/3.9.15/binaries/apache-maven-3.9.15-bin.zip'
        $checksum = (Invoke-WebRequest -Uri "$url.sha512" -UseBasicParsing).Content.Trim().Split(' ')[0]
        Install-PortableZip $url $checksum 'SHA512' $mavenDir 'bin\mvn.cmd'
    }
    $env:JAVA_HOME = $jdkDir
    $env:PATH = (Join-Path $jdkDir 'bin') + [IO.Path]::PathSeparator + $env:PATH
    & (Join-Path $jdkDir 'bin\java.exe') -version
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo ejecutar el JDK portable.' }
    & (Join-Path $mavenDir 'bin\mvn.cmd') -version
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo ejecutar Maven portable.' }
}

try {
    Set-Location -LiteralPath $projectDir
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        throw 'Docker no esta instalado o no esta disponible en PATH. Instala Docker Desktop y vuelve a intentar.'
    }
    $ErrorActionPreference = 'Continue'
    & docker info --format '{{.ServerVersion}}' 2>&1 | Out-Null
    $dockerInfoExit = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    if ($dockerInfoExit -ne 0) { throw 'Docker Desktop no esta iniciado. Inicialo y vuelve a intentar.' }
    $ErrorActionPreference = 'Continue'
    & docker compose version 2>&1 | Out-Null
    $composeVersionExit = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    if ($composeVersionExit -ne 0) { throw 'Docker Compose no esta disponible. Actualiza Docker Desktop.' }
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Initialize-PortableTools
    Write-Host 'Docker, Java 17 y Maven portables disponibles.'
    Write-Host 'Construyendo alerts e iniciando MongoDB y Selenium...'
    $started = $true
    & docker compose -p $composeProject -f $composeFile up -d --build
    if ($LASTEXITCODE -ne 0) { throw 'No se pudieron iniciar los servicios de prueba.' }

    $deadline = (Get-Date).AddMinutes(3)
    $ready = $false
    while ((Get-Date) -lt $deadline) {
        try {
            $app = Invoke-RestMethod -Uri 'http://127.0.0.1:19006/api/v1/health-checks' -TimeoutSec 3
            $browser = Invoke-RestMethod -Uri 'http://127.0.0.1:4444/status' -TimeoutSec 3
            if ($app.status -eq 'UP' -and $browser.value.ready -eq $true) { $ready = $true; break }
        } catch { }
        Start-Sleep -Seconds 2
    }
    if (-not $ready) {
        & docker compose -p $composeProject -f $composeFile logs --tail 80
        throw 'Alerts o Selenium no respondieron. Comprueba que los puertos 19006 y 4444 esten disponibles.'
    }
    Write-Host 'Ejecutando pruebas con Java 17, Maven y Selenium...'
    & (Join-Path $mavenDir 'bin\mvn.cmd') -B -Pselenium verify `
        '-Dalerts.baseUrl=http://host.docker.internal:19006' '-Dselenium.remoteUrl=http://localhost:4444'
    if ($LASTEXITCODE -ne 0) { throw 'Las pruebas fallaron. Revisa los mensajes y target\failsafe-reports.' }
    Write-Host 'Pruebas completadas. Reportes: target\failsafe-reports y target\site\jacoco.'
    $result = 0
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
} finally {
    if ($started) {
        Write-Host 'Deteniendo los servicios de esta ejecucion...'
        & docker compose -p $composeProject -f $composeFile down
        if ($LASTEXITCODE -ne 0) { Write-Warning 'No se pudieron detener todos los servicios de esta ejecucion.'; $result = 1 }
    }
}
exit $result
