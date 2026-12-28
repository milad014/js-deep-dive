# 03 — Tasks، Microtasks و Checkpoint

**زمان مطالعه:** 25 دقیقه

## دو دستهٔ مهم کار

**Task**ها (که گاهی macrotask هم گفته می‌شود) شامل callbackهایی مانند timerها و eventها هستند. **Microtask**ها شامل Promise reactionها و callbackهای `queueMicrotask` می‌شوند. نام و جزئیات صف‌ها را باید با توجه به host تفسیر کرد؛ مرورگر و Node.js دقیقاً یک الگوریتم واحد ندارند.

در مرورگر، بعد از پایان یک task و در نقاط مشخصی از الگوریتم event loop، microtask checkpoint انجام می‌شود. microtaskهای صف‌شده اجرا می‌شوند و microtaskهایی که در حین drain شدن صف اضافه شوند نیز قبل از رفتن به task بعدی پردازش می‌شوند.

## مثال: ترتیب FIFO و microtask تو در تو

```js
console.log('start');

queueMicrotask(() => {
  console.log('microtask 1');
  queueMicrotask(() => console.log('nested microtask'));
});

queueMicrotask(() => console.log('microtask 2'));
console.log('end');
```

خروجی:

```text
start
end
microtask 1
microtask 2
nested microtask
```

وقتی callback اول اجرا می‌شود، callback تو در تو به انتهای صف اضافه می‌شود؛ callback دوم از قبل در صف است، پس زودتر اجرا می‌شود.

## چرا «همیشه بعد از هر خط» غلط است؟

Microtask checkpoint در مرزهای تعریف‌شدهٔ host اتفاق می‌افتد، نه پس از هر statement. در کد synchronous جاری، هیچ microtaskای وسط اجرای stack وارد نمی‌شود.

## تمرین

ترتیب را قبل از اجرا پیش‌بینی کن:

```js
queueMicrotask(() => {
  console.log('A');
  Promise.resolve().then(() => console.log('B'));
});

Promise.resolve().then(() => {
  console.log('C');
  queueMicrotask(() => console.log('D'));
});

console.log('E');
```

سپس توضیح بده چرا ترتیب `B` و `D` از ترتیب ثبت callbackهای اولیه قابل حدس ساده نیست و باید صف را گام‌به‌گام دنبال کرد.

**معیار تسلط:** بتوانی وضعیت صف را بعد از هر callback روی کاغذ بنویسی.
