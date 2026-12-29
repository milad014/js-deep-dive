# 04 — Event listeners, cleanup and accidental retention

Publisher با نگهداری listener، خود callback و objectهایی را که callback از lexical scope می‌خواند reachable نگه می‌دارد. اگر component unmount شود ولی subscription حذف نشود، memory leak و update-after-unmount محتمل است.

```js
const unsubscribe = store.subscribe((state) => render(state));
// lifecycle cleanup:
unsubscribe();
```

یک قرارداد robust باید روشن کند: duplicate listener مجاز است؟ unsubscribe چندباره safe است؟ mutation حین emit روی همان emission اثر دارد؟ یک listener throw کند، بقیه اجرا شوند؟ این‌ها API semantics هستند و باید test شوند.

**Senior frontend:** در React effect cleanup، در DOM `removeEventListener` با همان function identity، و در WebSocket/Observable unsubscribe را فراموش نکنید. `AbortController` می‌تواند lifetime چند listener/fetch را یکجا مدیریت کند.

**تمرین:** هنگام emit یک listener دیگر را unsubscribe کنید. با snapshot یا live iteration سیاست خود را تعریف و تست کنید.
