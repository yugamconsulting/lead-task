interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  lines?: number;
  className?: string;
}

export default function Skeleton({ variant = 'text', width, height, lines = 1, className = '' }: SkeletonProps) {
  const baseClasses = 'bg-border-light animate-pulse rounded';
  
  const variantClasses = {
    text: 'h-4',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
    card: 'rounded-lg p-4 space-y-3',
  };

  const style = {
    width: width || (variant === 'circular' ? height || '40px' : '100%'),
    height: variant !== 'card' ? (height || (variant === 'text' ? '16px' : '100%')) : undefined,
  };

  if (variant === 'card') {
    return (
      <div className={`${baseClasses} ${variantClasses.card} ${className}`} style={style}>
        <div className="flex items-center gap-3">
          <Skeleton variant="circular" width="40px" height="40px" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="40%" />
          </div>
        </div>
        <Skeleton variant="text" lines={2} />
      </div>
    );
  }

  return (
    <>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`${baseClasses} ${variantClasses[variant]} ${className}`}
          style={style}
        />
      ))}
    </>
  );
}
