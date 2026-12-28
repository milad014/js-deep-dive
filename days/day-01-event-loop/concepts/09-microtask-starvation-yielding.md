# 09 — Microtask Starvation و Yielding

**زمان مطالعه:** 25 دقیقه

## Starvation چگونه رخ می‌دهد؟

در microtask checkpoint، runtime microtaskهای صف‌شده را drain می‌کند. اگر هر microtask، microtask دیگری ثبت کند و این زنجیره هیچ‌وقت تمام نشود، کارهای task بعدی فرصت اجرا پیدا نمی‌کنند. در Browser این وضعیت می‌تواند rendering و تعامل کاربر را عقب بیندازد؛ در Node.js نیز timerها و I/O callbackها ممکن است گرسنه بمانند.

```js
let count = 0;

function keepQueueBusy() {
  queueMicrotask(() => {
    count += 1;
    if (count < 5) keepQueueBusy();
    console.log('microtask', count);
  });
}

setTimeout(() => console.log('timer'), 0);
keepQueueBusy();
console.log('sync');
```

این مثال محدود است تا process تمام شود. نسخهٔ بدون شرط توقف می‌تواند event loop را برای مدت نامحدود درگیر کند؛ آن را به شکل نامحدود در محیط اصلی اجرا نکن.

## راهکار: Yield کردن به host

اگر کار CPU-bound را به chunkهای کوچک تقسیم کنی، می‌توانی بین chunkها به host فرصت رسیدگی به کارهای دیگر بدهی. برای مثال در Browser از `setTimeout` یا `scheduler.yield()` در محیط‌های پشتیبانی‌شده استفاده می‌شود؛ در Node.js می‌توان از `setImmediate` یا ابزارهای مناسب runtime استفاده کرد.

```js
function processInChunks(items, chunkSize = 100) {
  let index = 0;

  function runChunk() {
    const end = Math.min(index + chunkSize, items.length);
    while (index < end) {
      processItem(items[index]);
      index += 1;
    }

    if (index < items.length) {
      setTimeout(runChunk, 0); // yield to a future task
    }
  }

  runChunk();
}
```

`processItem` در مثال باید توسط برنامه تعریف شود. این الگو صرفاً یک نمونهٔ تقسیم کار است؛ اندازهٔ chunk را با اندازه‌گیری واقعی انتخاب کن.

## تمرین

1. timer را با زنجیرهٔ محدود microtask مقایسه کن.
2. نسخه‌ای بنویس که هر 100 آیتم یک بار yield کند.
3. توضیح بده چرا استفادهٔ بی‌رویه از `queueMicrotask` برای yield کردن، مشکل را حل نمی‌کند.

**معیار تسلط:** بتوانی نشانه‌های starvation را تشخیص بدهی و یک راهبرد yielding متناسب با host پیشنهاد کنی.
