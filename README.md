# DecisionBoard

DecisionBoard is an open-source, local-first AI decision review system.

Most AI tools give you one polished answer.
DecisionBoard helps you pressure-test a real decision and turn it into a memo.

You define:

- the decision
- the realistic options
- the constraints
- the success criteria

Then DecisionBoard runs a structured multi-agent review and returns:

- a recommendation
- key risks
- missing data
- next steps

It is built for decisions that are messy, sensitive, or high-stakes: pricing changes, roadmap bets, hiring choices, architecture reviews, founder tradeoffs, and strategy questions.

## Why use this?

DecisionBoard is useful when asking one model the same question five different ways is not enough.

Instead of:

`prompt -> answer`

the workflow is:

`decision brief -> structured review -> decision memo`

That makes it more useful for founders, operators, product teams, and engineers who want better decision quality, not just faster output.

## Who it is for

- Founders and co-founders discussing strategy, hiring, pricing, or product tradeoffs
- Product teams pressure-testing roadmap or launch decisions
- Engineering teams reviewing technical bets and architecture choices
- Operators who want clearer decisions with explicit risks and next steps
- Builders exploring structured AI workflows beyond generic chat interfaces

## Preview

Decision brief

![Decision brief preview](./docs/preview-decision-brief.svg)

Decision memo

![Decision memo preview](./docs/preview-decision-memo.svg)

## What it does

- Structured decision intake with options, constraints, and success criteria
- Multi-agent review panel with distinct perspectives
- Three-round review flow: initial position, pressure test, final position
- Memo-style output with recommendation, risks, missing data, and next steps
- Local persistence in `.decisionboard-data/`
- Private share-token access for live reviews and shared memos
- BYO model provider via Anthropic or OpenAI

## Quick Start

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd decisionboard
```

If you have not renamed the GitHub repository yet, replace `<your-repo-url>` with the current repository URL.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure your API key

```bash
cp .env.example .env.local
```

Set one of the following in `.env.local`:

```bash
ANTHROPIC_API_KEY=...
```

or

```bash
OPENAI_API_KEY=...
```

### 4. Start the app

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Local-first behavior

- Review data is stored locally in `.decisionboard-data/`
- Shared review URLs require the simulation token
- The current architecture is optimized for local use and single-process self-hosting
- The server enforces request limits to reduce accidental or abusive token spend

## Example use cases

- Pricing review
- Product strategy review
- Hiring decision review
- Architecture review
- Market expansion review
- Founder/co-founder tradeoff review

## Product direction

DecisionBoard is intentionally moving away from “AI agents debating” as the product story.

The stronger direction is:

- clearer decision briefs
- more useful memo outputs
- reusable review workflows
- better evidence and collaboration over time

This repository is the local-first open-source core for that direction.

## Where to contribute

DecisionBoard is especially open to contributions in:

- stronger decision-review presets
- better memo/report quality
- evidence-grounded reviews
- exports and integrations
- evaluation and test coverage
- onboarding and UI clarity

If you want to contribute, start with [CONTRIBUTING.md](./CONTRIBUTING.md).

Good first contribution areas:

- add new review templates
- improve report formatting
- add export options
- expand tests
- improve docs
- refine empty states and onboarding flow

## Roadmap

Near-term areas we want to improve:

- more reusable review workflows and presets
- better report quality and consistency
- stronger export and sharing flows
- evidence-aware reviews using uploaded context
- better evaluation and testing
- collaboration features that still respect the local-first model

## Tech stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- Anthropic SDK
- OpenAI SDK
- Server-Sent Events
- Vitest

## Project structure

```text
decisionboard/
├── app/
├── components/
├── docs/
├── hooks/
├── lib/
├── tests/
├── .env.example
├── .decisionboard-data/      # generated locally, gitignored
├── CONTRIBUTING.md
├── SECURITY.md
└── LICENSE
```

## Open-source status

DecisionBoard is ready to publish as a local-first open-source product.

It is strongest today as:

- a usable OSS tool
- a strong founder/agency artifact
- a base for more specialized decision-review workflows

It is not positioned as a fully hardened hosted SaaS product, and the README is intentionally honest about that.

## License

MIT. See [LICENSE](./LICENSE).
