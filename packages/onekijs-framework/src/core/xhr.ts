import { FetchMethod, FetchOptions } from '../types/fetch';
import { AnonymousObject } from '../types/object';
import { get, isDictionary, set } from '../utils/object';
import { urlBuilder } from '../utils/router';
import HTTPError from './HTTPError';

/**
 * Encodes an object as `application/x-www-form-urlencoded` (`a=1&b=2`).
 */
export const encodeFormData = (data: unknown): string => {
  if (isDictionary(data)) {
    return Object.keys(data)
      .map((key) => encodeURIComponent(key) + '=' + encodeURIComponent(`${data[key]}`))
      .join('&');
  }
  return '';
};

/**
 * Sends a request with `fetch` and returns the raw `Response`.
 * - `options.params` replaces the `:name` placeholders of the URL and `options.query` adds query parameters.
 * - The `Accept: application/json` header is always sent. For POST, PUT and PATCH, the body is serialized
 *   according to the `Content-Type` header: `application/json` (default) or `application/x-www-form-urlencoded`.
 * - `options.auth` adds an `Authorization` header (Bearer token or Basic credentials).
 * - The standard options of `fetch` (`credentials`, `mode`, `signal`, `headers`, ...) are passed to `fetch`.
 *   Note: `options.headers` replaces all the headers computed above.
 */
export async function xhr(url: string, method: string, body?: unknown, options: FetchOptions = {}): Promise<Response> {
  url = urlBuilder(url, options.params || {}, options.query || {});
  const fetchOptions: RequestInit = {
    method,
  };
  const headers = Object.assign(
    {
      Accept: 'application/json',
    },
    options.headers,
  ) as AnonymousObject;
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    if (body) {
      if (headers['Content-Type'] === 'application/json') {
        fetchOptions.body = JSON.stringify(body);
      } else if (headers['Content-Type'] === 'application/x-www-form-urlencoded') {
        fetchOptions.body = encodeFormData(body);
      } else {
        throw Error(`Unsupported content-type ${headers['Content-Type']}`);
      }
    }
  }

  if (options.auth) {
    if (get(options, 'auth.token.access_token')) {
      headers.Authorization = `Bearer ${options.auth.token.access_token}`;
    } else if (get(options, 'auth.token')) {
      headers.Authorization = `Bearer ${options.auth.token}`;
    } else if (options.auth.basic) {
      headers.Authorization = `Basic ${btoa(options.auth.basic.user + ':' + options.auth.basic.password)}`;
    }
  }
  fetchOptions.headers = headers;
  // sanitize options
  const validOptions = [
    'method',
    'headers',
    'body',
    'mode',
    'credentials',
    'cache',
    'redirect',
    'referrer',
    'referrerPolicy',
    'integrity',
    'keepalive',
    'signal',
  ];
  Object.keys(options).forEach((k) => {
    if (validOptions.includes(k)) {
      set(fetchOptions, k as any, get<any>(options, k as any));
    }
  });
  const result = await fetch(url, fetchOptions);
  return result;
}

/**
 * Parses a `Response`: the JSON body (or the text if it is not JSON) for a 2xx status, otherwise throws an
 * `HTTPError` with the status as `code`, the `message` of the JSON body (or the text) as `message`, and the
 * JSON body as `payload`.
 */
export async function formatAsyncResponse(response: Response): Promise<any> {
  const clone = response.clone();
  if (response.ok) {
    try {
      return await response.json();
    } catch (e) {
      return await clone.text();
    }
  }
  let result;
  try {
    result = await response.json();
  } catch (e) {
    throw new HTTPError(response.status, await clone.text());
  }
  throw new HTTPError(response.status, result.message, result);
}

/**
 * Sends a request and returns the parsed response (see `xhr` and `formatAsyncResponse`). Throws an `HTTPError`
 * if the status is not 2xx. To use in a saga (`yield asyncHttp(...)`) or in any async function.
 *
 * @param url - the URL (relative to the page, `settings.server.baseUrl` is not applied)
 * @param method - `GET`, `POST`, `PUT`, `PATCH` or `DELETE`
 * @param body - the body, for POST, PUT and PATCH
 * @param options - see `FetchOptions`
 */
export async function asyncHttp(
  url: string,
  method: FetchMethod,
  body?: unknown,
  options: AnonymousObject = {},
): Promise<any> {
  return formatAsyncResponse(await xhr(url, method, body, options));
}

/**
 * Sends a GET request and returns the parsed response. Throws an `HTTPError` if the status is not 2xx.
 */
export async function asyncGet(url: string, options: AnonymousObject = {}): Promise<any> {
  return await asyncHttp(url, 'GET', undefined, options);
}

/**
 * Sends a DELETE request and returns the parsed response. Throws an `HTTPError` if the status is not 2xx.
 */
export async function asyncDelete(url: string, options: AnonymousObject = {}): Promise<any> {
  return await asyncHttp(url, 'DELETE', undefined, options);
}

/**
 * Sends a POST request with a body and returns the parsed response. Throws an `HTTPError` if the status is not 2xx.
 */
export async function asyncPost(url: string, body?: unknown, options: AnonymousObject = {}): Promise<any> {
  return await asyncHttp(url, 'POST', body, options);
}

/**
 * Sends a PUT request with a body and returns the parsed response. Throws an `HTTPError` if the status is not 2xx.
 */
export async function asyncPut(url: string, body?: unknown, options: AnonymousObject = {}): Promise<any> {
  return await asyncHttp(url, 'PUT', body, options);
}

/**
 * Sends a PATCH request with a body and returns the parsed response. Throws an `HTTPError` if the status is not 2xx.
 */
export async function asyncPatch(url: string, body?: unknown, options: AnonymousObject = {}): Promise<any> {
  return await asyncHttp(url, 'PATCH', body, options);
}
