# Simulation engine

Simulation modules use pure TypeScript functions and input state. Inspect
the lesson's `sim.ts` and `sim.test.ts` for supported bounds and recovery paths.
The QA incident consumes the orders suite from `api-testing/sim.ts`; retrying
preserves the fault, changing the calculation removes it, and suppressing
coverage fails the release gate.

Use bounded inputs and capped event logs. Use a Worker for heavy local
computation when measurements justify it. Simulations do not execute shell
commands or make requests against real environments.
