import { Component, type ErrorInfo, type ReactNode } from 'react';
import { STORAGE_KEY } from '../lib/votingEngine';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully by the fallback UI.
  }

  private handleReset = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas-slate px-4 text-slate-900">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 text-center">
            <h1 className="font-display text-lg font-bold text-civic-navy">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              An unexpected error occurred while displaying the voting workspace. Resetting local data restores a clean state.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-5 rounded-md bg-ballot-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-ballot-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
            >
              Reset and Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
