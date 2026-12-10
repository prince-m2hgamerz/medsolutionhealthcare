"use client";

import React, { useEffect } from "react";

interface ErrorBoundaryState {
  error: Error | null;
}

class ClientErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error) {
    if (process.env.NEXT_PUBLIC_ROLLBAR_CLIENT_TOKEN) {
      import("rollbar")
        .then(({ default: Rollbar }) => {
          import("@/lib/rollbar").then(({ clientConfig }) => {
            const client = new Rollbar(clientConfig);
            client.error(error);
          });
        })
        .catch(() => {});
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-canvas">
          <div className="text-center space-y-4 p-8 max-w-md">
            <h1 className="text-heading-lg text-on-primary">Something went wrong</h1>
            <p className="text-link-cool-2 text-sm">
              {this.state.error?.message || "An unexpected error occurred."}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary text-sm"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function RollbarProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_ROLLBAR_CLIENT_TOKEN) return;

    const loadRollbar = () => {
      Promise.all([import("rollbar"), import("@/lib/rollbar")])
        .then(([{ default: Rollbar }, { clientConfig }]) => {
          new Rollbar(clientConfig);
        })
        .catch(() => {});
    };

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(loadRollbar, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(loadRollbar, 1500);
    return () => clearTimeout(timer);
  }, []);

  return <ClientErrorBoundary>{children}</ClientErrorBoundary>;
}
