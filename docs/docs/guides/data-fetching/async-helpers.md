---
title: Async helpers
description: Send requests from sagas, services and async functions with asyncGet, asyncPost, asyncPut, asyncPatch, asyncDelete and asyncHttp.
sidebar_position: 6
---

# Async helpers

The hooks only work in a component. Outside of a component (in a saga of a service, in a validator, in an event
handler where you want to `await` the result), use the async helpers: they send the request and return a promise of
the parsed response.

```ts
asyncGet(url, options?)
asyncDelete(url, options?)
asyncPost(url, body?, options?)
asyncPut(url, body?, options?)
asyncPatch(url, body?, options?)
asyncHttp(url, method, body?, options?)
```

The options are the [request options](./requests.md) (`params`, `query`, `headers`, `auth`, ...). The promise is
resolved with the JSON body of the response (or its text if it is not JSON) and rejected with an
[`HTTPError`](./errors.md#httperror) when the status is not 2xx. Nothing is stored in a state and no `loading` flag is
tracked: this is up to you.

## In an event handler

```tsx live height=250
import { useState } from 'react';
import { asyncGet, asyncPatch } from 'onekijs';
import { Button } from 'onekijs-ui';

export default function Example() {
  const [log, setLog] = useState<string[]>([]);

  const promote = async () => {
    // read, then update, in sequence
    const user = await asyncGet('/api/users/5');
    const updated = await asyncPatch('/api/users/:id', { role: 'admin' }, { params: { id: String(user.id) } });
    setLog([`${user.firstname} was ${user.role}`, `${updated.firstname} is now ${updated.role}`]);
  };

  return (
    <div>
      <Button kind="primary" onClick={promote}>
        Promote user 5
      </Button>
      {log.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}
```

## In a saga

A saga yields the promise: the saga is paused until the response arrives, and an error is thrown at the `yield`.

```ts title="src/modules/products/AvailabilityService.ts"
import { asyncGet, DefaultLocalService, reducer, saga, SagaEffect, service } from 'onekijs';

type AvailabilityState = { loading: boolean; available?: boolean };

@service
export default class AvailabilityService extends DefaultLocalService<AvailabilityState> {
  @reducer
  setLoading(loading: boolean): void {
    this.state.loading = loading;
  }

  @reducer
  setAvailable(available: boolean): void {
    this.state.available = available;
    this.state.loading = false;
  }

  @saga(SagaEffect.Latest)
  *checkAvailability(productId: number) {
    yield this.setLoading(true);
    try {
      const data: { available: boolean } = yield asyncGet(`/api/products/${productId}/availability`);
      yield this.setAvailable(data.available);
    } catch (error) {
      yield this.setLoading(false);
      throw error;
    }
  }
}
```

The [Services guide](../services/introduction.md) explains the services, the reducers and the [sagas](../services/sagas.md).

## Low-level functions

| Function | Description |
| -------- | ----------- |
| `xhr(url, method, body?, options?)` | Sends the request and returns the raw `Response` (to read the headers, a blob, a stream, ...). It does not throw on an error status. |
| `formatAsyncResponse(response)` | Parses a `Response` like `asyncHttp`: JSON, then text, and throws an `HTTPError` on an error status. |
| `encodeFormData(object)` | Encodes an object as `application/x-www-form-urlencoded`. |

```ts
import { xhr } from 'onekijs';

const response = await xhr('/api/reports/42', 'GET', undefined, { headers: { Accept: 'application/pdf' } });
const pdf = await response.blob();
```

## Related

- [Requests](./requests.md): the options.
- [Errors](./errors.md): `HTTPError`.
- The [Services guide](../services/introduction.md): reducers, [sagas](../services/sagas.md) and
  [dependency injection](../services/dependency-injection.md).
