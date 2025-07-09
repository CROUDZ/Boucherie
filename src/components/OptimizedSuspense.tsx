import { ReactNode, Suspense } from 'react';

interface OptimizedSuspenseProps {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
}

const DefaultFallback = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-gray-50 rounded-lg ${className || 'h-64'}`}>
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-2 border-gray-300 border-t-secondary rounded-full animate-spin"></div>
    </div>
  </div>
);

export function OptimizedSuspense({ 
  children, 
  fallback, 
  className 
}: OptimizedSuspenseProps) {
  return (
    <Suspense fallback={fallback || <DefaultFallback className={className} />}>
      {children}
    </Suspense>
  );
}

export default OptimizedSuspense;
