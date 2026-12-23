import { Component, type ErrorInfo, type ReactNode } from 'react';
import { BrandLogo } from './BrandLogo';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SolarSystem ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#05060b] px-6 text-center">
          <BrandLogo className="mb-4 h-12 w-12" />
          <h2 className="text-xl font-semibold text-white">
            {this.props.fallbackTitle ?? '3D view could not initialize'}
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            WebGL may be disabled or unsupported on this device. ({this.state.message})
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-5 rounded-full bg-sky-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-sky-400"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
