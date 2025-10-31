function sanitizeStdout(str = '', limit = 200000) {
    // prevent returning gigabytes of output
    if (str.length > limit) return str.slice(0, limit) + `\n...[truncated ${str.length - limit} chars]`;
    return str;
}

function buildStdinHelpers(inputStr = '') {
    // Expose small helpers many DSA snippets expect
    const lines = inputStr.replace(/\r\n/g, '\n').split('\n');
    let idx = 0;
    return `
const __rawInput = ${JSON.stringify(inputStr)};
let __lines = ${JSON.stringify(lines)};
let __i = 0;
function readInput(){ return __rawInput; }
function readLines(){ return __lines.slice(); }
function next(){ return __i < __lines.length ? __lines[__i++] : undefined; }
`;
}

module.exports = { sanitizeStdout, buildStdinHelpers };
