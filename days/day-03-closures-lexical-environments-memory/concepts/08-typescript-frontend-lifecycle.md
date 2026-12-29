# 08 — TypeScript contracts and frontend lifecycle

TypeScript در compile time قرارداد API را توصیف می‌کند؛ closure، garbage collection و identity در runtime باقی می‌مانند. `private` در class معمولی عمدتاً محدودیت type-checking است؛ `#private` runtime-enforced است؛ closure نیز state را با expose نکردن reference پنهان می‌کند.

برای API subscription نوع unsubscribe را explicit کنید:

```ts
type Unsubscribe = () => void;
type Listener<T> = (value: T) => void;
type Store<T> = {
  subscribe(listener: Listener<T>): Unsubscribe;
  emit(value: T): void;
};
```

در UI، عمر closure را به عمر component، route، request یا store وصل کنید. Global singletonها و module-level cacheها عمر طولانی دارند؛ listenerهای متصل به آن‌ها می‌توانند componentهای کوتاه‌عمر را retain کنند.

**Senior review checklist:** چه کسی owner است؟ cleanup در کدام lifecycle انجام می‌شود؟ callback کدام render/state را می‌بیند؟ cache چه سقفی دارد؟ تست آیا identity و failure را بررسی می‌کند؟

**تمرین:** برای یک store کوچک، unsubscribe idempotent و تست lifecycle طراحی کنید. سپس توضیح دهید چه چیزی را TS تضمین می‌کند و چه چیزی فقط runtime test می‌تواند ثابت کند.
