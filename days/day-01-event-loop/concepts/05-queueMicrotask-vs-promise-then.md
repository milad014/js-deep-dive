# 05 — `queueMicrotask` در برابر `Promise.then`

**زمان مطالعه:** 20 دقیقه

هر دو API برای زمان‌بندی callback در microtask queue مناسب‌اند، اما semantics و کاربردشان یکسان نیست.

## مقایسه

| ویژگی | `queueMicrotask(callback)` | `Promise.resolve().then(callback)` |
|---|---|---|
| هدف اصلی | صف کردن microtask | ثبت Promise reaction |
| مقدار بازگشتی | `undefined` | یک Promise جدید |
| مدیریت خطای callback | خطا به‌صورت exception در host گزارش می‌شود | rejection در Promise برگشتی منعکس می‌شود |
| زنجیره‌سازی | ندارد | دارد |

## مثال رفتار خطا

```js
queueMicrotask(() => {
  throw new Error('reported as an uncaught exception');
});

Promise.resolve().then(() => {
  throw new Error('becomes a rejected promise');
}).catch((error) => {
  console.log('caught:', error.message);
});
```

برای دیدن تفاوت اول، این دو خط را هم‌زمان در یک محیط تعاملی اجرا نکن؛ exception گزارش‌نشده ممکن است اجرای نمونه را متوقف کند. آن‌ها را جداگانه تست کن.

## چه زمانی کدام؟

- وقتی فقط می‌خواهی callback را در microtask checkpoint اجرا کنی و Promise chain لازم نداری، `queueMicrotask` روشن و مستقیم است.
- وقتی به composition، return value، chaining یا error propagation مبتنی بر Promise نیاز داری، `.then()` انتخاب طبیعی‌تری است.

## تمرین

1. مقدار بازگشتی هر API را با `typeof` و log بررسی کن.
2. یک خطا را با هر دو روش ایجاد کن و مسیر گزارش/گرفتن خطا را مقایسه کن.
3. توضیح بده چرا «هر دو microtask هستند» به معنی «رفتارشان در تمام جنبه‌ها یکسان است» نیست.

**معیار تسلط:** تفاوت scheduling را از تفاوت error semantics جدا کنی.
