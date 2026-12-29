# Day 03 — Closures, Lexical Environments & Memory

**Level:** Advanced → Expert · **Runtime:** ECMAScript semantics; Node.js 20+ for runnable examples.

این روز از قبل ۱۰ challenge عملی داشت؛ آن‌ها حفظ شده‌اند و این بخش مفهومی و solution guide به همان تمرین‌ها اضافه شده تا duplicate challenge تولید نشود.

## Learning path
1. [Closure model and live bindings](concepts/01-closure-model-and-live-bindings.md)
2. [Factory functions and private state](concepts/02-factory-functions-private-state.md)
3. [Lexical retention and garbage collection](concepts/03-reachability-garbage-collection.md)
4. [Memory leaks in event listeners](concepts/04-listeners-cleanup-and-leaks.md)
5. [WeakMap, identity and metadata](concepts/05-weakmap-identity-metadata.md)
6. [Memoization, cache keys and bounds](concepts/06-memoization-cache-design.md)
7. [Async closures and once-only work](concepts/07-async-closures-once.md)
8. [TypeScript API design and frontend lifecycle](concepts/08-typescript-frontend-lifecycle.md)

## Study protocol
- ابتدا خروجی را پیش‌بینی کنید؛ سپس اجرا کنید.
- برای هر closure مشخص کنید کدام binding را می‌خواند/تغییر می‌دهد و چه چیزی آن را reachable نگه می‌دارد.
- برای challengeهای implementation از `node:test` استفاده کنید.
- [Solutions and review notes](../../solutions/day-03.md) را بعد از تلاش خودتان بخوانید.

## Verification

```bash
node --test tests/day-03.test.js
npm test
```

## Completion criteria
- [ ] تفاوت captured binding و copied value را توضیح می‌دهم.
- [ ] استقلال state بین دو factory instance را تست کرده‌ام.
- [ ] مسیرهای retention و cleanup را در listener/cache تحلیل می‌کنم.
- [ ] WeakMap را به‌عنوان راهکار مالکیت حافظه‌ی قطعی معرفی نمی‌کنم.
- [ ] promise identity و rejection policy را در onceAsync تست می‌کنم.

## Existing challenge lab

The original ten challenge statements are preserved verbatim in [challenges.md](challenges.md). Complete them before reading the solution notes.
