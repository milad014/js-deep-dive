# 08 — `async/await` و مرزهای Microtask

**زمان مطالعه:** 25 دقیقه

`async` function همیشه یک Promise برمی‌گرداند. اجرای تابع از ابتدای بدنه تا اولین `await` (یا پایان/throw) به‌صورت synchronous آغاز می‌شود. ادامهٔ تابع پس از `await` به‌صورت asynchronous ادامه پیدا می‌کند؛ حتی اگر مقدار await شده یک مقدار عادی باشد.

```js
async function run() {
  console.log('inside 1');
  await null;
  console.log('inside 2');
}

console.log('before');
run();
console.log('after');
Promise.resolve().then(() => console.log('other microtask'));
```

خروجی:

```text
before
inside 1
after
inside 2
other microtask
```

ادامهٔ `run` هنگام رسیدن به `await` زمان‌بندی می‌شود. چون آن continuation قبل از ثبت `other microtask` enqueue شده، در این مثال زودتر اجرا می‌شود.

## نکتهٔ حرفه‌ای

`await` را به «thread sleep» تشبیه نکن. تابع async thread را متوقف نمی‌کند؛ اجرای همان تابع را suspend می‌کند و اجازه می‌دهد کدهای دیگر در event loop پیشرفت کنند.

## تمرین

1. به جای `await null` از `await Promise.resolve('x')` استفاده کن؛ چه چیزی تغییر می‌کند؟
2. یک `await` دوم اضافه کن و جایگاه logها را پیش‌بینی کن.
3. Promise برگشتی تابع `run` را await کن و تفاوت ترتیب را توضیح بده.

**معیار تسلط:** مرز synchronous/asynchronous در async function را دقیق مشخص کنی.
