# Worldforge — Station 07

Experimental programmable 3D worlds: a deterministic scene generator, real Gaussian splats via Three.js and Spark, an offline Canvas2D preview, and a screenshot/critique pipeline. The first scene depicts an abandoned railway signal station reclaimed by nature. No prebuilt assets are needed.

## Run

Use Node.js 22.12+ and npm. If you use Nix, run `nix develop` with flakes enabled to get both. Spark also requires a WebGL2-capable browser.

    npm ci
    npm run dev

Open the printed URL. Drag to orbit and scroll to zoom. Change the seed or foliage density and regenerate. The offline preview is the default; select **Use Spark 3DGS** for true Gaussian splatting. ASCII view works in the offline preview only. The offline preview can also run without dependencies using `python3 -m http.server 8000`, then visiting http://localhost:8000/. The preview is an approximate projected-and-sorted Gaussian sprite renderer, not a true anisotropic 3DGS implementation. Spark requires Vite and npm dependencies.

To build the static site with Nix, run `nix build`. The build runs the unit tests and writes the site to `result/`. Run `nix flake check` to validate the flake and its build.

## Evaluation

In one terminal run `npm run dev`. In another:

    npx playwright install chromium
    npm run evaluate
    # For software preview only:
    WORLDFORGE_RENDERER=preview npm run evaluate

Results and candidate screenshots are saved in artifacts/. Set SEEDS=421,422,423 to choose candidate seeds. Optionally configure VISION_API_KEY, VISION_MODEL, and VISION_BASE_URL (an OpenAI-compatible vision endpoint) to generate a critique of each screenshot. The tool does not automatically rewrite code or select a winning candidate. Never commit API keys. Review provider charges and privacy before enabling remote evaluation.

## Architecture

- src/world.js: deterministic renderer-independent splat generation and scene anchors.
- src/preview.js: interactive offline Canvas2D renderer.
- src/spark.js: true 3D Gaussian splatting with Spark and Three.js.
- src/main.js: UI, renderer switching, ASCII preview.
- tools/evaluate.mjs: screenshot and optional vision critique pipeline.
- tests/world.test.js: deterministic generation and splat validity tests.

## Research direction

Introduce a versioned world DSL, semantic geometry constraints, multi-view visual metrics, and a loop in which an agent proposes patches and the evaluator compares them. Add collision meshes and gameplay. Keep world generation, rendering and evaluation separate so scenes remain editable and reproducible.

## Limitations

Original proof of concept, not Eddie Lee's source or an exact reproduction of the recording. The Spark runtime and optional external vision API have not been tested in this environment. The preview and generation tests can be verified locally without npm dependencies. No physics or gameplay yet.

## References

- [Spark quick start](https://sparkjs.dev/docs/)
- [Procedural splats](https://sparkjs.dev/docs/procedural-splats/)
- [Three.js](https://threejs.org/)
