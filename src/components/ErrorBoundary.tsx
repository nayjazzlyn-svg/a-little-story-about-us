import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi kendala yang tidak terduga.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application error boundary caught:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#10182C] text-[#FFF9FC] flex items-center justify-center px-6">
          <div className="max-w-md w-full rounded-2xl bg-[#1B2742]/90 border border-[#F2B8CF]/20 p-8 text-center space-y-4">
            <h1 className="font-serif text-3xl text-[#FFF9FC]">Ups, ceritanya sempat terhenti</h1>
            <p className="text-sm text-[#C9BCE8] leading-relaxed">
              Ada sedikit gangguan teknis, tapi progres dan tulisan kamu tetap aman tersimpan.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-[#F2B8CF] text-[#10182C] font-medium text-sm hover:bg-[#D99BB7] transition-colors cursor-pointer"
            >
              Kembali ke cerita
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
