/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import { Play, Server, Trash2, Copy, Clock, Code2 } from 'lucide-react';
import api from '../dist/api.ts';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const DEFAULT_CODE = `import { useState } from "react";

export default function Counter({ start = 0 }) {
  const [count, setCount] = useState(start);
  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h1>React Counter</h1>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(count - 1)}>-</button>
    </div>
  );
}`;

const DEFAULT_PROPS = `{
  "start": 10
}`;

function ReactCompiler() {
  const [code, setCode] = useState(() => {
    return localStorage.getItem('react-compiler-code') || DEFAULT_CODE;
  });
  const [props, setProps] = useState(() => {
    return localStorage.getItem('react-compiler-props') || DEFAULT_PROPS;
  });
  const [compiledOutput, setCompiledOutput] = useState('');
  const [htmlOutput, setHtmlOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [compileDuration, setCompileDuration] = useState<number | null>(null);
  const [ssrDuration, setSsrDuration] = useState<number | null>(null);
  const liveRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    localStorage.setItem('react-compiler-code', code);
  }, [code]);

  useEffect(() => {
    localStorage.setItem('react-compiler-props', props);
  }, [props]);

  const handleCompile = async () => {
    setLoading(true);
    setCompiledOutput('');
    setCompileDuration(null);

    try {
      const response = await api.post('/react/compile', { code });
      setCompiledOutput(response.data.compiled);
      setCompileDuration(response.data.durationMs);
      toast.success('Code compiled successfully!');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Failed to compile code';
      toast.error(errorMsg);
      setCompiledOutput(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSSR = async () => {
    setLoading(true);
    setHtmlOutput('');
    setCompiledOutput('');
    setSsrDuration(null);

    try {
      let parsedProps = {};
      if (props.trim()) {
        try {
          parsedProps = JSON.parse(props);
        } catch {
          toast.error('Invalid JSON in props field');
          setLoading(false);
          return;
        }
      }

      const response = await api.post('/react/ssr', {
        code,
        props: parsedProps,
      });

      setHtmlOutput(response.data.html);
      setCompiledOutput(response.data.compiled);
      setSsrDuration(response.data.durationMs);
      toast.success('Server-side rendering completed!');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Failed to render component';
      toast.error(errorMsg);
      setHtmlOutput(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRunLive = () => {
    try {
      if (!compiledOutput.trim()) {
        toast.error('Please compile JSX first before running live preview!');
        return;
      }

      // Clear old live preview
      if (liveRef.current) liveRef.current.innerHTML = '';

      // Validate props JSON
      let parsedProps = {};
      if (props.trim()) {
        try {
          parsedProps = JSON.parse(props);
        } catch {
          toast.error('Invalid JSON in props field');
          return;
        }
      }

      // Dynamically create a <script> to mount component
      const script = document.createElement('script');
      script.type = 'module';
      script.innerHTML = `
        import React from "https://esm.sh/react";
        import { createRoot } from "https://esm.sh/react-dom/client";
        const exports = {};
        const module = { exports };
        ${compiledOutput}
        const Comp = exports.default || module.exports.default || module.exports;
        const root = createRoot(document.getElementById("live-preview-root"));
        root.render(React.createElement(Comp, ${JSON.stringify(parsedProps)}));
      `;
      document.body.appendChild(script);

      toast.success('Live interactive preview running!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to run live preview.');
    }
  };

  const handleClear = () => {
    setCompiledOutput('');
    setHtmlOutput('');
    setCompileDuration(null);
    setSsrDuration(null);
    toast.success('Output cleared');
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const handleReset = () => {
    setCode(DEFAULT_CODE);
    setProps(DEFAULT_PROPS);
    setCompiledOutput('');
    setHtmlOutput('');
    setCompileDuration(null);
    setSsrDuration(null);
    toast.success('Editor reset to default');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">React Compiler</h1>
          <p className="text-gray-600">
            Compile JSX to JavaScript, render SSR output, or run live interactive components.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="bg-gray-800 px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-100">JSX Code Editor</span>
                <button
                  onClick={handleReset}
                  className="text-xs text-gray-400 hover:text-white transition"
                >
                  Reset to Default
                </button>
              </div>
              <CodeMirror
                value={code}
                height="400px"
                theme={oneDark}
                extensions={[javascript({ jsx: true })]}
                onChange={(value) => setCode(value)}
                className="text-sm"
              />
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="bg-gray-800 px-4 py-3">
                <span className="text-sm font-semibold text-gray-100">Props (JSON)</span>
              </div>
              <textarea
                value={props}
                onChange={(e) => setProps(e.target.value)}
                className="w-full h-32 p-4 font-mono text-sm bg-gray-900 text-green-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder='{"key": "value"}'
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleCompile}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition shadow-md hover:shadow-lg"
              >
                <Play className="w-4 h-4" />
                <span>Compile JSX</span>
              </button>

              <button
                onClick={handleSSR}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition shadow-md hover:shadow-lg"
              >
                <Server className="w-4 h-4" />
                <span>Render SSR</span>
              </button>

              <button
                onClick={handleRunLive}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition shadow-md hover:shadow-lg"
              >
                <Play className="w-4 h-4" />
                <span>Run Live</span>
              </button>

              <button
                onClick={handleClear}
                className="flex items-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition shadow-md hover:shadow-lg"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear Output</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {loading && (
              <div className="bg-white rounded-xl shadow-md p-8">
                <LoadingSpinner message="Processing..." />
              </div>
            )}

            {compiledOutput && (
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="bg-gray-800 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-semibold text-gray-100">Compiled JavaScript</span>
                    {compileDuration !== null && (
                      <span className="flex items-center space-x-1 text-xs text-green-400">
                        <Clock className="w-3 h-3" />
                        <span>{compileDuration}ms</span>
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleCopy(compiledOutput, 'Compiled code')}
                    className="text-gray-400 hover:text-white transition"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <pre className="p-4 bg-gray-900 text-green-300 text-sm overflow-x-auto max-h-96 overflow-y-auto font-mono">
                  {compiledOutput}
                </pre>
              </div>
            )}

            {htmlOutput && (
              <div className="space-y-4">
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                  <div className="bg-gray-800 px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-semibold text-gray-100">Rendered HTML</span>
                      {ssrDuration !== null && (
                        <span className="flex items-center space-x-1 text-xs text-green-400">
                          <Clock className="w-3 h-3" />
                          <span>{ssrDuration}ms</span>
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleCopy(htmlOutput, 'HTML output')}
                      className="text-gray-400 hover:text-white transition"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  <pre className="p-4 bg-gray-900 text-green-300 text-sm overflow-x-auto max-h-64 overflow-y-auto font-mono">
                    {htmlOutput}
                  </pre>
                </div>

                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                  <div className="bg-gray-800 px-4 py-3">
                    <span className="text-sm font-semibold text-gray-100">Preview (Rendered Output)</span>
                  </div>
                  <div
                    className="p-6 bg-white min-h-[200px]"
                    dangerouslySetInnerHTML={{ __html: htmlOutput }}
                  />
                </div>
              </div>
            )}

            {compiledOutput && (
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="bg-gray-800 px-4 py-3">
                  <span className="text-sm font-semibold text-gray-100">
                    Live Interactive Preview
                  </span>
                </div>
                <div id="live-preview-root" ref={liveRef} className="p-6 bg-white min-h-[250px]" />
              </div>
            )}

            {!loading && !compiledOutput && !htmlOutput && (
              <div className="bg-white rounded-xl shadow-md p-12 text-center text-gray-500">
                <Code2 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>Your output will appear here</p>
                <p className="text-sm mt-2">
                  Click "Compile JSX", "Render SSR", or "Run Live" to start
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReactCompiler;
