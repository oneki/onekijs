import 'reflect-metadata';
import DefaultBasicError from '../core/BasicError';
import { handler } from '../core/Service';
import { Class } from '../types/object';
import { AppService, create, Service, serviceClass, ServiceFactory } from '../types/service';
import { State } from '../types/state';
import { ID } from '../types/symbol';
import AppContext from './AppContext';
import DefaultGlobalService from './GlobalService';

export default class Container implements ServiceFactory {
  private classRegistry: {
    [k: string]: any;
  };

  private instanceRegistry: {
    [k: string]: any;
  };

  constructor() {
    this.classRegistry = {};
    this.instanceRegistry = {};
  }

  addServiceClass<S extends State, T extends Service<S>>(ctor: Class<T>, force = true): void {
    const label = (ctor as any)[ID];
    if (force || this.classRegistry[label] === undefined) {
      this.classRegistry[label] = ctor;
    }
  }

  getServiceClass<S extends State, T extends Service<S>>(ctor: Class<T>): Class<T> {
    return this.classRegistry[(ctor as any)[ID]] || ctor;
  }

  createService<S extends State, T extends AppService<S>>(ctor: Class<T>, context: AppContext, initialState: S): T {
    const instance = this.instanceRegistry[(ctor as any)[ID]];
    if (instance) {
      return instance;
    }
    const ActualClass = this.getServiceClass(ctor);
    // the services injected in the constructor: the static property `inject` of the class, or else the types of the
    // parameters emitted by TypeScript (emitDecoratorMetadata), which SWC and Babel don't emit
    const staticInject = (ActualClass as any).inject;
    if (staticInject !== undefined && !Array.isArray(staticInject)) {
      throw new DefaultBasicError(`The static property inject of the service ${ActualClass.name} must be an array`);
    }
    const types = staticInject || Reflect.getMetadata('design:paramtypes', ActualClass) || [];
    const args = types.map((type: any, index: number) => {
      if (!type || !type[ID]) {
        throw new DefaultBasicError(
          `Cannot find a valid class for the parameter ${index} of the constructor of the service ${ActualClass.name} (a class decorated with @service is expected): ${type}`,
        );
      }
      return this.instanceRegistry[type[ID]] || this.createService(type, context, context.store.getState());
    });

    const service = new ActualClass(...args);
    service.context = context;

    Object.getOwnPropertyNames(service).forEach((property) => {
      if (service[property] && service[property][serviceClass]) {
        const dependency = this.createService(service[property][serviceClass], context, context.store.getState());
        (service as any)[property] = dependency;
      }
    });

    service[create](initialState);

    const proxy = new Proxy(service, handler);
    if (service instanceof DefaultGlobalService) {
      this.instanceRegistry[(ctor as any)[ID]] = proxy;
    }
    return proxy as T;
  }
}
