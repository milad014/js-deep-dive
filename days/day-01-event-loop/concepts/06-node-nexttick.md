# 06 — Node.js: `process.nextTick` و صف‌های microtask

**زمان مطالعه:** 25 دقیقه · **Runtime:** Node.js 20+

`process.nextTick()` یک API اختصاصی Node.js است و در Browser وجود ندارد. callbackهای آن در سازوکار next-tick queue پردازش می‌شوند؛ این صف را نباید بدون قید و شرط با microtask queue استاندارد یکی دانست.

در Node.js، در مرزهای مشخصی از اجرای JavaScript، callbackهای `process.nextTick` پیش از ادامهٔ پردازش microtaskهای Promise/`queueMicrotask` تخلیه می‌شوند. جزئیات درون callbackها و contextهای مختلف می‌تواند ظریف باشد؛ برای نتیجهٔ قابل اتکا، نسخهٔ Node و محل زمان‌بندی را مشخص کن.

## مثال پایه

```js
console.log('sync');

Promise.resolve().then(() => console.log('promise microtask'));
queueMicrotask(() => console.log('queueMicrotask'));
process.nextTick(() => console.log('nextTick'));

console.log('sync end');
```

در اجرای معمول Node.js، ابتدا دو log همگام، سپس `nextTick` و بعد microtaskهای Promise و `queueMicrotask` دیده می‌شوند. ترتیب دو microtask آخر تابع ترتیب enqueue شدن آن‌هاست.

## هشدار

در ESM و CommonJS ممکن است در بعضی مثال‌های ترکیبی و contextها مشاهدهٔ ترتیب متفاوتی نسبت به مثال‌های ساده داشته باشی. برای آموزش، یک snippet را در یک فایل مستقل با نسخهٔ Node مشخص اجرا کن؛ خروجی یک مثال را به قانون جهان‌شمول تبدیل نکن.

## تمرین

1. مثال را در فایل `.mjs` و سپس در فایل CommonJS اجرا و خروجی‌ها را مقایسه کن.
2. یک `process.nextTick` را از داخل یک Promise callback ثبت کن. ترتیب را مشاهده و توضیح بده.
3. مشخص کن کدام API قابل استفاده در کد مشترک Browser/Node است.

**معیار تسلط:** بدانی `process.nextTick` بخشی از API استاندارد مرورگر نیست و آن را با Promise microtask یکی نگیری.
