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
