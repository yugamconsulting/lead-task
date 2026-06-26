interface LandingPageProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
}

export default function LandingPage({ onLoginClick, onSignupClick }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Navigation */}
      <nav className="border-b border-border bg-surface-elevated sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-brand to-brand-hover rounded-lg flex items-center justify-center shadow-brand">
                <span className="text-white font-mono font-bold text-base sm:text-lg">Y</span>
              </div>
              <span className="text-lg sm:text-xl font-bold text-text">YUGAM PULSE</span>
            </div>
            <div className="flex items-center gap-3 sm:gap-4">
              <button 
                onClick={onLoginClick}
                className="text-text hover:text-brand font-medium transition-colors text-sm sm:text-base"
              >
                Login
              </button>
              <button 
                onClick={onSignupClick}
                className="btn-primary text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-2.5"
              >
                Start Free
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content - Ultra Minimal (One Screen) */}
      <main className="flex-1 flex flex-col justify-center py-8 sm:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          {/* Hero */}
          <div className="text-center mb-8 sm:mb-12 relative">
            {/* Animated Background Elements */}
            <div className="absolute top-0 left-1/4 w-32 h-32 bg-brand/5 rounded-full blur-2xl animate-pulse"></div>
            <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-brand-hover/5 rounded-full blur-3xl animate-pulse delay-700"></div>
            
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-brand/10 to-brand-hover/10 border border-brand/20 mb-6 backdrop-blur-sm">
              <span className="text-xs sm:text-sm font-bold text-brand">🚀 Trusted by 500+ Businesses</span>
            </div>

            {/* Main Headline - Variable Sizes */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black mb-4 sm:mb-6 leading-[1.1] tracking-tight">
              <span className="block text-text drop-shadow-sm">Manage Leads</span>
              <span className="block mt-2 bg-gradient-to-r from-brand via-brand-hover to-purple-600 bg-clip-text text-transparent animate-gradient-x">
                Like a Pro
              </span>
            </h1>

            {/* Subheadline with Highlight */}
            <p className="text-base sm:text-lg lg:text-xl xl:text-2xl font-medium text-muted max-w-2xl mx-auto mb-6 sm:mb-8 leading-relaxed">
              The <span className="text-brand font-bold">simplest CRM</span> built for{' '}
              <span className="relative inline-block">
                <span className="relative z-10 text-brand-hover font-extrabold">Indian SMBs</span>
                <span className="absolute bottom-1 left-0 w-full h-2.5 sm:h-3 bg-yellow-300/40 -rotate-1"></span>
              </span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-6 sm:mb-8">
              <button 
                onClick={onSignupClick}
                className="group relative px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-brand to-brand-hover text-white font-bold text-sm sm:text-base lg:text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 overflow-hidden min-w-[160px]"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Start Free Trial
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-brand-hover to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
              
              <button 
                onClick={onLoginClick}
                className="px-6 sm:px-8 py-3 sm:py-4 bg-white text-text font-bold text-sm sm:text-base lg:text-lg rounded-xl shadow-md hover:shadow-lg border-2 border-border hover:border-brand/30 transform hover:-translate-y-1 transition-all duration-300 min-w-[160px]"
              >
                Login to Dashboard
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6 text-xs sm:text-sm text-muted font-medium">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>No Credit Card</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-brand rounded-full animate-pulse delay-300"></div>
                <span>Free Forever Plan</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse delay-500"></div>
                <span>Setup in 2 Min</span>
              </div>
            </div>
          </div>

          {/* Features - Only 4 Key Features */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="text-center p-3 sm:p-4 bg-surface-elevated rounded-lg">
              <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">📊</div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">Track Leads</h3>
            </div>
            <div className="text-center p-3 sm:p-4 bg-surface-elevated rounded-lg">
              <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">📱</div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">WhatsApp</h3>
            </div>
            <div className="text-center p-3 sm:p-4 bg-surface-elevated rounded-lg">
              <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">⏰</div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">Reminders</h3>
            </div>
            <div className="text-center p-3 sm:p-4 bg-surface-elevated rounded-lg">
              <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">✅</div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">Simple</h3>
            </div>
          </div>

          {/* Pricing - Side by Side */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {/* Free Plan */}
            <div className="card-elevated p-3 sm:p-5">
              <h3 className="text-lg sm:text-xl font-bold text-text mb-1">Free</h3>
              <div className="mb-2 sm:mb-3">
                <span className="text-2xl sm:text-3xl font-bold text-text">₹0</span>
                <span className="text-muted text-xs sm:text-sm"> / 6 mo</span>
              </div>
              <ul className="space-y-1 mb-3 sm:mb-4 text-[10px] sm:text-xs">
                <li className="flex items-center gap-1.5">
                  <span className="text-success">✓</span>
                  200 leads
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-success">✓</span>
                  All features
                </li>
              </ul>
              <button 
                onClick={onSignupClick}
                className="w-full btn-secondary text-xs sm:text-sm py-1.5 sm:py-2"
              >
                Start Free
              </button>
            </div>

            {/* Pro Plan */}
            <div className="card-elevated p-3 sm:p-5 border-2 border-brand relative">
              <div className="absolute -top-1.5 sm:-top-2 left-1/2 -translate-x-1/2">
                <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 bg-brand text-white text-[8px] sm:text-[10px] font-bold rounded-full">
                  POPULAR
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-text mb-1">Pro</h3>
              <div className="mb-2 sm:mb-3">
                <span className="text-2xl sm:text-3xl font-bold text-text">₹299</span>
                <span className="text-muted text-xs sm:text-sm"> / mo</span>
              </div>
              <ul className="space-y-1 mb-3 sm:mb-4 text-[10px] sm:text-xs">
                <li className="flex items-center gap-1.5">
                  <span className="text-success">✓</span>
                  Unlimited leads
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-success">✓</span>
                  Priority support
                </li>
              </ul>
              <button className="w-full btn-primary text-xs sm:text-sm py-1.5 sm:py-2">
                Start Pro
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer - Simple */}
      <footer className="border-t border-border py-4 sm:py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-brand to-brand-hover rounded-lg flex items-center justify-center">
                <span className="text-white font-mono font-bold text-xs sm:text-sm">Y</span>
              </div>
              <span className="text-sm font-bold text-text">YUGAM PULSE</span>
            </div>
            <div className="text-xs text-muted">
              © 2025 Yugam Pulse
            </div>
          </div>
          <div className="mt-2 text-center text-[10px] sm:text-xs text-muted">
            Demo: admin@yugam.com / admin123
          </div>
        </div>
      </footer>
    </div>
  );
}
