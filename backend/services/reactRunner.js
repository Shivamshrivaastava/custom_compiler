const vm = require('vm');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const { compileReactJSX } = require('./babelCompiler');

function makeSandbox() {
  // ✅ Define a safe version of require() that only allows React modules
  const safeRequire = (mod) => {
    if (mod === 'react') return React;
    if (mod === 'react-dom/server') return ReactDOMServer;
    if (mod === 'react/jsx-runtime') return require('react/jsx-runtime'); // support for automatic runtime
    if (mod === 'react/jsx-dev-runtime') return require('react/jsx-dev-runtime');
    throw new Error(`Module "${mod}" cannot be required in sandbox`);
  };

  const sandbox = {
    console,
    module: { exports: {} },
    exports: {},
    React,
    require: safeRequire, // ✅ inject safe require
  };

  return vm.createContext(sandbox, {
    name: 'react-ssr-sandbox',
    codeGeneration: { strings: true, wasm: false },
  });
}

async function compileOnly(code) {
  return await compileReactJSX(code);
}

async function renderToHTML(code, props = {}) {
  // ✅ Compile JSX to JS using Babel
  const { code: compiled } = await compileReactJSX(
    code + '\n;module.exports = exports.default || module.exports.default || module.exports;'
  );

  const sandbox = makeSandbox();

  try {
    const script = new vm.Script(compiled, { timeout: 2000 });
    script.runInContext(sandbox, { timeout: 2000 });

    let Comp = sandbox.module.exports || sandbox.exports;

    // fallback
    if (!Comp && sandbox.exports && sandbox.exports.default) {
      Comp = sandbox.exports.default;
    }

    if (!Comp) {
      throw new Error('No default export or renderable component found.');
    }

    let element;
    if (React.isValidElement(Comp)) {
      element = Comp;
    } else if (typeof Comp === 'function') {
      element = React.createElement(Comp, props);
    } else {
      throw new Error('Invalid component type.');
    }

    const html = ReactDOMServer.renderToString(element);
    return { html, compiled };
  } catch (err) {
    throw new Error(err.message || 'Error rendering component.');
  }
}

module.exports = { compileOnly, renderToHTML };
