import { Link, useLocation } from 'react-router-dom';
import { Code2, Home, Box } from 'lucide-react';

function Navbar() {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2 text-xl font-bold text-gray-800 hover:text-blue-600 transition">
            <Code2 className="w-6 h-6" />
            <span>JS Compiler</span>
          </Link>

          <div className="flex space-x-1">
            <Link
              to="/"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition ${
                isActive('/')
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>

            <Link
              to="/react-compiler"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition ${
                isActive('/react-compiler')
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>React Compiler</span>
            </Link>

            <Link
              to="/dsa-runner"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition ${
                isActive('/dsa-runner')
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Box className="w-4 h-4" />
              <span>DSA Runner</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
