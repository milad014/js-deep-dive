# 04 — `bind`, bound functions و partial application

`bind` تابع جدیدی می‌سازد که `this` و آرگومان‌های ابتدایی را ذخیره می‌کند. فراخوانی بعدی با `call` یا `apply` نمی‌تواند receiver ذخیره‌شده را عوض کند. آرگومان‌های جدید بعد از آرگومان‌های preset قرار می‌گیرند.

```js
function label(prefix, value) { return `${prefix}:${this.name}:${value}`; }
const bound = label.bind({name:'Ada'}, 'user');
bound('42'); // user:Ada:42
bound.call({name:'Lin'}, '43'); // user:Ada:43
```

Bound functionها exotic function object هستند؛ metadata مانند `name` و `length` تنظیم می‌شود و در حالت constructor رفتار خاصی دارند. `bind` کردن یک bound function، receiver اولیه را جایگزین نمی‌کند.

**Senior frontend:** bind کردن در هر render یک function identity جدید می‌سازد؛ در memoized childها می‌تواند باعث re-render شود. اگر semantics لازم است، callback پایدار و lifecycle-aware طراحی کن.

**تمرین:** توضیح بده چرا `new (Ctor.bind(obj, arg))()` از receiver ذخیره‌شده‌ی `obj` برای ساخت instance استفاده نمی‌کند.
