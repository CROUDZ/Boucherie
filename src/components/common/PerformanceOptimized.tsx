import { Suspense } from "react";
import { memo } from "react";

interface PerformanceOptimizedProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  priority?: boolean;
  className?: string;
}

const PerformanceOptimized = memo(
  ({
    children,
    fallback = <div className="animate-pulse bg-gray-200 rounded h-8"></div>,
    priority = false,
    className = "",
  }: PerformanceOptimizedProps) => {
    if (priority) {
      return <div className={className}>{children}</div>;
    }

    return (
      <Suspense fallback={fallback}>
        <div className={className}>{children}</div>
      </Suspense>
    );
  },
);

PerformanceOptimized.displayName = "PerformanceOptimized";

export default PerformanceOptimized;
