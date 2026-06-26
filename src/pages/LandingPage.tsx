interface LandingPageProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
}

export default function LandingPage({ onLoginClick, onSignupClick }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-surface">
      {/* Navigation */}
      <nav className="border-b border-border bg-surface-elevated sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-brand to-brand-hover rounded-lg flex items-center justify-center shadow-brand">
                <span className="text-white font-mono font-bold text-lg">Y</span>
              </div>
              <span className="text-xl font-bold text-text">YUGAM PULSE</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={onLoginClick}
                className="text-text hover:text-brand font-medium transition-colors"
              >
                Login
              </button>
              <button 
                onClick={onSignupClick}
                className="btn-primary"
              >
                Start Free Trial
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Compact */}
      <section className="py-12 sm:py-20 bg-gradient-to-b from-brand-subtle/50 to-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text mb-4 leading-tight">
            Manage Your Leads{' '}
            <span className="text-gradient bg-gradient-to-r from-brand to-brand-hover bg-clip-text text-transparent">
              Like a Pro
            </span>
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto mb-6">
            The simplest CRM for Indian SMBs. Never forget to follow up again.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
            <button 
              onClick={onSignupClick}
              className="btn-primary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4"
            >
              Start Free Trial
            </button>
            <button 
              onClick={onLoginClick}
              className="btn-secondary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4"
            >
              Login
            </button>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            ✓ No credit card required • ✓ All features free • ✓ Unlimited users
          </p>
        </div>
      </section>

      {/* Features Section - Ultra Compact */}
      <section className="py-12 bg-surface-elevated">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 md:gap-6">
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-brand-subtle rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <span className="text-xl sm:text-2xl">📊</span>
              </div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">Track Leads</h3>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-brand-subtle rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <span className="text-xl sm:text-2xl">📱</span>
              </div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">WhatsApp</h3>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-brand-subtle rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <span className="text-xl sm:text-2xl">📞</span>
              </div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">Click to Call</h3>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-brand-subtle rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <span className="text-xl sm:text-2xl">⏰</span>
              </div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">Reminders</h3>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-brand-subtle rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <span className="text-xl sm:text-2xl">✅</span>
              </div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">Simple</h3>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-brand-subtle rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <span className="text-xl sm:text-2xl">🇮🇳</span>
              </div>
              <h3 className="text-xs sm:text-sm font-semibold text-text">Made for India</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section - Ultra Compact */}
      <section className="py-12 bg-surface">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-text mb-6 sm:mb-8">
            Simple Pricing
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {/* Free Plan */}
            <div className="card-elevated p-4 sm:p-6">
              <h3 className="text-xl sm:text-2xl font-bold text-text mb-2">Free</h3>
              <div className="mb-4">
                <span className="text-3xl sm:text-4xl font-bold text-text">₹0</span>
                <span className="text-muted text-sm sm:text-base"> / 6 months</span>
              </div>
              <ul className="space-y-2 mb-4 sm:mb-6 text-xs sm:text-sm">
                <li className="flex items-center gap-2">
                  <span className="text-success">✓</span>
                  All features
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-success">✓</span>
                  Unlimited users
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-success">✓</span>
                  WhatsApp integration
                </li>
              </ul>
              <button 
                onClick={onSignupClick}
                className="w-full btn-secondary text-sm sm:text-base"
              >
                Start Free
              </button>
            </div>

            {/* Pro Plan */}
            <div className="card-elevated p-4 sm:p-6 border-2 border-brand relative">
              <div className="absolute -top-2 sm:-top-3 left-1/2 -translate-x-1/2">
                <span className="px-2 sm:px-3 py-1 bg-brand text-white text-[10px] sm:text-xs font-bold rounded-full">
                  POPULAR
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-text mb-2">Pro</h3>
              <div className="mb-4">
                <span className="text-3xl sm:text-4xl font-bold text-text">₹299</span>
                <span className="text-muted text-sm sm:text-base"> / month</span>
              </div>
              <p className="text-[10px] sm:text-xs text-warning mb-4">
                +18% GST
              </p>
              <ul className="space-y-2 mb-4 sm:mb-6 text-xs sm:text-sm">
                <li className="flex items-center gap-2">
                  <span className="text-success">✓</span>
                  Everything in Free
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-success">✓</span>
                  Unlimited leads
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-success">✓</span>
                  Priority support
                </li>
              </ul>
              <button className="w-full btn-primary text-sm sm:text-base">
                Start Pro
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section - Ultra Compact */}
      <section className="py-12 bg-surface-elevated">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-text mb-6 sm:mb-8">
            FAQs
          </h2>
          <div className="space-y-3">
            <details className="card-elevated p-3 sm:p-4 group">
              <summary className="font-semibold text-text text-sm sm:text-base cursor-pointer flex justify-between items-center">
                How does free trial work?
                <span className="text-muted group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-muted mt-2 text-xs sm:text-sm">
                Get 6 months free with all features. No credit card required. Upgrade anytime.
              </p>
            </details>
            <details className="card-elevated p-3 sm:p-4 group">
              <summary className="font-semibold text-text text-sm sm:text-base cursor-pointer flex justify-between items-center">
                Need credit card?
                <span className="text-muted group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-muted mt-2 text-xs sm:text-sm">
                No! Free trial doesn't require a credit card. Upgrade when ready.
              </p>
            </details>
            <details className="card-elevated p-3 sm:p-4 group">
              <summary className="font-semibold text-text text-sm sm:text-base cursor-pointer flex justify-between items-center">
                Can I upgrade later?
                <span className="text-muted group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-muted mt-2 text-xs sm:text-sm">
                Yes! Upgrade from Free to Pro anytime. Your data stays intact.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* CTA Section - Ultra Compact */}
      <section className="py-12 bg-brand">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 sm:mb-6">
            Ready to Start?
          </h2>
          <p className="text-base sm:text-lg text-white/80 mb-6 sm:mb-8">
            Start your 6-month free trial. No credit card required.
          </p>
          <button 
            onClick={onSignupClick}
            className="bg-white text-brand text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-white/90 transition-colors"
          >
            Start Free Trial
          </button>
        </div>
      </section>

      {/* Footer - Ultra Compact */}
      <footer className="bg-surface-elevated border-t border-border py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-3 sm:mb-0">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-brand to-brand-hover rounded-lg flex items-center justify-center">
                <span className="text-white font-mono font-bold text-sm sm:text-lg">Y</span>
              </div>
              <span className="text-base sm:text-lg font-bold text-text">YUGAM PULSE</span>
            </div>
          </div>
          <div className="mt-3 text-center text-xs text-muted">
            © 2025 YUGAM PULSE
          </div>
          <div className="mt-1 text-center text-xs text-muted">
            Demo: admin@yugam.com / admin123
          </div>
        </div>
      </footer>
    </div>
  );
}
