# 04 — Promise Executor و Reactionها

**زمان مطالعه:** 25 دقیقه

## Executor synchronous است

تابعی که به `new Promise(executor)` می‌دهی، هنگام ساخت Promise و به‌صورت synchronous اجرا می‌شود. اما callbackهایی که با `.then()`, `.catch()` یا `.finally()` ثبت می‌کنی، به‌عنوان Promise reaction برای اجرای بعدی زمان‌بندی می‌شوند.

```js
console.log('1');

new Promise((resolve) => {
  console.log('2');
  resolve('done');
  console.log('3');
}).then((value) => console.log('4', value));

console.log('5');
```

خروجی: `1`، `2`، `3`، `5`، `4 done`.

## resolve مثل return نیست

صدا زدن `resolve()` وضعیت Promise را settle می‌کند، اما اجرای تابع executor را متوقف نمی‌کند. statementهای بعد از آن همچنان اجرا می‌شوند.

## Promise chain

مقدار بازگشتی هر handler، Promise بعدی زنجیره را تعیین می‌کند:

- return یک مقدار عادی → Promise بعدی با همان مقدار fulfilled می‌شود.
- return یک Promise/thenable → زنجیره منتظر adopt شدن وضعیت آن می‌ماند.
- throw کردن → Promise بعدی rejected می‌شود.

```js
Promise.resolve(2)
  .then((value) => value * 3)
  .then((value) => {
    if (value === 6) throw new Error('stop');
    return value;
  })
  .catch((error) => `recovered: ${error.message}`)
  .then(console.log); // recovered: stop
```

## تمرین

1. در مثال executor مشخص کن کدام logها synchronous هستند.
2. یک `resolve(); throw new Error(...)` بنویس و رفتار Promise را بررسی کن. آیا throw بعد از settle شدن، Promise را دوباره rejected می‌کند؟
3. زنجیره‌ای بساز که مقدار را دو برابر کند، سپس خطا بیندازد و در catch مقدار جایگزین برگرداند.

**معیار تسلط:** بتوانی فرق executor با reaction و فرق settle شدن Promise با پایان اجرای تابع را بیان کنی.
