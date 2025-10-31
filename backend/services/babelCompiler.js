const babel = require('@babel/core');

async function compileReactJSX(code) {
  const result = await babel.transformAsync(code, {
    presets: [
      ['@babel/preset-env', { targets: { node: 'current' }, modules: 'commonjs' }],
      ['@babel/preset-react', { runtime: 'automatic' }] 
    ],
    sourceMaps: false,
    babelrc: false,
    configFile: false,
    filename: 'UserComponent.jsx'
  });

  return { code: result.code, map: result.map };
}

module.exports = { compileReactJSX };
