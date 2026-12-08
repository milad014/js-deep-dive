// Node.js scheduling playground.
// Run: npm run day:01
// Try changing the order and predicting the result first.

console.log("script: start");

setTimeout(() => {
  console.log("timeout");

  setImmediate(() => {
    console.log("immediate inside timeout");
  });
}, 0);

setImmediate(() => {
  console.log("immediate");
});

Promise.resolve().then(() => {
  console.log("promise microtask");
});

queueMicrotask(() => {
  console.log("queueMicrotask");
});

process.nextTick(() => {
  console.log("nextTick");
});

console.log("script: end");

// Note: Node.js scheduling has host-specific phases and ordering nuances.
// In particular, do not treat setTimeout(0) vs setImmediate as universally fixed.
