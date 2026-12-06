# Security

The static build generates a restrictive CSP and frame, permission and
referrer headers. The analytics-enabled build permits Cloudflare's documented
script URL while keeping reports same-origin. Default builds permit only
same-origin scripts. No credentials are required in the client.

Content is rendered as text. Imported progress data must pass size, schema,
version and identifier checks. Simulations run on fixed structures without
eval, live shell or host access. Imported values never become commands.

Run dependency audits, CSP browser tests and synthetic-marker network
checks before release. Any future code execution requires an isolated sandbox,
no app storage or unrelated file access, a bounded runtime and its own tests.
