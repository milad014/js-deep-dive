# 02 — Factory functions and private state

هر بار اجرای factory یک invocation context و bindingهای تازه می‌سازد. برگرداندن چند تابع که به یک binding دسترسی دارند، راهی ساده برای encapsulation است.

```js
function createCounter(initial = 0) {
  let count = initial;
  return { increment: () => ++count, value: () => count };
}
const a = createCounter();
const b = createCounter(10);
a.increment();
console.log(a.value(), b.value()); // 1 10
```

این state نه از بیرون قابل دسترسی مستقیم است و نه بین instanceها مشترک. TypeScript می‌تواند contract را مشخص کند، اما private بودن واقعی از عدم expose کردن binding حاصل می‌شود:

```ts
type Counter = Readonly<{ increment(step?: number): number; value(): number }>;
```

**Trade-off:** factory closureها برای تعداد زیاد instance ممکن است functionهای جداگانه بسازند؛ class prototype می‌تواند methodها را share کند. انتخاب را بر اساس نیاز به state خصوصی، تعداد instance و ergonomics انجام دهید، نه شعار.

**تمرین:** دو counter با initial یکسان بسازید؛ mutation یکی نباید دیگری را تغییر دهد. `NaN` و `Infinity` را reject کنید.
