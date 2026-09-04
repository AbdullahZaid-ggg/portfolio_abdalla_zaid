import {
  Component,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react';

export interface ErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  FallbackComponent?: ComponentType<ErrorFallbackProps>;
  resetKey?: unknown;
}

interface ErrorBoundaryState {
  error: Error | null;
}

function toError(value: unknown): Error {
  if (value instanceof Error) return value;
  if (typeof value === 'string') return new Error(value);
  try { return new Error(JSON.stringify(value)); } catch { return new Error(String(value)); }
}

function DefaultFallback({ error, resetError }: ErrorFallbackProps) {
  return (
    <div className="kernel-panic">
      <div className="kernel-panic-content">
        <pre className="kernel-text">
{`[  0.000000] Kernel panic - not syncing: FATAL ERROR
[  0.000001] 
[  0.000002] ${error.message || 'Unknown error occurred'}
[  0.000003] 
[  0.000004] The system has encountered an unexpected exception
[  0.000005] and must be restarted to recover.
[  0.000006] 
[  0.000007] ────────────────────────────────────────────────`}
        </pre>
        {import.meta.env.DEV && (
          <pre className="kernel-dev-info">
            {error.stack || String(error)}
          </pre>
        )}
        <button className="kernel-reboot" type="button" onClick={resetError}>
          [ Reboot System ]
        </button>
      </div>
    </div>
  );
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: toError(error) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', toError(error), info.componentStack);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.error !== null && prevProps.resetKey !== this.props.resetKey) {
      this.resetError();
    }
  }

  resetError = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (error === null) return this.props.children;
    const Fallback = this.props.FallbackComponent ?? DefaultFallback;
    return <Fallback error={error} resetError={this.resetError} />;
  }
}
