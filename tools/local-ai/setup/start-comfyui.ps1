param(
  [string]$LocalAiRoot = (Join-Path $env:USERPROFILE "TileCoLocalAI"),
  [switch]$Background,
  [switch]$Cpu
)

$ComfyUiPath = Join-Path $LocalAiRoot "ComfyUI"
$main = Join-Path $ComfyUiPath "ComfyUI\main.py"
$python = Join-Path $ComfyUiPath "python_embeded\python.exe"
$extraModelPaths = Join-Path $ComfyUiPath "tileco-extra-model-paths.yaml"

if (-not (Test-Path $main) -or -not (Test-Path $python)) {
  Write-Error "The official ComfyUI portable installation was not found under $ComfyUiPath. Run setup-comfyui.ps1 first."
  exit 1
}

$arguments = @("-s", $main, "--listen", "127.0.0.1", "--port", "8188")
if ($Cpu) { $arguments += "--cpu" } else { $arguments += "--lowvram" }
if (Test-Path $extraModelPaths) { $arguments += @("--extra-model-paths-config", $extraModelPaths) }

if ($Background) {
  $logDirectory = Join-Path $LocalAiRoot "logs"
  New-Item -ItemType Directory -Force -Path $logDirectory | Out-Null
  $stdout = Join-Path $logDirectory "comfyui.stdout.log"
  $stderr = Join-Path $logDirectory "comfyui.stderr.log"
  $process = Start-Process -FilePath $python -ArgumentList $arguments -WorkingDirectory $ComfyUiPath -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr -PassThru
  Write-Host "ComfyUI started in the background (PID $($process.Id)) at http://127.0.0.1:8188."
  exit 0
}

& $python @arguments
