import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { useAuth, getHomeRouteForUser } from '../../context/AuthContext';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getHomeRouteForUser(user), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setSuccess('');

    const trimmedUser = username.trim();
    if (!trimmedUser) return setError('Please enter your email or username.');
    if (!password) return setError('Please enter your password.');

    setLoading(true);
    try {
      const result = await login(trimmedUser, password, rememberMe);
      if (result.success) {
        const dest = getHomeRouteForUser(result.user);
        setSuccess(
          result.user?.mustChangePassword
            ? 'Temporary password accepted. Redirecting to password setup...'
            : 'Authentication successful. Redirecting to workspace...'
        );
        setTimeout(() => navigate(dest, { replace: true }), 350);
      } else {
        setError(result.message || 'Invalid email or password');
      }
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-[#F4F7FC] dark:bg-[#0D1324]">
      {/* Left Branding Panel (Desktop & Tablet Split) */}
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10 xl:p-14 bg-gradient-to-br from-[#081C3A] via-[#0B2A5B] to-[#0757C8] text-white overflow-hidden">
        {/* Subtle Engineering / Water Ring Graphics */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -top-12 -right-12 w-72 h-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 w-[28rem] h-[28rem] rounded-full bg-[#00A8E8]/10 blur-2xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)',
            backgroundSize: '28px 28px'
          }}
        />

        {/* Top Brand Identity */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link
            to="/"
            title="Go to True Power Solutions Homepage"
            className="group inline-flex items-center gap-3.5 focus:outline-none"
          >
            <div className="bg-white/95 rounded-xl px-3 py-2 shadow-md group-hover:scale-[1.02] transition-transform">
              <img
                src="/assets/images/tps-logo.png"
                alt="TRUE POWER SOLUTIONS"
                className="h-9 w-auto object-contain"
              />
            </div>
            <div>
              <div className="font-heading font-bold text-base tracking-wide text-white group-hover:text-[#FF8A24] transition-colors">
                TRUE POWER SOLUTIONS
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-200">
                CRM Administration Portal
              </div>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-white transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Site</span>
          </Link>
        </div>

        {/* Center Welcome Copy */}
        <div className="relative z-10 max-w-md space-y-5">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold tracking-wider uppercase text-blue-100">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FF8A24]" />
            Enterprise Operations Workspace
          </span>

          <h1 className="font-heading font-bold text-3xl xl:text-4xl leading-tight text-white">
            Powering Sales, Service &amp; Water Engineering Operations.
          </h1>

          <p className="text-sm text-blue-100/85 leading-relaxed">
            Manage sales leads, customer installations, technician service dispatch, AMC contracts, and team performance from one unified platform.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-xl bg-white/[0.07] border border-white/10 p-3">
              <div className="text-xs font-bold text-white">Lead Pipeline</div>
              <div className="text-[11px] text-blue-200/80 mt-0.5">Track &amp; convert</div>
            </div>
            <div className="rounded-xl bg-white/[0.07] border border-white/10 p-3">
              <div className="text-xs font-bold text-white">Service Desk</div>
              <div className="text-[11px] text-blue-200/80 mt-0.5">Dispatch &amp; AMC</div>
            </div>
            <div className="rounded-xl bg-white/[0.07] border border-white/10 p-3">
              <div className="text-xs font-bold text-white">Role Security</div>
              <div className="text-[11px] text-blue-200/80 mt-0.5">RBAC protected</div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="relative z-10 flex items-center justify-between text-xs text-blue-200/75 border-t border-white/10 pt-4">
          <span>© {new Date().getFullYear()} TRUE POWER SOLUTIONS</span>
          <span>Salem, Tamil Nadu</span>
        </div>
      </div>

      {/* Right Authentication Column */}
      <div className="lg:col-span-6 flex flex-col justify-center items-center px-4 py-6 sm:px-8 lg:py-4 overflow-y-auto lg:overflow-hidden">
        {/* Compact Mobile Branded Header */}
        <Link to="/" className="lg:hidden flex items-center gap-3 mb-5 group">
          <img
            src="/assets/images/tps-logo.png"
            alt="TRUE POWER SOLUTIONS"
            className="h-10 w-auto object-contain"
          />
          <div>
            <div className="font-heading font-bold text-sm text-[#0B2347] dark:text-white group-hover:text-[#0757C8] transition-colors">
              TRUE POWER SOLUTIONS
            </div>
            <div className="text-[11px] font-semibold text-[#0757C8] dark:text-blue-400">
              CRM Administration Portal
            </div>
          </div>
        </Link>

        <div className="w-full max-w-md bg-white dark:bg-[#171D31] rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="px-6 sm:px-8 pt-6 pb-3">
            <h2 className="font-heading text-xl font-bold text-[#0B2347] dark:text-white">
              Sign In
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Enter your email or username and password to access the CRM.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-6 sm:px-8 pb-6 space-y-3.5" noValidate>
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Email or Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="email@tps.in or username"
                  disabled={loading}
                  className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/70 dark:bg-[#212842] text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0757C8] focus:bg-white dark:focus:bg-[#242C48] disabled:opacity-60 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <Link
                  to="/admin/forgot-password"
                  className="text-xs font-medium text-[#0757C8] dark:text-blue-400 hover:text-[#FF8A24] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={loading}
                  className="w-full pl-9 pr-10 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/70 dark:bg-[#212842] text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0757C8] focus:bg-white dark:focus:bg-[#242C48] disabled:opacity-60 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <input
                id="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-[#0757C8] focus:ring-[#0757C8] cursor-pointer"
              />
              <label
                htmlFor="rememberMe"
                className="text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none"
              >
                Remember me for 30 days
              </label>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <p className="text-xs text-red-700 dark:text-red-300">{error}</p>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-700 dark:text-emerald-300">{success}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#0757C8] hover:bg-[#0B2347] disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="px-6 sm:px-8 py-3.5 bg-slate-50 dark:bg-[#131829] border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0757C8] dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Site</span>
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Employee Portal?{' '}
              <Link
                to="/employee/login"
                className="text-[#FF8A24] hover:text-[#e67612] font-semibold hover:underline"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>

        <p className="lg:hidden text-center text-[11px] text-slate-400 mt-5">
          © {new Date().getFullYear()} TRUE POWER SOLUTIONS · Salem, Tamil Nadu
        </p>
      </div>
    </div>
  );
}
