# 03 — Lexical retention, reachability and garbage collection

Garbage collector معمولاً بر اساس reachability تصمیم می‌گیرد؛ نه بر اساس اینکه برنامه‌نویس فکر می‌کند یک مقدار «دیگر لازم نیست». اگر یک root قابل دسترس به function برسد و آن function به محیطی دسترسی داشته باشد، داده‌های موردنیاز آن محیط ممکن است زنده بمانند.

```js
function createLargeReader() {
  const cache = new Map();
  cache.set('payload', new Array(100_000).fill('x'));
  return () => cache.size;
}
const stillReachable = createLargeReader();
```

در این نمونه callback به `cache` نیاز دارد؛ پس cache از نظر معنایی قابل دسترس است. جزئیات اینکه engine دقیقاً چه slotهایی را نگه می‌دارد implementation detail است؛ بهینه‌سازی compiler را قرارداد برنامه فرض نکنید.

**Debugging:** Chrome DevTools Memory → Heap snapshot، Comparison و Retainers را بررسی کنید. دنبال retaining path از window، module singleton، timer یا subscription بگردید.

**تمرین:** یک closure و reference آن را حذف کنید؛ توضیح دهید چرا unit test عادی نمی‌تواند زمان دقیق GC را assert کند.
