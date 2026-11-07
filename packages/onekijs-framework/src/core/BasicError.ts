import { BasicError } from '../types/error';
import { AnonymousObject } from '../types/object';

export default class DefaultBasicError extends Error implements BasicError {
  code: string | number;
  payload: AnonymousObject;
  message: string;

  constructor(message: string, code?: string | number, payload: AnonymousObject = {}) {
    super(message);
    this.code = code || 'default';
    this.payload = payload;
    this.message = message;
  }

  /**
   * Converts any value to a `BasicError`. A `DefaultBasicError` (an `HTTPError` for example) is returned as is, so
   * its `code` (the HTTP status) and its `payload` (the body of the response) are kept.
   */
  static of(error: unknown): BasicError {
    if (error instanceof DefaultBasicError) {
      return error;
    }
    if (error instanceof Error) {
      return new DefaultBasicError(error.message, error.name, { stack: error.stack });
    }
    if (error !== null && typeof error === 'object' && error.constructor === Object) {
      return new DefaultBasicError((error as any)['message'], (error as any)['code'], (error as any)['payload']);
    }
    return new DefaultBasicError('Unexpected exception', 'unexpected', { original: error });
  }
}
