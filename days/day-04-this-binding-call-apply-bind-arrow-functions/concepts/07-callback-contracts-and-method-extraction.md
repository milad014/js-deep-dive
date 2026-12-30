# 07 — Callback contracts، method extraction و UI handlers

عبور دادن `obj.method` به یک API به‌معنای عبور دادن «متد متصل به obj» نیست؛ در واقع function reference ارسال می‌شود. callback host تعیین می‌کند تابع چگونه فراخوانی شود.

```js
const service = {
  prefix: '[api]',
  format(message) { return `${this.prefix} ${message}`; },
};
const safeA = messages.map((m) => service.format(m));
const safeB = messages.map(service.format, service);
const safeC = messages.map(service.format.bind(service));
```

**Senior frontend:** DOM event listener، Node EventEmitter و array callbacks قراردادهای receiver یکسانی ندارند. به semantics میزبان متکی نشو؛ callback API را با receiver صریح یا closure طراحی کن. در React handler باید state و lifecycle درست را capture کند؛ receiver فقط یکی از ابعاد correctness است.

**TypeScript:** callback type با `this` parameter می‌تواند contract را روشن کند؛ `this: void` برای callbackهای مستقل مفید است.

**تمرین:** سه نسخه‌ی امن برای پاس دادن `service.format` به `map` بنویس و مزیت/هزینه‌ی هرکدام را مقایسه کن.
