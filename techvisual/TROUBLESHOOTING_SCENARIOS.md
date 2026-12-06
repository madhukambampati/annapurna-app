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
