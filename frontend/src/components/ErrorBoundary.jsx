import React from 'react'

class ErrorBoundary extends React.Component {
  state = { hasError: false, message: '' }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering issue interrupted this view.',
    }
  }

  componentDidCatch(err, info) {
    console.error('[ErrorBoundary]', err, info)
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' })
    if (this.props.onReset) this.props.onReset()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-2xl mx-auto my-6 bg-[#FFFDF8] border border-[#2D352B]/10 rounded-2xl overflow-hidden shadow-xs">
          <div className="h-44 w-full overflow-hidden bg-[#F5D9C8]">
            <img
              src="/images/handover-boxes.png"
              alt="Community volunteers coordinating food boxes"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 space-y-4">
            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F5D9C8] text-[#D65F45]">
              Temporary hiccup
            </span>
            <div>
              <h2 className="text-xl font-bold text-[#2D352B]">
                We couldn&apos;t load this screen right now
              </h2>
              <p className="text-sm text-[#2D352B]/75 mt-1">
                Something unexpected happened while displaying this page. Your saved donations, users, and tasks are safe.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#FFF8ED] border border-[#D65F45]/30 text-xs text-[#8F3522] font-mono">
              {this.state.message}
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="bg-[#557A46] hover:bg-[#466639] text-[#FFFDF8] text-sm font-semibold px-4 py-2 rounded-lg transition"
              >
                Retry Page
              </button>
              <button
                type="button"
                onClick={this.handleRetry}
                className="bg-[#DDE8D5] hover:bg-[#cfdec4] text-[#2D352B] text-sm font-semibold px-4 py-2 rounded-lg transition"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
