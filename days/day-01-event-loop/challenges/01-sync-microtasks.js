// Challenge 01 — Run with: node days/day-01-event-loop/challenges/01-sync-microtasks.js
// First, predict the output without running this file.

console.log("A");

setTimeout(() => console.log("B"), 0);

Promise.resolve().then(() => console.log("C"));

console.log("D");

// Your prediction:
// 1.
// 2.
// 3.
// 4.
//
// Explain why:
