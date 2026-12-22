# Live evaluation

The participant container calls a target model using the participant's OpenAI-compatible Chat Completions API. A trusted operator runs a second container on a machine that holds the private V12 runtime, 50 frozen cards and their event graphs and point caches. The same image is used with different mounts. No research files are built into an image. A standalone client requires an operator connection for real evaluation.

## Data flow

1. The client authenticates on /v1/benchmark and asks for a profile count and a turn cap. A worker accepts one benchmark at a time and samples without replacement. Participants cannot choose a card ID or supply a simulator endpoint.
2. The operator generates the opening and subsequent user messages. Only the current user utterance and ordinal session and turn counters go to the client. The client rebuilds the public conversation and calls the target. The target key and target URL stay on the client.
3. After each target reply, the operator updates trust, alliance, resistance, concealment, affect intensity and hope, checks termination and generates the next message if appropriate. Each session starts with fresh state.
4. The operator segments the completed session by event focus and grades it with the V12 judge. It validates all eight TES items per segment and both reply ratings. The interface exposes cumulative aggregate scores, completed counts and session lengths. Temporary worker data is kept in tmpfs in local Docker mode.
5. The client writes progress.json after each completed profile and scores.json only after all requested profiles finish. A new run uses a new output directory. No automatic resumption. Failures must not be interpreted as zero scores.

## Scoring

Each profile contributes one session in a run. Retention and BAO use the requested horizon as denominator and are percentages. Slope/T is the OLS trend in six-dimensional state health per turn, zero for a single turn. RRV is the percentage of ruptures repaired on a triggering dimension within five turns. Profiles without ruptures are omitted from the RRV average. If none contribute it is null. TES averages eight item scores then segments. VPC and Boundary average over replies. All seven metrics are averaged across profiles. Use a 120-turn cap for paper-scale horizon metrics. A single run is not the paper's three-repeat leaderboard.

## Scope and privacy

The target sees information naturally disclosed in dialogue and could retain it. The operator's configured simulation provider processes private context and the judge receives a brief profile and conversation. Use approved endpoints and review their retention settings. Do not distribute card files, operator credentials, runtime caches or worker snapshots. Docker administrators on the worker machine must be trusted. A local test does not protect against administrators with access to its host. Do not expose the worker directly to the Internet.

The public prompt directory contains the static templates used by the operator, checked against its installed runtime at startup. Rendered prompts include private information and are excluded. The legacy simulate / judge CLI examples use a small synthetic harness and a separate four-criterion example rubric.
