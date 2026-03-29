# Contributing to DecisionBoard

Thanks for taking an interest in improving DecisionBoard.

The project is still evolving, so the most helpful contributions are usually focused, practical improvements that make the product more useful as a local-first decision review tool.

## Before you start

- Read the README for the current product direction
- Check open issues before starting large work
- Prefer small, focused pull requests over broad refactors

## Good contribution areas

- Better review presets and structured decision templates
- Higher-quality report generation and memo formatting
- Evidence-aware workflows and document grounding
- Local persistence improvements
- Export and sharing improvements
- Evaluation, testing, and reliability
- UI polish that improves clarity, not just decoration

## Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Before opening a pull request, run:

```bash
npm run lint
npm run build
```

## Pull request guidelines

- Explain the problem you are solving
- Keep changes scoped where possible
- Avoid unrelated cleanup in the same PR
- Include screenshots or short notes for UI changes
- Mention any tradeoffs or follow-up work clearly

## Product direction

DecisionBoard is not trying to be a generic “AI agents chat” demo.

The project is moving toward:

- structured decision briefs
- review workflows that feel practical
- memo-style outputs
- local-first privacy
- reusable and explainable decision support

Contributions that support that direction are the best fit.
