# 03 — `call`, `apply` و argument forwarding

`call(receiver, a, b)` آرگومان‌ها را positional می‌گیرد؛ `apply(receiver, arrayLike)` یک array-like را به فهرست آرگومان تبدیل می‌کند. هر دو همان تابع را با receiver مشخص فراخوانی می‌کنند.

```js
function total(tax, fee) { return this.price * (1 + tax) + fee; }
const item = { price: 100 };
total.call(item, .2, 5);       // 125
total.apply(item, [.2, 5]);   // 125
```

در کد مدرن برای spread معمولاً `fn.call(receiver, ...args)` خواناتر است. `apply` هنوز برای APIهای array-like و فهم semantics مهم است.

**Senior frontend:** wrapperهای instrumentation، retry و tracing باید `this` و تمام آرگومان‌ها را حفظ کنند؛ `(...args) => fn(...args)` الزاماً receiver اصلی را حفظ نمی‌کند.

**TypeScript:** از generic tuple برای حفظ آرگومان‌ها استفاده کن؛ صرفاً `any[]` باعث از دست رفتن ارتباط ورودی/خروجی می‌شود.

**تمرین:** wrapperای بنویس که `fn` را با همان receiver و arguments اجرا کند و خطا را بدون تغییر دوباره throw کند.
