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
          className="flex min-h-screen items-center justify-center bg-[#F7F8FA] p-6 text-[#111827] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white p-8 text-center dark:border-[#232B36] dark:bg-[#151A22]">
            <h1 className="text-xl font-bold">تعذّر عرض هذه الصفحة مؤقتًا</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
              تأكد من اتصالك بالإنترنت ثم أعد تحميل الصفحة. تم حفظ خطواتك الأخيرة تلقائيًا قدر الإمكان.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-[#0F5C6E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4857]"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
