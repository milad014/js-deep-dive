# 02 — Call Stack و قانون Run-to-Completion

**زمان مطالعه:** 20 دقیقه

## Call Stack چیست؟

هر بار تابعی فراخوانی می‌شود، یک frame روی **Call Stack** قرار می‌گیرد. با پایان تابع، frame آن برداشته می‌شود. در اجرای عادی JavaScript، یک stack به‌صورت ترتیبی کد را اجرا می‌کند.

```js
function third() {
  console.log('third');
}

function second() {
  third();
  console.log('second');
}

function first() {
  second();
  console.log('first');
}

first();
```

خروجی: `third`، سپس `second`، سپس `first`. تابع فراخواننده تا برگشت تابع فراخوانی‌شده منتظر می‌ماند.

## Run-to-Completion

یک job یا task جاوااسکریپتی که شروع شده، در حالت عادی تا پایان stack فعلی اجرا می‌شود؛ callback دیگری وسط اجرای همان stack وارد نمی‌شود. این قانون باعث می‌شود کد synchronous بتواند فرض کند که در میانهٔ اجرای یک statement، callback timer یا Promise ناگهان اجرا نخواهد شد.

```js
let value = 0;

setTimeout(() => {
  console.log('timer sees:', value);
}, 0);

value = 1;
console.log('sync sees:', value);
```

ابتدا `sync sees: 1` و بعد `timer sees: 1` چاپ می‌شود. زمان‌بندی timer باعث preempt شدن کد synchronous نمی‌شود.

## خطای رایج: اشتباه گرفتن concurrency با parallelism

- **Concurrency:** چند کار در بازهٔ زمانی هم‌پوشان پیشرفت می‌کنند.
- **Parallelism:** چند کار واقعاً هم‌زمان روی واحدهای پردازشی جدا اجرا می‌شوند.

وجود Promise به‌تنهایی به معنی اجرای موازی JavaScript نیست. برای parallel execution در محیط‌های پشتیبانی‌شده باید سراغ Workerها یا Worker Threads رفت.

## تمرین

1. برای مثال اول، stack frameها را از پایین به بالا رسم کن.
2. در مثال دوم توضیح بده چرا timer نمی‌تواند مقدار `value` را قبل از انتساب `1` بخواند.
3. یک مثال بساز که در آن تابعی دیگر را صدا بزند و ترتیب push/pop را روی کاغذ مشخص کن.

**معیار تسلط:** بتوانی stack را مرحله‌به‌مرحله trace کنی و فرق concurrency و parallelism را با مثال توضیح بدهی.
