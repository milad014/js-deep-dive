# 10 — Challenge Lab و مرور نهایی

این بخش برای تثبیت مفاهیم ۹ بخش قبل است. جواب را قبل از اجرا بنویس و برای هر log دلیل مشخص ارائه کن.

## Challenge 1 — FIFO در microtaskها

```js
console.log('A');
queueMicrotask(() => console.log('B'));
Promise.resolve().then(() => console.log('C'));
console.log('D');
```

## Challenge 2 — Nested scheduling

```js
queueMicrotask(() => {
  console.log('A');
  queueMicrotask(() => console.log('C'));
});
queueMicrotask(() => console.log('B'));
```

## Challenge 3 — Executor و resolve

```js
const promise = new Promise((resolve) => {
  console.log('executor');
  resolve('first');
  console.log('after resolve');
});
promise.then(console.log);
console.log('sync end');
```

## Challenge 4 — Chain و خطا

```js
Promise.resolve(1)
  .then((value) => value + 1)
  .then(() => { throw new Error('boom'); })
  .catch((error) => error.message)
  .then((value) => console.log(value));
```

## Challenge 5 — finally

```js
Promise.resolve('kept')
  .finally(() => 'ignored')
  .then(console.log);
```

توضیح بده اگر callback مربوط به `finally` throw کند چه تغییری رخ می‌دهد.

## Challenge 6 — async continuation

```js
async function task() {
  console.log('inside');
  await 0;
  console.log('continued');
}
task();
Promise.resolve().then(() => console.log('peer'));
console.log('outside');
```

## Challenge 7 — Node-only API

یک فایل Node.js بنویس که `process.nextTick`، `queueMicrotask` و Promise reaction را مقایسه کند. در توضیحت نسخهٔ Node و نوع module (ESM/CommonJS) را ذکر کن.

## Challenge 8 — Timer context

`setTimeout(fn, 0)` و `setImmediate(fn)` را از سطح فایل و از داخل I/O callback مقایسه کن. هیچ‌کدام از مشاهده‌های یک context را به context دیگر تعمیم نده.

## Challenge 9 — Starvation

یک microtask chain محدود بنویس و بعد نسخهٔ yielding آن را پیاده کن. تفاوت فرصت اجرای timer را توضیح بده.

## Challenge 10 — پیاده‌سازی و تست

تابع `traceExecution(label, callback)` را در `src/day-01.js` کامل کن. الزامات:

- قبل از callback، label را با `console.log` ثبت کند.
- مقدار بازگشتی callback را بدون تغییر برگرداند.
- اگر callback خطا داد، همان error را با `console.error` ثبت و همان object را دوباره throw کند.
- callback نامعتبر را با `TypeError` رد کند.
- برای رفتار موفق و خطا تست بنویس؛ تست‌ها نباید به log واقعی وابسته باشند.

## Self-review

برای هر مورد از ۰ تا ۲ امتیاز بده: ۰ = نمی‌توانم، ۱ = با راهنما، ۲ = مستقل.

- می‌توانم stack و run-to-completion را trace کنم.
- می‌توانم microtask queue را بعد از هر callback به‌روزرسانی کنم.
- executor را از Promise reaction تشخیص می‌دهم.
- propagation مقدار و خطا در Promise chain را توضیح می‌دهم.
- تفاوت `queueMicrotask` و `.then()` را می‌دانم.
- `process.nextTick` را با API استاندارد Browser اشتباه نمی‌گیرم.
- زمان‌بندی timer را زمان قطعی اجرا فرض نمی‌کنم.
- continuation مربوط به `await` را trace می‌کنم.
- starvation و راهکار yielding را توضیح می‌دهم.

**قبولی پیشنهادی:** حداقل ۱۵ از ۱۸، به‌علاوهٔ پاس شدن تست‌های پیاده‌سازی.
