import { Component } from 'react';
import { Link } from 'react-router-dom';

/**
 * Lightweight route-level Error Boundary.
 * Shows a clean fallback with Retry and Home actions instead of a blank screen.
 */
export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('[RouteErrorBoundary]', error);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="flex min-h-[60svh] items-center justify-center bg-[#FAF7F3] px-4 py-16 text-center text-[#252E30]">
          <div className="max-w-md rounded-3xl border border-[#252E30]/15 bg-white p-8">
            <h1 className="font-display text-2xl font-semibold text-[#252E30]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#526063]">
              We couldn&apos;t display this page right now. Please try again or return to the homepage.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={this.handleRetry}
                className="min-h-10 rounded-full bg-[#236B79] px-5 text-sm font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
              >
                Try Again
              </button>
              <Link
                to="/"
                className="inline-flex min-h-10 items-center rounded-full border border-[#252E30]/18 bg-[#FAF7F3] px-5 text-sm font-semibold text-[#252E30] hover:bg-[#F4E9DF]"
              >
                Go Home
              </Link>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
