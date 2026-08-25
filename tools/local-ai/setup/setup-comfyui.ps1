param(
  [string]$LocalAiRoot = (Join-Path $env:USERPROFILE "TileCoLocalAI"),
  [string]$CheckpointName = "v1-5-pruned-emaonly.safetensors"
)

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\..")
$ComfyUiPath = Join-Path $LocalAiRoot "ComfyUI"
$modelsPath = Join-Path $LocalAiRoot "models"
$checkpointDirectory = Join-Path $modelsPath "checkpoints"
$outputPath = Join-Path $LocalAiRoot "outputs"
$extraModelPaths = Join-Path $ComfyUiPath "tileco-extra-model-paths.yaml"

New-Item -ItemType Directory -Force -Path $checkpointDirectory, $outputPath | Out-Null

Write-Host "TileCo local image setup"
Write-Host ""
if (Test-Path (Join-Path $ComfyUiPath "ComfyUI\main.py")) {
  Write-Host "Official ComfyUI portable installation found: $ComfyUiPath"
} else {
  Write-Host "ComfyUI portable is not present at: $ComfyUiPath"
  Write-Host "Expected portable structure: ComfyUI\ComfyUI\main.py and ComfyUI\python_embeded\python.exe"
}

$yaml = @"
tileco_local:
  base_path: $($LocalAiRoot.Replace('\', '/'))
  checkpoints: models/checkpoints
"@
Set-Content -Path $extraModelPaths -Value $yaml -Encoding utf8

$modelPath = Join-Path $checkpointDirectory $CheckpointName
$modelIsComplete = (Test-Path $modelPath) -and ($CheckpointName -ne "v1-5-pruned-emaonly.safetensors" -or (Get-Item $modelPath).Length -ge 4000000000)
if ($modelIsComplete) {
  Write-Host "SD 1.5 checkpoint found: $modelPath"
} else {
  Write-Host "Checkpoint needed or still downloading: $modelPath"
}

Write-Host "Project workflow: $projectRoot\tools\local-ai\workflows\tileco-application-sd15.json"
Write-Host "TileCo local output folder: $outputPath"
Write-Host "Model paths configuration: $extraModelPaths"
Write-Host "Next: run tools\local-ai\setup\start-comfyui.ps1 -Background, then corepack pnpm local-ai:check -- --local-only."
