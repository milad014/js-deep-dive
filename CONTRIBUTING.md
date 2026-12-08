# Contributing

## Ground rules

- Use modern JavaScript (ES modules).
- Prefer small, focused examples.
- State the runtime: browser or Node.js, and the supported version when relevant.
- Do not rely on unspecified ordering.
- Explain the underlying rule, not just the output.
- Keep challenge statements separate from solutions.

## Adding a daily lesson

Create a directory under `days/day-NN-topic/` with:

- `README.md`: learning goals, concepts and challenges
- `challenges/`: runnable or copyable challenge snippets

Add reusable implementations under `src/` and tests under `tests/`.

## Challenge quality checklist

- [ ] The expected behavior is deterministic in the stated runtime.
- [ ] The challenge tests a meaningful concept.
- [ ] The prompt asks for reasoning, not only output.
- [ ] Edge cases are mentioned where relevant.
- [ ] Any browser/Node distinction is explicit.
