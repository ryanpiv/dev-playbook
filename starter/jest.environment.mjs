import FixedJSDOMEnvironment from "jest-fixed-jsdom";

// Where jsdom keeps the classes it built for a window, whatever the window's globals now say.
const JSDOM_CLASSES = Symbol.for("[webidl2js] constructor registry");

/**
 * jest-fixed-jsdom, with the page's own FormData put back.
 *
 * jest-fixed-jsdom swaps in Node's networking classes so MSW can intercept
 * fetch. Node's FormData cannot read a <form>, though, and React builds one
 * from the form every time a form action runs, so with Node's in place no
 * action is ever called. Nothing here sends a FormData over fetch.
 */
class AppEnvironment extends FixedJSDOMEnvironment {
  constructor(...args) {
    super(...args);

    const domFormData = this.global[JSDOM_CLASSES]?.FormData;
    if (!domFormData) {
      throw new Error("jest.environment.mjs could not find jsdom's FormData; jsdom's internals may have changed.");
    }
    this.global.FormData = domFormData;
  }
}

export default AppEnvironment;
