# 01 — `this` is a call-time binding

`this` در اکثر توابع معمولی از **call-site** تعیین می‌شود، نه از محل تعریف تابع. در ES modules و توابع strict، فراخوانی مستقل `fn()` مقدار `undefined` می‌دهد؛ در حالت sloppy ممکن است global object جایگزین شود.

```js
'use strict';
function who() { return this?.name ?? 'no receiver'; }
const a = { name: 'Ada', who };
const b = { name: 'Lin', who };
a.who(); // Ada: MemberExpression receiver
b.who(); // Lin: receiver عوض شد، تابع همان است
const detached = a.who;
detached(); // no receiver
```

**Senior frontend:** استخراج handler از object یا passing method reference می‌تواند receiver را از بین ببرد. API callback باید قرارداد receiver را مستند کند؛ در React معمولاً callbackها را به شکل closure یا arrow پاس می‌دهیم، نه با فرض حفظ receiver.

**TypeScript:** `function who(this: {name: string}) { return this.name }` پارامتر `this` فقط type-level است و در runtime آرگومان واقعی محسوب نمی‌شود.

**تمرین:** خروجی `obj.method()`، `(obj.method)()` و `const { method } = obj; method()` را در strict mode پیش‌بینی کن. تفاوت reference و مقدار استخراج‌شده را توضیح بده.
