# On-device AI evaluation

TechVisual currently ships deterministic simulations. The AI workplace lab
scores evidence coverage against a synthetic handbook, and the agentic lab
uses a scripted tool trace. Neither loads model weights or contacts an
inference service.

| Candidate | Fit | Constraint to validate |
| --- | --- | --- |
| Transformers.js | First prototype for feature extraction in a Worker | Quantized ONNX variant, initial download size, cold and warm latency |
| ONNX Runtime Web | Lower-level fine control of a pinned graph and dtype | WASM baseline, WebGPU adapter and operator coverage, runtime binary size |
| WebLLM | Later experiment for browser text generation | WebGPU availability, weight download, memory, cancellation, output quality |
| WebAssembly | Baseline CPU execution for lightweight feature extraction | Mobile latency and peak memory. Test single-thread fallback. |
| WebGPU | Optional accelerator | Check for a usable adapter then test memory and fallback on actual devices. |

Start with a small embedding model. The upstream all-MiniLM-L6-v2 model
card lists Apache-2.0. Verify the license, upstream notices, revision,
quantized derivative and conversion tooling before distribution. Pin the
weights and record file sizes before offering an explicit download button.
Do not bundle model assets in the offline lesson snapshot. Consider a
verified free public artifact source, with no paid storage or inference.

Use the same held-out synthetic handbook questions for both the existing
retrieval simulation and a model prototype. Report cold install bytes,
startup time, warm query latency, recall of all required sources, irrelevant
matches, memory and mobile failure behavior. Verify local-only behavior by
blocking the network after the download and checking request logs for test
markers. Provide cancel and cache eviction controls. Treat text as untrusted
data and give optional inference no tool permissions.

This is a documentation-based comparison. No model performance benchmark
or compatibility result has been measured.

[WebLLM](https://webllm.mlc.ai/docs/) · [Transformers.js](https://huggingface.co/docs/transformers.js/index) · [ONNX Runtime Web](https://onnxruntime.ai/docs/get-started/with-javascript/web.html) · [Model card](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)
