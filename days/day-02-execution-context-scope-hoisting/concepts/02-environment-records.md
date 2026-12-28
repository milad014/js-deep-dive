# Environment Records and lexical scope

An **Environment Record** is the specification mechanism associating identifier names with bindings. Records link through `[[OuterEnv]]`, forming the logical lexical nesting used during name resolution. Functions, blocks, catch clauses, modules, and global code contribute relevant environments.

```js
const appName = 'Dashboard';
function createPage(pageId) {
  const prefix = `${appName}:${pageId}`;
  return () => `${prefix}:ready`;
}
const describeUsers = createPage('users');
console.log(describeUsers());
```

The returned function still accesses `prefix` after `createPage` returns. It retains access to its lexical environment; engines may optimize storage as long as observable behavior is preserved. Environment Records are abstract: JavaScript does not mandate a plain object for every scope. A `Map` is only a teaching model.

**Senior frontend connection:** a long-lived event handler can retain a large object graph through its closure. Investigate reachability and unsubscribe handlers; do not imagine that a scope object should be manually deleted.
