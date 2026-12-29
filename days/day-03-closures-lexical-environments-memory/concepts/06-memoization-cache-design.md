# 06 — Memoization, cache keys and bounded memory

Memoization نتیجه‌ی محاسبه را بر اساس key نگه می‌دارد. `Map` برای keyهای primitive و object identity مناسب است؛ `JSON.stringify` کلید عمومی امنی نیست: ترتیب/نوع/چرخه‌ها و object identity را درست مدل نمی‌کند.

نکته‌ی مهم: از `Map.has(key)` استفاده کنید، نه truthiness مقدار؛ `undefined`، `false` و `0` نتایج معتبر cache هستند.

```js
const cache = new Map();
function memo(key, compute) {
  if (cache.has(key)) return cache.get(key);
  const value = compute();
  cache.set(key, value);
  return value;
}
```

سیاست exception باید مشخص باشد: معمولاً اگر compute throw کند چیزی cache نمی‌کنیم. Cache نامحدود خودش می‌تواند leak شود؛ TTL، LRU، invalidation یا سقف اندازه را متناسب با use case انتخاب کنید.

**TypeScript:** genericها نوع ورودی و خروجی را حفظ می‌کنند، ولی به‌تنهایی جلوی key collision یا unbounded growth را نمی‌گیرند.

**تمرین:** `memoize`ای بنویسید که `this` و argumentها را حفظ کند و برای `undefined` نیز cache hit داشته باشد.
