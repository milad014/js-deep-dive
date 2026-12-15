# JavaScript Deep Dive

A hands-on journey through advanced JavaScript, the runtime, the event loop, asynchronous programming, browser APIs, and performance.

The goal is not to memorize outputs. The goal is to **predict, explain, and prove** what JavaScript does.

## Learning format

- 10 carefully designed challenges per day
- Predict the output before running the code
- Explain *why* each output happens
- Implement small utilities and runtime experiments
- Write tests with Node's built-in test runner
- Keep your own solutions in a separate branch or local notes

## Roadmap

| Day | Topic | Status |
| --- | --- | --- |
| 01 | Event Loop, execution order, tasks and microtasks | In progress |
| 02 | Execution context, scope chain and hoisting | Published |
| 03 | Closures, lexical environments and memory | Published |
| 04 | this, call, apply, bind and arrow functions | Published |
| 05 | Prototypes, inheritance and property lookup | Published |
| 06 | Promises, chaining and error propagation | Published |
| 07 | async/await and concurrency patterns | Published |
| 08 | Iterators, generators and the iterable protocol | Published |
| 09 | Browser event loop, rendering and Web APIs | Planned |
| 10 | Node.js event loop and libuv | Planned |
| 11 | Memory management, garbage collection and leaks | Planned |
| 12 | Performance, profiling and optimization | Planned |

## Requirements

- Node.js 20+
- npm

## Run the examples

~~~bash
npm install
npm test
npm run day:01
~~~

## How to solve a challenge

1. Read the snippet without running it.
2. Write down the exact output and order.
3. Explain the rule behind every line.
4. Run it with Node.js.
5. If your prediction was wrong, identify the incorrect assumption.
6. Where requested, implement the solution and add tests.

## Repository structure

~~~text
days/       Daily lessons and challenge statements
src/        Your implementation workspace
tests/      Automated tests
examples/   Runnable experiments
solutions/  Solution guidance (kept separate from challenges)
~~~

## Important

Some scheduling details differ between browsers and Node.js. Each challenge states its runtime when that distinction matters. Never generalize a Node-only observation to every JavaScript environment.

Happy debugging!
