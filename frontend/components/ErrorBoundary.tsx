'use client'

import React, { ReactNode, Component, ErrorInfo } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <main 
          className="min-h-screen flex flex-col items-center justify-center bg-dark-bg px-md sm:px-lg"
          role="main"
          aria-label="Error screen"
        >
          <div className="text-center max-w-md w-full">
            {/* Error Icon */}
            <div 
              className="mb-lg sm:mb-xl flex justify-center"
              aria-hidden="true"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-error-light rounded-full flex items-center justify-center">
                <span className="text-3xl sm:text-4xl">⚠</span>
              </div>
            </div>

            {/* Error Title */}
            <h1 
              className="text-heading-2 sm:text-heading-1 text-text-light mb-md sm:mb-lg"
              role="alert"
            >
              Something Went Wrong
            </h1>

            {/* Error Description */}
            <p className="text-body-sm sm:text-body text-text-medium mb-lg sm:mb-xl">
              An unexpected error occurred. Please try again or return to the home screen.
            </p>

            {/* Error Details (Development Only) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div 
                className="mb-lg sm:mb-xl bg-dark-secondary rounded-lg p-md sm:p-lg text-left"
                role="region"
                aria-label="Error details"
              >
                <p className="text-caption text-error mb-sm font-mono break-words">
                  {this.state.error.message}
                </p>
              </div>
            )}

            {/* Action Button */}
            <button
              onClick={this.handleReset}
              className="btn-primary text-body-sm sm:text-body w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-bg"
              type="button"
              aria-label="Return to home screen"
            >
              Return to Home
            </button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}
