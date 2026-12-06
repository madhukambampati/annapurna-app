# Lesson schema

`src/content/schema.ts` and `validate.ts` describe the current per-language
JSON. A lesson has review metadata, title, description, analogy, technical
explanation, experiment and failure intros, five interview items, and strings
used by the diagram and simulator. The build and tests exercise integrity and
translation key parity. Content renders as React text.

Extend the schema in stages. Add linked prerequisite IDs, duration and
objectives first, then references, configuration, workplace context,
assignments and versioned quiz items. Validate references against the registry
and test prerequisite cycles. Use publication checks to require the complete
schema once each existing lesson is migrated.
