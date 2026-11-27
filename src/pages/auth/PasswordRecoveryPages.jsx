/**
 * PasswordRecoveryPages.jsx
 * Forgot Password + Reset Password pages for Admin & Employee portals.
 * Routes: /admin/forgot-password, /admin/reset-password
 *         /employee/forgot-password, /employee/reset-password
 */

import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';

// ── Shared card wrapper ─────────────────────────────────────────────────────
function AuthCard({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f1b35] via-[#1a2d55] to-[#1e3a5f] px-4 py-12">
      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 shadow-lg mb-4">
            <span className="text-white font-black text-xl">TPS</span>
          </div>
          <h1 className="text-white font-bold text-2xl tracking-tight">TRUE POWER SOLUTIONS</h1>
          <p className="text-blue-300 text-sm mt-1">CRM Portal</p>
        </div>
        {/* Card */}
        <div className="bg-white dark:bg-[#1a2035] rounded-2xl shadow-2xl p-8 space-y-6">
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Forgot Password Page ────────────────────────────────────────────────────
export function ForgotPasswordPage({ portal = 'admin' }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const loginPath = portal === 'employee' ? '/employee/login' : '/admin/login';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return setError('Please enter your email address.');
    setError('');
    setLoading(true);
    try {
      await api.forgotPassword(email.trim().toLowerCase());
      setSent(true);
    } catch (err) {
      // Always show success to prevent user enumeration
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard>
      {sent ? (
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/30 mx-auto">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Check your email</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            If <strong className="text-gray-700 dark:text-gray-300">{email}</strong> is registered, we have sent a password reset link. Check your inbox and spam folder.
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">The link expires in 30 minutes.</p>
          <Link
            to={loginPath}
            className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline mt-2"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Sign In
          </Link>
        </div>
      ) : (
        <>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Forgot your password?</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Enter your registered email and we will send you a reset link.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#242b42] text-gray-900 dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg text-sm transition-colors shadow"
            >
              {loading ? 'Sending…' : 'Send Reset Link'}
            </button>
          </form>

          <div className="text-center">
            <Link
              to={loginPath}
              className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Sign In
            </Link>
          </div>
        </>
      )}
    </AuthCard>
  );
}

// ── Reset Password Page ─────────────────────────────────────────────────────
export function ResetPasswordPage({ portal = 'admin' }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const loginPath = portal === 'employee' ? '/employee/login' : '/admin/login';

  const validate = () => {
    if (!token) return 'Invalid or missing reset token. Please request a new reset link.';
    if (newPassword.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Za-z]/.test(newPassword) || !/[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword)) {
      return 'Password must contain letters and at least one number or symbol.';
    }
    if (newPassword !== confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return setError(err);
    setError('');
    setLoading(true);
    try {
      await api.resetPassword(token, newPassword);
      setSuccess(true);
      setTimeout(() => navigate(loginPath, { replace: true }), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Reset failed. The link may have expired. Please request a new one.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthCard>
        <div className="text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Invalid Reset Link</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">This reset link is invalid or has expired.</p>
          <Link to={portal === 'employee' ? '/employee/forgot-password' : '/admin/forgot-password'} className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">
            Request a new reset link
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      {success ? (
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/30 mx-auto">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Password Reset!</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Your password has been updated successfully. Redirecting to Sign In…</p>
          <Link to={loginPath} className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">
            Sign In now
          </Link>
        </div>
      ) : (
        <>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Set New Password</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Choose a strong password with at least 8 characters, including letters and a number or symbol.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  autoFocus
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#242b42] text-gray-900 dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#242b42] text-gray-900 dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password strength hint */}
            {newPassword && (
              <div className="text-xs space-y-1">
                <div className={`flex items-center gap-1.5 ${newPassword.length >= 8 ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${newPassword.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`} />
                  At least 8 characters
                </div>
                <div className={`flex items-center gap-1.5 ${/[A-Za-z]/.test(newPassword) && /[\d!@#$%^&*()]/.test(newPassword) ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${/[A-Za-z]/.test(newPassword) && /[\d!@#$%^&*()]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-300'}`} />
                  Letters + number or symbol
                </div>
                <div className={`flex items-center gap-1.5 ${confirmPassword && newPassword === confirmPassword ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${confirmPassword && newPassword === confirmPassword ? 'bg-green-500' : 'bg-gray-300'}`} />
                  Passwords match
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg text-sm transition-colors shadow"
            >
              {loading ? 'Updating…' : 'Update Password'}
            </button>
          </form>

          <div className="text-center">
            <Link
              to={loginPath}
              className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Sign In
            </Link>
          </div>
        </>
      )}
    </AuthCard>
  );
}

export default { ForgotPasswordPage, ResetPasswordPage };
