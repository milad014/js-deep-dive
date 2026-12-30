# 06 — Arrow functions و lexical `this`

Arrow function binding مستقل برای `this`, `arguments`, `super` و `new.target` ایجاد نمی‌کند؛ این bindingها را از محیط lexical اطراف resolve می‌کند. Arrow constructor نیست و با `new` خطا می‌دهد.

```js
const panel = {
  count: 0,
  start() {
    setTimeout(() => { this.count += 1; }, 0); // this از start
  },
  wrong: () => this.count, // this از محیط بیرونی، نه panel
};
```

Arrow را برای callbackهایی انتخاب کن که باید context تابع enclosing را capture کنند؛ برای object methodهایی که receiver باید از call-site بیاید، method shorthand مناسب‌تر است.

**Senior frontend:** در class fieldها، arrow handler به instance bind است اما برای هر instance یک function ایجاد می‌کند. انتخاب بین prototype method و arrow field trade-off حافظه، ergonomics و identity است.

**TypeScript:** `this` در arrow قابل annotate برای تغییر binding نیست؛ نوع از lexical context می‌آید.

**تمرین:** در یک class، prototype method و arrow class field بساز؛ با دو instance مقایسه کن: `a.method === b.method` و `a.handler === b.handler`.
