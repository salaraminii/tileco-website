$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\..")
Push-Location $projectRoot
try {
  corepack pnpm local-ai:check -- --local-only
} finally {
  Pop-Location
}
