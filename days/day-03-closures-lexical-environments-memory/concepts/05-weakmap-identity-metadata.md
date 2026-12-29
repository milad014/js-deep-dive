# 05 — WeakMap, object identity and metadata

`WeakMap` برای ارتباط metadata با object identity مناسب است، وقتی نمی‌خواهید خود association به‌تنهایی key را زنده نگه دارد. WeakMap قابل enumerate نیست؛ این محدودیت عمدی است.

```js
const metadata = new WeakMap();
const node = {};
metadata.set(node, { measuredAt: Date.now() });
console.log(metadata.get(node));
console.log(metadata.get({})); // undefined: different identity
```

Objectهای structurally equal کلید یکسان نیستند. Function نیز object است و می‌تواند key باشد؛ primitive نمی‌تواند key باشد.

WeakMap تضمین نمی‌کند object حتماً یا فوراً collect شود؛ GC nondeterministic است. از `FinalizationRegistry` برای منطق حیاتی cleanup یا تست قطعی استفاده نکنید.

**Senior frontend:** metadata مربوط به DOM node، instanceهای editor و objectهای third-party را بدون افزودن property به object نگه دارید. اگر به enumeration یا deterministic disposal نیاز دارید، WeakMap به‌تنهایی ابزار مناسبی نیست.

**تمرین:** دو object هم‌شکل، یک frozen object و یک function را تست کنید.
