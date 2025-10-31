import { useState, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import { Play, Trash2, Copy, Clock, History, X, CheckCircle, XCircle } from 'lucide-react';
import api from '../dist/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const DEFAULT_CODE = `const input = require('fs').readFileSync('/dev/stdin', 'utf8').trim().split('\\n');

const n = parseInt(input[0]);
const arr = input.slice(1).map(Number);

const sum = arr.reduce((acc, val) => acc + val, 0);
console.log(sum);`;

const DEFAULT_INPUT = `5
10
20
30
40
50`;

interface HistoryItem {
  _id: string;
  code: string;
  input: string;
  stdout: string;
  stderr: string;
  durationMs: number;
  ok: boolean;
  createdAt: string;
}

function DSARunner() {
  const [code, setCode] = useState(() => {
    return localStorage.getItem('dsa-runner-code') || DEFAULT_CODE;
  });
  const [input, setInput] = useState(() => {
    return localStorage.getItem('dsa-runner-input') || DEFAULT_INPUT;
  });
  const [output, setOutput] = useState<{
    ok: boolean;
    stdout: string;
    stderr: string;
    durationMs: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    localStorage.setItem('dsa-runner-code', code);
  }, [code]);

  useEffect(() => {
    localStorage.setItem('dsa-runner-input', input);
  }, [input]);

  const handleRun = async () => {
    setLoading(true);
    setOutput(null);

    try {
      const response = await api.post('/dsa/run', {
        code,
        input,
        timeoutMs: 3000,
      });

      setOutput(response.data);
      if (response.data.ok) {
        toast.success('Code executed successfully!');
      } else {
        toast.error('Execution completed with errors');
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Failed to execute code';
      toast.error(errorMsg);
      setOutput({
        ok: false,
        stdout: '',
        stderr: errorMsg,
        durationMs: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setOutput(null);
    toast.success('Output cleared');
  };

  const handleReset = () => {
    setCode(DEFAULT_CODE);
    setInput(DEFAULT_INPUT);
    setOutput(null);
    toast.success('Editor reset to default');
  };

  const handleViewHistory = async () => {
    setShowHistory(true);
    setLoadingHistory(true);

    try {
      const response = await api.get('/dsa/history?limit=20');
      setHistory(response.data);
    } catch (error: any) {
      toast.error('Failed to load history');
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleLoadFromHistory = (item: HistoryItem) => {
    setCode(item.code);
    setInput(item.input);
    setShowHistory(false);
    toast.success('Code loaded from history');
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">DSA Code Runner</h1>
          <p className="text-gray-600">
            Execute JavaScript algorithms with custom input and view execution history
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="bg-gray-800 px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-100">
                  JavaScript Code Editor
                </span>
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
                extensions={[javascript()]}
                onChange={(value) => setCode(value)}
                className="text-sm"
              />
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="bg-gray-800 px-4 py-3">
                <span className="text-sm font-semibold text-gray-100">
                  Custom Input (stdin)
                </span>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full h-40 p-4 font-mono text-sm bg-gray-900 text-green-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your input here (one value per line)..."
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleRun}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition shadow-md hover:shadow-lg"
              >
                <Play className="w-4 h-4" />
                <span>Run Code</span>
              </button>

              <button
                onClick={handleClear}
                className="flex items-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition shadow-md hover:shadow-lg"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear Output</span>
              </button>

              <button
                onClick={handleViewHistory}
                className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition shadow-md hover:shadow-lg"
              >
                <History className="w-4 h-4" />
                <span>View History</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {loading && (
              <div className="bg-white rounded-xl shadow-md p-8">
                <LoadingSpinner message="Executing code..." />
              </div>
            )}

            {output && (
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="bg-gray-800 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-semibold text-gray-100">
                      Execution Result
                    </span>
                    {output.ok ? (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-400" />
                    )}
                    <span className="flex items-center space-x-1 text-xs text-green-400">
                      <Clock className="w-3 h-3" />
                      <span>{output.durationMs}ms</span>
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-700">
                        Standard Output (stdout)
                      </span>
                      {output.stdout && (
                        <button
                          onClick={() => handleCopy(output.stdout, 'Output')}
                          className="text-gray-500 hover:text-gray-700 transition"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <pre className="p-3 bg-gray-900 text-green-300 text-sm rounded-lg overflow-x-auto max-h-48 overflow-y-auto font-mono">
                      {output.stdout || '(no output)'}
                    </pre>
                  </div>

                  {output.stderr && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-red-700">
                          Standard Error (stderr)
                        </span>
                        <button
                          onClick={() => handleCopy(output.stderr, 'Error')}
                          className="text-gray-500 hover:text-gray-700 transition"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <pre className="p-3 bg-red-50 text-red-700 text-sm rounded-lg overflow-x-auto max-h-48 overflow-y-auto font-mono border border-red-200">
                        {output.stderr}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!loading && !output && (
              <div className="bg-white rounded-xl shadow-md p-12 text-center text-gray-500">
                <Play className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>Your output will appear here</p>
                <p className="text-sm mt-2">Click "Run Code" to execute your algorithm</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showHistory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            <div className="bg-gray-800 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Execution History</h2>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-400 hover:text-white transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {loadingHistory ? (
                <div className="py-12">
                  <LoadingSpinner message="Loading history..." />
                </div>
              ) : history.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <History className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p>No execution history found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((item) => (
                    <div
                      key={item._id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                      onClick={() => handleLoadFromHistory(item)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {item.ok ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-600" />
                          )}
                          <span className="text-sm font-semibold text-gray-700">
                            {new Date(item.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500 flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{item.durationMs}ms</span>
                        </span>
                      </div>

                      <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto max-h-24 overflow-y-auto font-mono text-gray-700 mb-2">
                        {item.code.substring(0, 200)}
                        {item.code.length > 200 ? '...' : ''}
                      </pre>

                      {item.stdout && (
                        <div className="text-xs">
                          <span className="font-semibold text-gray-600">Output: </span>
                          <span className="text-gray-700">
                            {item.stdout.substring(0, 100)}
                            {item.stdout.length > 100 ? '...' : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DSARunner;
