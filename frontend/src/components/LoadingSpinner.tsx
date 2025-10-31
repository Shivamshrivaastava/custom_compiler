import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
}

function LoadingSpinner({ message = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className="flex items-center justify-center space-x-2 text-blue-600">
      <Loader2 className="w-5 h-5 animate-spin" />
      <span className="font-medium">{message}</span>
    </div>
  );
}

export default LoadingSpinner;
