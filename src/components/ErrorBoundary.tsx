import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-danger-bg">
          <div className="max-w-md w-full bg-surface-elevated border border-danger rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-danger-bg rounded-full flex items-center justify-center">
                <span className="text-2xl">⚠️</span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-text">Something Went Wrong</h2>
                <p className="text-sm text-muted">An error occurred while loading this section</p>
              </div>
            </div>

            {this.state.error && (
              <div className="bg-surface border border-border rounded-lg p-3 mb-4">
                <p className="text-xs text-muted font-mono">
                  {this.state.error.message}
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => window.location.reload()}
                className="flex-1 py-2.5 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold"
              >
                🔄 Reload Page
              </button>
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: undefined });
                }}
                className="flex-1 py-2.5 border border-border rounded-lg hover:bg-surface transition-all font-semibold"
              >
                Try Again
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-muted text-center">
                If the problem persists, please contact support
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
