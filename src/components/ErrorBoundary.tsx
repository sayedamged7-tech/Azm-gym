import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-screen items-center justify-center bg-[#0D100F] p-6 text-[#F5F6F2]"
        >
          <div className="w-full max-w-md rounded-2xl border border-red-500/35 bg-[#151A17] p-6 text-center">
            <h1 className="text-xl font-extrabold text-[#F5F6F2]">حدث خطأ أثناء عرض البيانات</h1>
            <p className="mt-2 text-xs leading-relaxed text-[#A3ADA6]">
              تحقق من اتصالك بالإنترنت أو من تفعيل الإعدادات في Firebase ثم أعد تحميل الصفحة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-[#D4F542] px-6 py-2.5 text-xs font-extrabold text-[#0D100F] hover:bg-[#C3E530]"
            >
              إعادة تحميل البرنامج
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
