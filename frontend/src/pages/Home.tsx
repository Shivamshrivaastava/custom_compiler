import { Link } from 'react-router-dom';
import { Code2, Box, ArrowRight } from 'lucide-react';

function Home() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 text-white">
      <div className="max-w-6xl mx-auto px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
              Custom JavaScript Compiler
            </h1>
            <p className="text-xl sm:text-2xl text-blue-100 max-w-3xl mx-auto">
              Run and compile your ReactJS or DSA code instantly in the browser!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Link
              to="/react-compiler"
              className="group flex items-center space-x-3 px-8 py-4 bg-white text-blue-700 rounded-xl font-semibold hover:shadow-2xl hover:scale-105 transition-all duration-200 w-full sm:w-auto"
            >
              <Code2 className="w-6 h-6" />
              <span>React Compiler</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/dsa-runner"
              className="group flex items-center space-x-3 px-8 py-4 bg-white text-cyan-700 rounded-xl font-semibold hover:shadow-2xl hover:scale-105 transition-all duration-200 w-full sm:w-auto"
            >
              <Box className="w-6 h-6" />
              <span>DSA Runner</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-16 max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition">
              <div className="flex items-center space-x-3 mb-3">
                <Code2 className="w-8 h-8" />
                <h3 className="text-xl font-bold">React Compiler</h3>
              </div>
              <p className="text-blue-100">
                Compile JSX to JavaScript and render React components on the server.
                Test your React code with server-side rendering capabilities.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition">
              <div className="flex items-center space-x-3 mb-3">
                <Box className="w-8 h-8" />
                <h3 className="text-xl font-bold">DSA Runner</h3>
              </div>
              <p className="text-blue-100">
                Execute JavaScript algorithms with custom input.
                Perfect for testing data structures, algorithms, and competitive programming solutions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
