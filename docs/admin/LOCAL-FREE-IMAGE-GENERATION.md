# Local free application-image generation

TileCo can generate product application inspiration locally without a paid image API. The default provider is **ComfyUI** running on this Windows computer. It is configured for a GTX 1650 with 4 GB VRAM: Stable Diffusion 1.5, `--lowvram`, 768×512 generation, then a lightweight local resize and WebP conversion.

Generated scenes are always labelled as application inspiration on the public website. They are not represented as verified installations.

## One-time setup

1. Install the official ComfyUI portable package under `%USERPROFILE%\TileCoLocalAI\ComfyUI\`. It remains outside the TileCo project.
2. Place the licensed SD 1.5 checkpoint at `%USERPROFILE%\TileCoLocalAI\models\checkpoints\v1-5-pruned-emaonly.safetensors`.
3. Copy the local-image variables from `.env.example` into `.env.local`. Leave `IMAGE_PROVIDER=comfyui`.
4. Run `tools\local-ai\setup\setup-comfyui.ps1` to validate the portable installation and prepare its external model-path configuration.

The TileCo workflow is at `tools/local-ai/workflows/tileco-application-sd15.json`. It is a baseline image-to-image workflow using the exact local SKU sample; it uses common ComfyUI nodes only and does not require ControlNet, FLUX, SDXL, or an AI upscaler.

## Everyday use

Start ComfyUI from its portable Python runtime:

```powershell
tools\local-ai\setup\start-comfyui.ps1 -Background
```

In a separate PowerShell window, verify readiness:

```powershell
corepack pnpm local-ai:check -- --local-only
```

Plan Raphael Cream without generating anything:

```powershell
corepack pnpm generate:applications -- --sku raphael-cream --dry-run
```

Only after the healthcheck passes and you are ready to create the two scenes:

```powershell
corepack pnpm generate:applications -- --sku raphael-cream --execute --local-only
```

The generated local WebP files are stored in `%USERPROFILE%\TileCoLocalAI\outputs\`, outside Git. The `--local-only` option never contacts Supabase, writes database rows, or updates the public website.

## Environment variables

```text
IMAGE_PROVIDER=comfyui
COMFYUI_BASE_URL=http://127.0.0.1:8188
COMFYUI_WORKFLOW_PATH=tools/local-ai/workflows/tileco-application-sd15.json
COMFYUI_INSTALL_PATH=C:\\Users\\YOUR_WINDOWS_USER\\TileCoLocalAI\\ComfyUI
COMFYUI_MODEL_DIRECTORY=C:\\Users\\YOUR_WINDOWS_USER\\TileCoLocalAI\\models
COMFYUI_OUTPUT_DIR=C:\\Users\\YOUR_WINDOWS_USER\\TileCoLocalAI\\outputs
COMFYUI_CHECKPOINT_NAME=v1-5-pruned-emaonly.safetensors
```

`OPENAI_API_KEY` is not required for ComfyUI. It is optional only when deliberately switching to `IMAGE_PROVIDER=openai`.

## If a GTX 1650 runs out of memory

Keep the `--lowvram` launch option. The included workflow uses 768×512, 22 steps, Euler sampling, and no heavy extensions. Close other GPU-heavy programs first. If a checkpoint still does not fit, use a lighter SD 1.5 checkpoint rather than increasing resolution or adding SDXL/FLUX/ControlNet.

## Troubleshooting

- **ComfyUI unavailable:** start it with `start-comfyui.ps1 -Background`; the healthcheck should then pass `http://127.0.0.1:8188`.
- **Checkpoint unavailable:** check the filename under `%USERPROFILE%\TileCoLocalAI\models\checkpoints\` and set `COMFYUI_CHECKPOINT_NAME` to match exactly.
- **Workflow error:** use the visible ComfyUI window to see its error, then rerun the healthcheck. The pipeline never creates a database image row before a successful upload.
- **Existing application image:** TileCo skips it by default. `--force` requires `--execute` and is reserved for intentional regeneration.
