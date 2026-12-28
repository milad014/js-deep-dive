# Day 01 — The Event Loop

**Level:** Advanced → Expert  
**Runtime:** Node.js 20+ unless a section explicitly says Browser  
**Goal:** Build a precise mental model of synchronous execution, the call stack, tasks, microtasks, promises, timers and async functions.

این روز را به‌ترتیب بخوان. توضیحات فارسی هستند و اصطلاحات استاندارد فنی به انگلیسی نگه داشته شده‌اند تا بتوانی آن‌ها را در مستندات و مصاحبه‌ها هم استفاده کنی.

## مسیر یادگیری

| # | موضوع | فایل |
|---:|---|---|
| 1 | مدل ذهنی Event Loop و اجزای runtime | [01-event-loop-overview](./concepts/01-event-loop-overview.md) |
| 2 | Call Stack و Run-to-Completion | [02-call-stack-run-to-completion](./concepts/02-call-stack-run-to-completion.md) |
| 3 | Tasks، Microtasks و Checkpoints | [03-tasks-microtasks-checkpoints](./concepts/03-tasks-microtasks-checkpoints.md) |
| 4 | Promise Executor و Reactionها | [04-promise-executor-reactions](./concepts/04-promise-executor-reactions.md) |
| 5 | queueMicrotask در برابر Promise.then | [05-queueMicrotask-vs-promise-then](./concepts/05-queueMicrotask-vs-promise-then.md) |
| 6 | Node.js process.nextTick | [06-node-nexttick](./concepts/06-node-nexttick.md) |
| 7 | Timerها و setImmediate | [07-timers-setImmediate](./concepts/07-timers-setImmediate.md) |
| 8 | async/await و Microtaskها | [08-async-await-microtasks](./concepts/08-async-await-microtasks.md) |
| 9 | Microtask Starvation و Yielding | [09-microtask-starvation-yielding](./concepts/09-microtask-starvation-yielding.md) |
| 10 | Challenge Lab و Self-review | [10-challenge-lab-and-review](./concepts/10-challenge-lab-and-review.md) |

## اهداف یادگیری

پس از تکمیل این روز باید بتوانی:

1. اجرای synchronous را از کار زمان‌بندی‌شده تشخیص بدهی.
2. Call Stack و قانون Run-to-Completion را توضیح بدهی.
3. ترتیب microtaskها را با دنبال کردن صف پیش‌بینی کنی.
4. زمان اجرای Promise executor را از Promise reaction جدا کنی.
5. تفاوت `queueMicrotask` و `Promise.then` را از نظر error handling توضیح بدهی.
6. تفاوت‌های مهم Node.js و Browser scheduling را بشناسی.
7. رفتار `await` و continuation آن را trace کنی.
8. microtask starvation را تشخیص بدهی و از yielding استفاده کنی.
9. تابع `traceExecution` را پیاده‌سازی و تست کنی.

## اجرای پروژه و تست‌ها

```bash
npm test
npm run day:01
```

برای تمرین‌های داخل `concepts/` ابتدا خروجی را حدس بزن، سپس کد را در یک فایل مستقل اجرا کن. مثال‌های Node-only را در Browser اجرا نکن.

## قوانین مطالعه

- قبل از اجرا، خروجی دقیق را بنویس.
- برای هر خط توضیح بده چرا در آن نقطه اجرا می‌شود.
- خروجی یک اجرای تصادفی را به قانون قطعی تبدیل نکن.
- تفاوت Browser و Node.js را صریح مشخص کن.
- تمرین‌ها را بدون نگاه کردن به راه‌حل انجام بده.

## Completion checklist

- [ ] هر ۹ بخش مفهومی را مطالعه کردم.
- [ ] هر ۱۰ چالش را پیش از اجرا حل کردم.
- [ ] `traceExecution` را پیاده‌سازی کردم.
- [ ] تست‌ها با `npm test` پاس می‌شوند.
- [ ] می‌توانم تفاوت‌های scheduling در Browser و Node.js را توضیح بدهم.
