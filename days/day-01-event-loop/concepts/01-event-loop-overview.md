# 01 — مدل ذهنی Event Loop

**زمان مطالعه:** 25 دقیقه · **Runtime:** ابتدا Node.js 20+، سپس مقایسه با Browser

## هدف

در پایان این بخش باید بتوانی توضیح بدهی چرا JavaScript با وجود اجرای معمولاً تک‌ریسمانی (single-threaded execution of JavaScript) می‌تواند I/O و زمان‌بندی کارها را بدون متوقف کردن کل برنامه مدیریت کند.

## اجزای مدل

- **Call Stack:** محل اجرای توابع JavaScript؛ هر فراخوانی یک Stack Frame ایجاد می‌کند.
- **Heap:** حافظه‌ای که objectها و داده‌های پویا در آن نگهداری می‌شوند.
- **Host APIs:** قابلیت‌هایی که محیط اجرا فراهم می‌کند؛ مثل timerها، شبکه و DOM در مرورگر.
- **Task queues:** صف‌هایی که callbackهای آمادهٔ اجرای بعدی را نگه می‌دارند.
- **Microtask queue:** صف کارهای با اولویت زمان‌بندی بالاتر، از جمله Promise reactionها و `queueMicrotask`.
- **Event loop:** سازوکار هماهنگ‌کننده‌ای که با رعایت قواعد host، کار بعدی را برای اجرا انتخاب می‌کند.

این نمودار یک مدل آموزشی ساده‌شده است، نه پیاده‌سازی دقیق همهٔ صف‌ها در همهٔ runtimeها:

```text
JavaScript call stack
        │
        ├── synchronous code runs to completion
        │
        ▼
microtask checkpoint ── drain queued microtasks
        │
        ▼
host chooses next task / event-loop phase
        │
        └──────────────► JavaScript call stack
```

## نکتهٔ کلیدی

عبارت «JavaScript تک‌ریسمانی است» به این معنا نیست که مرورگر یا Node.js فقط یک thread دارند. اجرای یک قطعهٔ JavaScript روی یک thread انجام می‌شود، اما host می‌تواند کارهای I/O یا بعضی عملیات را در threadهای دیگر یا سیستم‌عامل انجام دهد. وقتی نتیجه آماده شد، callback طبق قواعد runtime برای اجرا زمان‌بندی می‌شود.

## مثال قابل پیش‌بینی

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```

خروجی قابل انتظار در یک اجرای معمول:

```text
A
D
C
B
```

ابتدا stack فعلی تا انتها اجرا می‌شود؛ سپس microtaskها در checkpoint اجرا می‌شوند؛ timer بعداً فرصت اجرا پیدا می‌کند. `0` در timer به معنی اجرای فوری یا تضمین زمان دقیق نیست.

## تمرین

1. هر خط مثال را به یکی از این گروه‌ها نسبت بده: synchronous، microtask، timer task.
2. توضیح بده چرا `setTimeout(..., 0)` نمی‌تواند بین `A` و `D` اجرا شود.
3. توضیح بده کدام بخش این مدل وابسته به host است.

**معیار تسلط:** بتوانی بدون استفاده از جملهٔ مبهم «چون async است»، مسیر اجرای هر callback را شرح بدهی.
