/**
 Carbonium 1.3.0
 @copyright 2020 Edwin Martin
 @license MIT
 */
function $(selectors, parentNode = document) {
    let list;
    // If the first parameter starts with "<", create DOM elements
    if (selectors.trim().startsWith("<")) {
        const template = document.createElement("template");
        template.innerHTML = selectors;
        list = [...template.content.children];
    }
    else {
        // Else, do querySelectorAll
        list = [...parentNode.querySelectorAll(selectors)];
    }
    // Wrap it in a Proxy
    return new Proxy(list, proxyHandler);
}
// Stand-in for an empty list, created on first use.
// An <a>, because it has style, classList and relList.
let reference;
// Call fn on all objects. Return the result of the first object,
// or, when that is undefined, the list, so calls can be chained.
const callAll = (objects, receiver, fn) => (...args) => {
    const results = objects.map((object) => Reflect.apply(fn, object, args));
    return results[0] === undefined ? receiver : results[0];
};
const proxyHandler = {
    get(list, prop, receiver) {
        // Array members come first: indices, length, forEach, filter, iterator…
        if (prop in list) {
            const value = Reflect.get(list, prop);
            if (typeof value == "function") {
                return (...args) => {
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
        const first = list[0] || (reference || (reference = document.createElement("a")));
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

export { $ };
//# sourceMappingURL=bundle.js.map
