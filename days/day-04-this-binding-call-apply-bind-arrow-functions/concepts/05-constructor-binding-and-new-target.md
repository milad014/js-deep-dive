# 05 — Constructor calls، bound functions و `new.target`

`new Fn(args)` یک instance جدید می‌سازد، prototype را تنظیم می‌کند و constructor را با آن instance به عنوان `this` اجرا می‌کند. در constructor، return object صریح می‌تواند instance ساخته‌شده را جایگزین کند؛ return primitive نادیده گرفته می‌شود.

```js
function User(name) { this.name = name; }
const NamedUser = User.bind({name:'ignored'}, 'Ada');
const user = new NamedUser();
user.name; // Ada
user instanceof User; // true
```

`bind` لايه‌ی constructor call را حذف نمی‌کند. Bound function می‌تواند construct شود اگر target constructible باشد؛ `new` مقدار bound `this` را نادیده می‌گیرد، اما preset arguments را نگه می‌دارد. `new.target` برای تشخیص مسیر construction مفید است.

**TypeScript:** typeهای construct signature با call signature متفاوت‌اند؛ یک callable لزوماً `new`-able نیست.

**تمرین:** constructorای با `new.target` بنویس و آن را مستقیم و از طریق bound constructor اجرا کن.
