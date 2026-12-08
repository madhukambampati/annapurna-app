# Technical references

- HTTP method, status and response semantics are defined in [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html).
- Use the official [Docker build cache guidance](https://docs.docker.com/build/cache/) for image layers.
- Check the [Kubernetes node controller](https://kubernetes.io/docs/concepts/architecture/nodes/#node-controller) and
  [taint-based evictions](https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/) for production node behavior and defaults.
- See [Cloudflare Pages](https://developers.cloudflare.com/pages/) for hosting and
  [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/) for aggregate metrics.
- Optional local inference evaluation candidates are [WebLLM](https://webllm.mlc.ai/docs/),
  [Transformers.js](https://huggingface.co/docs/transformers.js/index) and
  [ONNX Runtime Web](https://onnxruntime.ai/docs/get-started/with-javascript/web.html).

- Playwright's retrying assertions observe asynchronous UI state. Test retries
  classify a test that fails first and later passes as flaky. The checkout
  exercise models that distinction with fixed timing data.
  [Assertions](https://playwright.dev/docs/test-assertions) · [Retries](https://playwright.dev/docs/test-retries)
- Canary progression uses traffic weights and analysis gates in the model.
  Production controllers have configurable sample policies, rollback behavior
  and multiple metrics. [Argo Rollouts canary](https://argo-rollouts.readthedocs.io/en/stable/features/canary/) ·
  [Analysis](https://argo-rollouts.readthedocs.io/en/stable/features/analysis/)

- Kubernetes distinguishes scheduling, image download, process startup,
  readiness and service endpoint selection. The rollout lab uses fixed
  examples for each stage. [Pod lifecycle](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/) ·
  [Container images](https://kubernetes.io/docs/concepts/containers/images/) ·
  [Probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/) ·
  [Resource scheduling](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#how-pods-with-resource-requests-are-scheduled) ·
  [Service debugging](https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/)
