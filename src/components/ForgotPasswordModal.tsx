import { useState } from 'react';
import { User } from '../types';
import { getUsers, saveUsers } from '../utils/auth';

interface ForgotPasswordModalProps {
  onClose: () => void;
}

export default function ForgotPasswordModal({ onClose }: ForgotPasswordModalProps) {
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [mobile, setMobile] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [foundUser, setFoundUser] = useState<User | null>(null);

  const handleFindUser = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!mobile || mobile.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    const users = getUsers();
    const user = users.find(u => u.mobile === mobile);

    if (!user) {
      setError('No account found with this mobile number');
      return;
    }

    setFoundUser(user);
    setStep('reset');
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Update password
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === foundUser?.id);
    
    if (userIndex === -1) {
      setError('User not found');
      return;
    }

    users[userIndex].password = newPassword;
    saveUsers(users);

    setSuccess('Password reset successful! You can now login with your new password.');
    setTimeout(() => {
      onClose();
    }, 3000);
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface-elevated border border-border w-full max-w-md rounded-lg shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <div>
              <h2 className="text-xl font-bold text-text flex items-center gap-2">
                <span className="text-2xl">🔐</span>
                Forgot Password
              </h2>
              <p className="text-muted text-sm mt-1">Reset your password</p>
            </div>
            <button onClick={onClose} className="text-muted hover:text-text transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-success-bg border border-success rounded-lg text-success flex items-center gap-3 animate-slide-in-bottom">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {success}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-danger-bg border border-danger rounded-lg text-danger flex items-center gap-3 animate-slide-in-bottom">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {step === 'request' ? (
            /* Step 1: Find User */
            <form onSubmit={handleFindUser} className="space-y-5">
              <div>
                <label className="section-label block mb-2">
                  Mobile Number <span className="text-danger">*</span>
                </label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-3 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all text-lg"
                  placeholder="9876543210"
                  maxLength={10}
                  autoFocus
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <span className="font-bold">ℹ️ Note:</span> Enter the mobile number associated with your account. 
                  If you don't have access to this number, contact your admin.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-bold flex items-center justify-center gap-2 card-hover-lift"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Find Account
              </button>
            </form>
          ) : (
            /* Step 2: Reset Password */
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div className="bg-surface-elevated p-4 rounded-lg border border-border mb-4">
                <p className="text-sm text-muted mb-1">Account Found:</p>
                <p className="font-semibold text-text">{foundUser?.name}</p>
                <p className="text-sm text-muted">{foundUser?.mobile}</p>
              </div>

              <div>
                <label className="section-label block mb-2">
                  New Password <span className="text-danger">*</span>
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all text-lg"
                  placeholder="Enter new password"
                  minLength={6}
                />
              </div>

              <div>
                <label className="section-label block mb-2">
                  Confirm Password <span className="text-danger">*</span>
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all text-lg"
                  placeholder="Confirm new password"
                  minLength={6}
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <span className="font-bold">🔒 Password Requirements:</span>
                  <ul className="mt-2 space-y-1 text-xs">
                    <li>• Minimum 6 characters</li>
                    <li>• Use letters, numbers, and special characters</li>
                  </ul>
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep('request');
                    setMobile('');
                    setFoundUser(null);
                    setError('');
                  }}
                  className="flex-1 py-3 border-2 border-border rounded-lg hover:bg-surface transition-all font-semibold"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-bold flex items-center justify-center gap-2 card-hover-lift"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Reset Password
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
