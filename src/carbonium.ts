/**
 Carbonium __buildVersion__
 @copyright 2020 Edwin Martin
 @license MIT
 */

export function $<T extends Element = HTMLElement>(
  selectors: string,
  parentNode: ParentNode = document
): CarboniumType<T> {
  let list: Element[];

  // If the first parameter starts with "<", create DOM elements
  if (selectors.trim().startsWith("<")) {
    const template = document.createElement("template");
    template.innerHTML = selectors;
    list = [...template.content.children];
  } else {
    // Else, do querySelectorAll
    list = [...parentNode.querySelectorAll(selectors)];
  }

  // Wrap it in a Proxy
  return <CarboniumType<T>>(<unknown>new Proxy(list, proxyHandler));
}

type AnyFunction = (...args: unknown[]) => unknown;

// Stand-in for an empty list, created on first use.
// An <a>, because it has style, classList and relList.
let reference: HTMLAnchorElement | undefined;

// Call fn on all objects. Return the result of the first object,
// or, when that is undefined, the list, so calls can be chained.
const callAll =
  (objects: unknown[], receiver: unknown, fn: AnyFunction) =>
  (...args: unknown[]) => {
    const results = objects.map((object) => Reflect.apply(fn, object, args));
    return results[0] === undefined ? receiver : results[0];
  };

const proxyHandler: ProxyHandler<Element[]> = {
  get(list, prop, receiver) {
    // Array members come first: indices, length, forEach, filter, iterator…
    if (prop in list) {
      const value = Reflect.get(list, prop);
      if (typeof value == "function") {
        return (...args: unknown[]) => {
          const result = Reflect.apply(value, list, args);
          // forEach returns undefined: return the list for chaining
          // filter, slice… return an array: wrap it again
          // some, indexOf, find… return a value: pass it on
          return result === undefined
            ? receiver
            : Array.isArray(result)
              ? new Proxy(result, proxyHandler)
              : result;
        };
      }
      return value;
    }

    // Read from the first element, or from the stand-in when the list is empty
    const first = list[0] || (reference ||= document.createElement("a"));

    // style, classList and relList: read from the first, write to all
    if (prop == "style" || prop == "classList" || prop == "relList") {
      const objects = list.map((el) => Reflect.get(el, prop));
      return new Proxy(Reflect.get(first, prop), {
        get(object, key) {
          const value = Reflect.get(object, key);
          return typeof value == "function"
            ? callAll(objects, receiver, value)
            : value;
        },
        set(_, key, value) {
          objects.forEach((object) => Reflect.set(object, key, value));
          return true;
        },
      });
    }

    // Methods are called on all elements, properties are read from the first
    const value = Reflect.get(first, prop);
    if (typeof value == "function") {
      return callAll(list, receiver, value);
    }
    return list.length ? value : undefined;
  },

  // Properties are set on all elements
  set(list, prop, value) {
    list.forEach((el) => Reflect.set(el, prop, value));
    return true;
  },
};

export type CarboniumType<T extends Element = HTMLElement> = CarboniumList<T> &
  T;

// Interface definitions

interface CarboniumList<T extends Element> extends Array<T> {
  concat(...items: ConcatArray<T>[]): CarboniumType<T>;

  concat(...items: (T | ConcatArray<T>)[]): CarboniumType<T>;

  reverse(): CarboniumType<T>;

  slice(start?: number, end?: number): CarboniumType<T>;

  splice(start: number, deleteCount?: number): CarboniumType<T>;

  /* tslint:disable:unified-signatures */
  splice(start: number, deleteCount: number, ...items: T[]): CarboniumType<T>;

  forEach(
    callbackfn: (value: T, index: number, array: T[]) => void,
    thisArg?: unknown
  ): CarboniumType<T>;

  filter(
    callbackfn: (value: T, index: number, array: T[]) => unknown,
    thisArg?: unknown
  ): CarboniumType<T>;

  // Element methods that return nothing return the list instead

  setAttribute(qualifiedName: string, value: string): CarboniumType<T>;

  removeAttribute(qualifiedName: string): CarboniumType<T>;

  addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: T, ev: HTMLElementEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions
  ): CarboniumType<T>;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): CarboniumType<T>;

  removeEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: T, ev: HTMLElementEventMap[K]) => unknown,
    options?: boolean | EventListenerOptions
  ): CarboniumType<T>;

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions
  ): CarboniumType<T>;

  append(...nodes: (Node | string)[]): CarboniumType<T>;

  prepend(...nodes: (Node | string)[]): CarboniumType<T>;

  before(...nodes: (Node | string)[]): CarboniumType<T>;

  after(...nodes: (Node | string)[]): CarboniumType<T>;

  remove(): CarboniumType<T>;

  classList: CarboniumClassList<T>;
  relList: CarboniumClassList<T>;
  style: CarboniumStyleList<T>;
}

interface CarboniumClassList<T extends Element> extends DOMTokenList {
  add(...tokens: string[]): CarboniumType<T>;

  remove(...tokens: string[]): CarboniumType<T>;

  forEach(
    callbackfn: (value: string, key: number, parent: DOMTokenList) => void,
    thisArg?: unknown
  ): CarboniumType<T>;
}

interface CarboniumStyleList<T extends Element> extends CSSStyleDeclaration {
  setProperty(
    property: string,
    value: string | null,
    priority?: string
  ): CarboniumType<T>;
}
