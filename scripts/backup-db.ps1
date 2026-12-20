# CodeArena PostgreSQL Backup Script (PowerShell)
param(
  [string]$OutDir = "backups",
  [string]$Container = "codearena-postgres",
  [string]$DbUser = "codearena",
  [string]$DbName = "codearena"
)

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$outFile = Join-Path $OutDir "codearena_${timestamp}.dump"

docker exec -t $Container pg_dump -U $DbUser -d $DbName -Fc > $outFile
if ($LASTEXITCODE -ne 0) {
  Write-Error "Backup failed (exit $LASTEXITCODE)"
  exit $LASTEXITCODE
}
Write-Output "Backup written to: $outFile"
