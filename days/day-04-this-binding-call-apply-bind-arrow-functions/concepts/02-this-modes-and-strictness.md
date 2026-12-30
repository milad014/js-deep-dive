# 02 — Binding modes و strictness

چهار الگوی اصلی را جدا کن: **default binding** (`fn()`)، **implicit binding** (`obj.fn()`)، **explicit binding** (`call/apply/bind`) و **constructor binding** (`new Fn()`). Arrow function مسیر پنجم با **lexical this** است.

```js
'use strict';
function show() { return this; }
show.call(null); // null در strict mode
const box = { show };
box.show() === box; // true
```

در sloppy function، `null` و `undefined` هنگام ورود به تابع به global this تبدیل می‌شوند و primitiveها ممکن است boxing شوند؛ در strict function همان مقدار ورودی حفظ می‌شود. در ES modules کد top-level strict است.

**TypeScript:** `this: void` در signature یک callback می‌تواند مصرف‌کننده را از اتکا به receiver منع کند.

**تمرین:** یک تابع strict و یک تابع sloppy در فایل classic script مقایسه کن. چرا نتیجه را نباید از Node ES module به browser classic script تعمیم داد؟
