import { produce } from 'immer';
import { buffers, Channel } from 'redux-saga';
import { actionChannel, apply, call, debounce, take, throttle } from 'redux-saga/effects';
import { AnyFunction } from '../types/core';
import { Class } from '../types/object';
import {
  Service,
  combinedReducers,
  create,
  dispatch,
  inReducer,
  reducers,
  run,
  sagas,
  sagasFromReducers,
  stop,
  types,
} from '../types/service';
import { AnyState, State } from '../types/state';
import { ID } from '../types/symbol';
import { fromPayload, get, isGetterOrSetter, toPayload } from '../utils/object';
import { isFunction } from '../utils/type';
import DefaultBasicError from './BasicError';

const createReducer = Symbol('service.createReducer');
const createSaga = Symbol('service.createSaga');

export const handler = {
  get: function <S extends State, T extends DefaultService<S>>(
    target: T,
    prop: string | number | symbol,
    receiver?: T,
  ): any {
    // own properties only: the inherited names of Object.prototype (constructor, hasOwnProperty, ...) are not aliases
    const alias = Object.prototype.hasOwnProperty.call(target[types], prop) ? target[types][prop] : undefined;
    if (alias) {
      if (alias.type === 'reducer') {
        return function (...args: any[]) {
          target[dispatch]({
            type: alias.actionType,
            payload: toPayload(args),
          });
        };
      } else if (alias.type === 'saga') {
        return function (...args: any[]) {
          return new Promise((resolve, reject) => {
            target[dispatch]({
              type: alias.actionType,
              payload: toPayload(args),
              resolve,
              reject,
            });
          });
        };
      }
    } else {
      return Reflect.get(target, prop, receiver);
    }
  },
};

export default class DefaultService<S extends State = AnyState> implements Service {
  /**
   * The services injected in the parameters of the constructor, in the order of the parameters. It needs no
   * decorator metadata, so it works with every compiler (SWC, Babel, TypeScript). Without it, the container reads the
   * types of the parameters from the metadata emitted by TypeScript (`emitDecoratorMetadata`), if any.
   *
   * @example
   * ```ts
   * @service
   * export class CheckoutService extends DefaultGlobalService {
   *   static inject = [CartService, NotificationService];
   *   private cartService: CartService;
   *   private notificationService: NotificationService;
   *
   *   constructor(cartService: CartService, notificationService: NotificationService) {
   *     super();
   *     this.cartService = cartService;
   *     this.notificationService = notificationService;
   *   }
   * }
   * ```
   */
  declare static inject?: Class<Service<any>>[];
  public [reducers]: any;
  public [types]: any;
  public [sagas]: any;
  public [dispatch]: any;
  public [combinedReducers]: (state: any, action: any) => any = (state: any) => state;
  public [inReducer] = false;
  public [sagasFromReducers]: any;
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  public state: S = null!;

  [create](initialState: S): void {
    this[reducers] = {};
    this[types] = {};
    this[sagas] = {};
    this[inReducer] = false;
    this[sagasFromReducers] = {};
    this.state = initialState;

    const createProperty = (property: string) => {
      if (isFunction((this as any)[property]) && (this as any)[property].reducer) {
        this[createReducer](property, (this as any)[property]);
      } else if (isFunction((this as any)[property]) && (this as any)[property].saga) {
        this[createSaga](property, (this as any)[property]);
      }
    };

    const properties: string[] = [];
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let obj = this;
    while (obj) {
      const p = Object.getOwnPropertyNames(obj);
      // eslint-disable-next-line no-loop-func
      p.forEach((property) => {
        if (!isGetterOrSetter(obj, property) && !properties.includes(property)) {
          createProperty(property);
        }
        properties.push(property);
      });
      obj = Object.getPrototypeOf(obj);
    }

    this[run]();
    if (isFunction((this as any).init)) {
      this[inReducer] = true;
      (this as any).init();
      this[inReducer] = false;
    }
    // freeze state
    this.state = produce(this.state, (draftState) => draftState) as S;
  }

  private [createReducer](type: string, reducer: AnyFunction<void>): void {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const self = this;
    const actionType = (this.constructor as any)[ID] ? `${(this.constructor as any)[ID]}.${type}` : type;
    if (reducer) {
      this[reducers][actionType] = reducer;
      this[types][type] = {
        type: 'reducer',
        actionType,
      };
    }
    (this as any)[type] = function (...args: any[]) {
      if (!self[inReducer]) {
        // call from a saga -> dispatch
        // return self[dispatch]({
        //   type: actionType,
        //   payload: toPayload(args),
        // });
        return new Promise((resolve, reject) => {
          self[dispatch]({
            type: actionType,
            payload: toPayload(args),
            resolve,
            reject,
          });
        });
      }
      return reducer.apply(self, args);
    };
  }

  /**
   * @param type name of the property
   * @param saga function with an additional value in the prototype : {
   *   saga: {
   *     effect: latest
   *     delay: 10
   *     defaultDelay: 20
   *   }
   * }
   */
  private [createSaga](type: string, saga: any): void {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const self = this;
    const actionType = (this.constructor as any)[ID] ? `${(this.constructor as any)[ID]}.${type}` : type;
    const effect = saga.saga.effect;
    let delay = saga.saga.delay;
    const defaultDelay = saga.saga.defaultDelay;

    if (typeof delay === 'string') {
      const sep = delay.indexOf('.');
      const obj = delay.substring(0, sep);
      if (sep === -1 || !['state', 'settings'].includes(obj)) {
        throw new DefaultBasicError(
          'A string delay for a saga of type throttle or debounce must starts with state.xxx or settings.xxx',
        );
      }

      if (obj === 'state') {
        delay = get<any>(this.state, delay.substring(sep + 1), defaultDelay);
      } else if ((this as any).context) {
        delay = get((this as any).context.settings, delay.substring(sep + 1), defaultDelay);
      }
    }

    const wrapper: any = function* wrapper(action: any) {
      try {
        const result: unknown = yield apply(self, saga, fromPayload(action.payload));
        if (action.resolve) {
          action.resolve(result);
        }
        return result;
      } catch (error) {
        if (action.reject) {
          action.reject(error);
          return;
        } else {
          throw error;
        }
      }
    };

    if (effect === debounce || effect === throttle) {
      // no delay (or a key of the state / settings that is not defined): the default delay
      const ms = typeof delay === 'number' ? delay : defaultDelay;
      this[sagas][actionType] = function* () {
        yield effect(ms, actionType, wrapper);
      };
    } else if (effect && effect !== take) {
      this[sagas][actionType] = function* () {
        yield effect(actionType, wrapper);
      };
    } else {
      // serial: the calls are queued in a channel and run one after the other, in order (none is dropped)
      this[sagas][actionType] = function* () {
        const queue: Channel<any> = yield actionChannel(actionType, buffers.expanding());
        try {
          while (true) {
            const action: unknown = yield take(queue);
            yield call(wrapper, action);
          }
        } finally {
          queue.close();
        }
      };
    }
    this[types][type] = {
      type: 'saga',
      actionType,
    };
    (this as any)[type] = function* (...args: any[]) {
      yield saga.apply(self, args);
    };
    this[sagasFromReducers][type] = function (...args: any[]) {
      return new Promise((resolve, reject) => {
        if (self[dispatch]) {
          self[dispatch]({
            type: actionType,
            payload: toPayload(args),
            resolve,
            reject,
          });
        }
      });
    };
  }

  [run](): void {
    this[combinedReducers] = (state: S, action: any) => {
      this[inReducer] = true;
      let nextState = state;
      try {
        nextState = produce(state, (draftState: S) => {
          this.state = draftState;
          if (this[reducers][action.type]) {
            this[reducers][action.type].apply(this, fromPayload(action.payload));
          }
        });
        return nextState;
      } finally {
        // the draft is revoked once produce returns or throws: never keep it (the previous state if the reducer threw)
        this.state = nextState;
        this[inReducer] = false;
      }
    };
  }

  [stop](): void {
    this[combinedReducers] = (state: any) => state;
  }

  callSaga(sagaName: string, ...args: any[]): void {
    return this[sagasFromReducers][sagaName](...args);
  }
}
