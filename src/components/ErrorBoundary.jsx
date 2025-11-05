import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 p-4">
          <div className="max-w-2xl bg-white rounded-3xl shadow-2xl p-8">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Something Went Wrong</h2>
              <p className="text-gray-600 mb-6">
                We encountered an unexpected error. This might be due to:
              </p>
            </div>

            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
              <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                <li>Google Maps API billing not enabled</li>
                <li>Missing environment variables</li>
                <li>Firebase configuration issues</li>
                <li>Network connectivity problems</li>
              </ul>
            </div>

            {this.state.error && (
              <details className="mb-6 bg-gray-50 p-4 rounded-xl">
                <summary className="cursor-pointer font-semibold text-gray-700 mb-2">
                  Technical Details (Click to expand)
                </summary>
                <div className="mt-2 text-sm text-gray-600">
                  <p className="font-mono bg-red-50 p-2 rounded mb-2">
                    {this.state.error.toString()}
                  </p>
                  {this.state.errorInfo && (
                    <pre className="text-xs overflow-auto max-h-48 bg-gray-100 p-2 rounded">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  )}
                </div>
              </details>
            )}

            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-gradient-to-r from-primary to-secondary hover:from-indigo-600 hover:to-purple-600 text-white font-semibold py-3 rounded-xl transition duration-300"
              >
                Reload Application
              </button>
              
              <a
                href="/QUICKSTART.md"
                target="_blank"
                className="block w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 rounded-xl transition duration-300 text-center"
              >
                View Setup Guide
              </a>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-xl">
              <p className="text-sm text-gray-600 text-center">
                <strong>Most Common Fix:</strong> Enable Google Maps billing in Google Cloud Console
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
