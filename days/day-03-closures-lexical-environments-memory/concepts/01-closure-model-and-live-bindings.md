# 01 — Closure: function plus retained lexical access

Closure را با «کپی شدن متغیرها» اشتباه نگیرید. یک function به محیط lexical محل تعریفش دسترسی دارد؛ هنگام فراخوانی، identifierها طبق lexical scope resolve می‌شوند، نه محل فراخوانی تابع.

```js
function makeReader() {
  let status = 'draft';
  return { read: () => status, publish: () => { status = 'published'; } };
}
const doc = makeReader();
const read = doc.read;
console.log(read()); // draft
 doc.publish();
console.log(read()); // published
```

هر دو callback به همان binding دسترسی دارند. Closure یک snapshot از مقدار `status` نیست. در TypeScript نیز type annotation این runtime behavior را تغییر نمی‌دهد:

```ts
type DocumentController = { read(): string; publish(): void };
```

**Senior frontend:** stale state را از closure semantics جدا کنید. در React، callback قدیمی ممکن است مقادیر render قبلی را در lexical environment خود ببیند؛ این با «جاوااسکریپت closure خراب است» یکی نیست. dependencyها و lifetime callback را بررسی کنید.

**تمرین:** `read` را نگه دارید، دو بار `publish` را اجرا کنید و ثابت کنید همان تابع مقدار جدید را می‌خواند.
