# 07 — Timerها و `setImmediate`

**زمان مطالعه:** 25 دقیقه · **Runtime:** Node.js 20+ برای بخش `setImmediate`

## Timer deadline است، نه زمان اجرای تضمین‌شده

`setTimeout(callback, delay)` callback را برای اجرا پس از گذشت حداقل delay واجد شرایط می‌کند؛ به معنی اجرای دقیق در همان میلی‌ثانیه نیست. اجرای stack فعلی، microtaskها، بار سیستم و قواعد host روی زمان واقعی اثر دارند.

```js
const startedAt = performance.now();

setTimeout(() => {
  console.log('elapsed:', Math.round(performance.now() - startedAt));
}, 10);

// کار synchronous طولانی می‌تواند اجرای callback را عقب بیندازد.
```

## `setImmediate` در Node.js

`setImmediate` در Node.js callback را برای مرحلهٔ check زمان‌بندی می‌کند. این API در Browser استاندارد نیست.

مقایسهٔ `setTimeout(fn, 0)` و `setImmediate(fn)` از سطح بالای فایل Node.js نباید با یک ترتیب ثابت آموزش داده شود؛ نتیجه می‌تواند به context و وضعیت event loop وابسته باشد. داخل I/O callback معمولاً `setImmediate` پیش از timer صفر زمان‌بندی‌شده در همان context اجرا می‌شود، اما باید مثال را در runtime مشخص آزمایش کرد.

```js
const fs = require('node:fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
```

## تمرین

1. دو API را چندین بار از سطح بالای فایل اجرا کن و از نتیجهٔ یک بار اجرا قانون نساز.
2. مثال I/O بالا را اجرا کن و علت تفاوت context را توضیح بده.
3. توضیح بده چرا `setTimeout(fn, 0)` ابزار مناسبی برای اندازه‌گیری دقیق زمان نیست.

**معیار تسلط:** تفاوت «زمان آماده شدن callback» و «زمان واقعی اجرای callback» را بفهمی.
