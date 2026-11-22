/**
 Carbonium __buildVersion__
 @copyright 2020 Edwin Martin
 @license MIT
 */
export declare function $<T extends Element = HTMLElement>(selectors: string, parentNode?: ParentNode): CarboniumType<T>;
export type CarboniumType<T extends Element = HTMLElement> = CarboniumList<T> & T;
interface CarboniumList<T extends Element> extends Array<T> {
    concat(...items: ConcatArray<T>[]): CarboniumType<T>;
    concat(...items: (T | ConcatArray<T>)[]): CarboniumType<T>;
    reverse(): CarboniumType<T>;
    slice(start?: number, end?: number): CarboniumType<T>;
    splice(start: number, deleteCount?: number): CarboniumType<T>;
    splice(start: number, deleteCount: number, ...items: T[]): CarboniumType<T>;
    forEach(callbackfn: (value: T, index: number, array: T[]) => void, thisArg?: unknown): CarboniumType<T>;
    filter(callbackfn: (value: T, index: number, array: T[]) => unknown, thisArg?: unknown): CarboniumType<T>;
    setAttribute(qualifiedName: string, value: string): CarboniumType<T>;
    removeAttribute(qualifiedName: string): CarboniumType<T>;
    addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: T, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): CarboniumType<T>;
    addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): CarboniumType<T>;
    removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: T, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): CarboniumType<T>;
    removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): CarboniumType<T>;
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
    forEach(callbackfn: (value: string, key: number, parent: DOMTokenList) => void, thisArg?: unknown): CarboniumType<T>;
}
interface CarboniumStyleList<T extends Element> extends CSSStyleDeclaration {
    setProperty(property: string, value: string | null, priority?: string): CarboniumType<T>;
}
export {};
