# 07 — Async closures and once-only operations

در wrapper ناهمگام، closure می‌تواند Promise جاری و نتیجه‌ی نهایی را بین callerها share کند. تفاوت «Promiseهای هم‌نتیجه» با «همان Promise object» مهم است.

```js
function onceAsync(fn) {
  let promise;
  return function (...args) {
    if (!promise) promise = Promise.resolve().then(() => fn.apply(this, args));
    return promise;
  };
}
```

استفاده از `Promise.resolve().then(...)` اجرای `fn` را به microtask می‌برد و sync throw را به rejection تبدیل می‌کند. این نمونه rejection را هم cache می‌کند؛ retry policy متفاوت نیاز به state machine صریح دارد. مقدار `promise` باید قبل از اجرای fn ثبت شود تا reentrancy بتواند همان Promise را ببیند.

**TypeScript:** generic wrapper باید نوع Promise و `this` را با دقت مدل کند؛ `unknown` امن‌تر از `any` است، اما type signature نمی‌تواند رفتار reentrancy را تضمین کند.

**تمرین:** assert کنید دو فراخوانی هم‌زمان دقیقاً یک Promise object می‌دهند؛ rejection policy را مستند کنید.
