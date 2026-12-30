# 08 — TypeScript `this` typing و utility design

TypeScript اجازه می‌دهد receiver را در signature تعریف کنی؛ این پارامتر در JavaScript خروجی وجود ندارد اما در type-checking قرارداد ایجاد می‌کند.

```ts
type User = { name: string };
function greet(this: User, suffix = '!'): string {
  return this.name + suffix;
}
const user: User = { name: 'Ada' };
greet.call(user, '?');
// greet('?'); // Type error: receiver لازم است
```

برای utilityهای generic، از `ThisParameterType<T>`, `OmitThisParameter<T>` و `ThisType<T>` استفاده کن. این ابزارها type-level هستند؛ رفتار runtime را عوض نمی‌کنند.

**Senior frontend:** در APIهای library، receiver contract را یا صریحاً type کن یا با طراحی function-only از ابهام حذف کن. از castهای `as any` برای پنهان کردن receiver mismatch استفاده نکن.

**تمرین:** generic `invokeWith<T extends (this: any, ...args: any[]) => any>` بساز که receiver و tuple آرگومان‌ها را type-safe forward کند؛ سپس محدودیت‌های `any` را با generics دقیق‌تر کن.
