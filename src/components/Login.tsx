import { useState } from 'react';

interface LoginProps {
  onCancel: () => void;
}

export default function Login({ onCancel }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = () => {
    setIsLoading(true);
    setError('');

    // Simple validation
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email');
      setIsLoading(false);
      return;
    }

    if (!password) {
      setError('Please enter a password');
      setIsLoading(false);
      return;
    }

    // Check for default admin credentials
    const DEFAULT_ADMIN_EMAIL = 'admin@yugam.com';
    const DEFAULT_ADMIN_PASSWORD = 'admin123';

    if (email === DEFAULT_ADMIN_EMAIL && password === DEFAULT_ADMIN_PASSWORD) {
      // Create admin user and save to localStorage
      const adminUser = {
        id: 'admin-user',
        name: 'Admin',
        email: DEFAULT_ADMIN_EMAIL,
        mobile: '9999999999',
        password: DEFAULT_ADMIN_PASSWORD,
        role: 'admin' as const,
        createdAt: new Date().toISOString(),
        isActive: true,
      };

      localStorage.setItem('chn_user', JSON.stringify(adminUser));
      
      // Reload to show app
      window.location.reload();
    } else {
      setError('Invalid credentials. Use: admin@yugam.com / admin123');
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    setError('');
    
    // Simulate Google Sign-in (in production, integrate with Firebase or Google OAuth)
    setTimeout(() => {
      const googleUser = {
        id: 'google-user-' + Date.now(),
        name: 'Google User',
        email: email || 'user@gmail.com',
        mobile: '9999999999',
        password: '',
        role: 'admin' as const,
        createdAt: new Date().toISOString(),
        isActive: true,
        authProvider: 'google',
      };

      localStorage.setItem('chn_user', JSON.stringify(googleUser));
      window.location.reload();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-surface-elevated border border-border max-w-md w-full rounded-lg shadow-xl">
        <div className="p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-brand to-brand-hover rounded-lg flex items-center justify-center mx-auto mb-4 shadow-brand">
              <span className="text-white font-mono font-bold text-2xl">Y</span>
            </div>
            <h2 className="text-2xl font-bold text-text">Welcome Back</h2>
            <p className="text-muted mt-2">Login to your account</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-danger-bg border border-danger rounded-lg">
              <p className="text-danger text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            {/* Google Sign-in Button */}
            <button 
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full py-3 bg-white border-2 border-border rounded-lg hover:bg-surface transition-all font-semibold flex items-center justify-center gap-2 text-text"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-surface-elevated text-muted">Or continue with email</span>
              </div>
            </div>

            <div>
              <label className="section-label block mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field w-full"
                placeholder="you@company.com"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="section-label block mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field w-full"
                placeholder="Your password"
                disabled={isLoading}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleLogin();
                  }
                }}
              />
            </div>

            <button 
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>

            <div className="mt-4 p-3 bg-surface border border-border rounded-lg">
              <p className="text-xs text-muted text-center mb-2">Default Admin Credentials:</p>
              <p className="text-xs text-text text-center font-mono">Email: admin@yugam.com</p>
              <p className="text-xs text-text text-center font-mono">Password: admin123</p>
            </div>
            
            <button 
              onClick={onCancel}
              className="w-full text-center text-sm text-muted hover:text-text mt-2"
              disabled={isLoading}
            >
              Back to Landing Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
