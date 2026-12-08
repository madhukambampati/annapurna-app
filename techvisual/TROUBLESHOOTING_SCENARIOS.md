# Production troubleshooting scenarios

**Checkout total regression** is live at
`/troubleshooting/checkout-total-regression`. It uses a simulated retailer's
staging release workflow, fixed synthetic logs and metrics, optional progressive
hints, diagnosis grading, candidate changes, validation and prevention notes.
The 500-cent expected subtotal is compared with the 350-cent broken result.

Next, use the existing Kubernetes model to teach node failure investigation,
then introduce CrashLoopBackOff with events, previous container logs,
configuration, mitigation and permanent recovery. The remaining requested
incident catalogue is planned.

**Kubernetes node outage** is available at
`/troubleshooting/kubernetes-node-outage`. The browser-only mock terminal
supports three read commands over the existing state machine. Learners can
observe capacity loss, advance the heartbeat window, inspect the NotReady
event, and restore the node. The model shortens eviction for learning.

**Flaky checkout test** is available at
`/troubleshooting/flaky-checkout-test`. Reproduce intermittent CI failures
from a fixed-time assertion, identify the evidence of an early read, and
verify that a readiness-aware test catches a real pricing defect. The
linked Playwright specification runs against a separate timer-driven UI
fixture.

**Canary promotion and rollback** is available at `/labs/canary-deployment`.
A low-weight candidate regression produces 5% candidate errors and 0.44%
overall errors. Advance only after a passing version-specific sample,
observe the full-exposure window, and return traffic to stable on failure.
The simulated release targets fixed weights and fixed sample counts.
