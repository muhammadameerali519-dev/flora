import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('FLORA LUXE Runtime Error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF9FC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-[28px] border border-[#F1D6E2] p-8 text-center shadow-xl space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#FFF0F6] border border-[#F1D6E2] flex items-center justify-center mx-auto text-[#E94F91]">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-black text-[#241B20] uppercase tracking-tight">
              Service Interruption
            </h2>
            <p className="text-xs text-[#806F77] leading-relaxed">
              We encountered an unexpected issue while communicating with our database. Please refresh to restore your session.
            </p>
            <div className="p-3 rounded-xl bg-[#FFF9FC] border border-[#F1D6E2] text-[10px] font-mono text-[#806F77] break-all max-h-28 overflow-y-auto">
              {this.state.errorMessage}
            </div>
            <button
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E94F91] hover:bg-[#C93673] text-white text-xs font-bold uppercase tracking-wider shadow-md transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload Storefront</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
