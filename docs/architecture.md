# Architecture

The public package separates the simulation loop from the evaluated assistant.

1. A local profile is read by the planner and responder.
2. The planner emits a structured decision and a bounded state update.
3. The responder turns that decision into one user message.
4. A lightweight validator checks length, forbidden phrases, and configured
   withheld markers.
5. The trace stores user-visible messages and aggregate state, while secrets
   and profile text stay local to the runner.
6. The judge consumes a dialogue trace and returns criterion-level scores.

For private experiments, mount cards at runtime and keep them out of the
repository and image layers. A public deployment should accept only an
OpenAI-compatible endpoint or model identifier from the participant and should
never expose profile files through an HTTP route.

