import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  Droplets,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import loginHero from '../../assets/login-hero.jpg';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/common/Modal';

export default function LoginPage() {
  const { login, notify } = useApp();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('admin@dripcare.in');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const validate = () => {
    const next = {};
    if (!identifier.trim()) {
      next.identifier = 'Enter your admin email or 10-digit mobile number.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim()) &&
      !/^[6-9]\d{9}$/.test(identifier.trim())
    ) {
      next.identifier = 'Enter a valid email address or Indian mobile number.';
    }

    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const result = await login(identifier.trim(), password, rememberMe);
    setLoading(false);

    if (result?.ok) {
      navigate('/dashboard');
    } else {
      setErrors((prev) => ({
        ...prev,
        password: result?.error || 'Invalid email/mobile or password.',
      }));
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    notify(`Password recovery instructions queued for ${resetEmail}.`, 'info');
    setForgotOpen(false);
    setResetEmail('');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F7F5]">
      {/* Left Split: Brand & Drip Irrigation Visual */}
      <div className="relative lg:w-[54%] bg-[#123B2A] text-white flex flex-col justify-between p-8 sm:p-12 overflow-hidden min-h-[320px] lg:min-h-screen">
        <img
          src={loginHero}
          alt="Precision drip irrigation in emerald agricultural rows"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B261B] via-[#123B2A]/80 to-[#123B2A]/65" />

        {/* Top Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur border border-white/15 flex items-center justify-center">
            <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none">
              <path
                d="M16 5C16 5 8.5 14 8.5 19.5C8.5 23.642 11.858 27 16 27C20.142 27 23.5 23.642 23.5 19.5C23.5 14 16 5 16 5Z"
                fill="#159B62"
              />
              <path
                d="M16 12C16 12 12.5 16.5 12.5 19.5C12.5 21.433 14.067 23 16 23C17.933 23 19.5 21.433 19.5 19.5C19.5 16.5 16 12 16 12Z"
                fill="#A3D977"
              />
            </svg>
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight">DripCare</span>
            <p className="text-xs text-[#A3D977]">Irrigation & Subsidy Management System</p>
          </div>
        </div>

        {/* Center Hero Copy */}
        <div className="relative z-10 my-8 lg:my-0 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-[#A3D977] mb-5">
            <Droplets className="w-3.5 h-3.5" />
            Smart Irrigation. Smarter Management.
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight tracking-tight">
            Powering India&apos;s Precision Drip Dealers &amp; Agro Enterprises
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed">
            Manage farmer Gat records, micro-irrigation inventory, GST billing, supplier purchases, and PMKSY / MahaDBT subsidy tracking from one unified admin portal.
          </p>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              'Auto-synced GST Billing & Stock',
              '10-Stage Subsidy Dossier Tracker',
              'Farmer Gat & Land Registry',
              '10 Commercial ERP Reports',
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10"
              >
                <CheckCircle2 className="w-4 h-4 text-[#A3D977] shrink-0" />
                <span className="text-white/95 font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/65 border-t border-white/10 pt-5">
          <span>Single Admin Portal • Commercial Edition</span>
          <span>INR GST Ready</span>
        </div>
      </div>

      {/* Right Split: Login Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#E5EBE6] shadow-xl shadow-[#123B2A]/5 p-7 sm:p-9">
          <div className="mb-7">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#159B62] bg-[#EBF7F1] px-2.5 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Sign In
            </span>
            <h2 className="mt-3 text-2xl font-bold text-[#1B2B22]">
              Welcome back
            </h2>
            <p className="text-sm text-[#718078] mt-1">
              Sign in to manage DripCare store operations.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1.5">
                Email or Mobile Number
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@dripcare.in or 9822045120"
                  className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border bg-[#FAFBF9] focus:bg-white focus:outline-none transition-all ${
                    errors.identifier
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-[#E5EBE6] focus:border-[#159B62] focus:ring-2 focus:ring-[#159B62]/15'
                  }`}
                />
              </div>
              {errors.identifier && (
                <p className="text-xs text-rose-600 mt-1">{errors.identifier}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border bg-[#FAFBF9] focus:bg-white focus:outline-none transition-all ${
                    errors.password
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-[#E5EBE6] focus:border-[#159B62] focus:ring-2 focus:ring-[#159B62]/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#718078] hover:text-[#1B2B22]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-rose-600 mt-1">{errors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#516258] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD7CE] text-[#159B62] focus:ring-[#159B62]"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs font-semibold text-[#159B62] hover:text-[#123B2A]"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#159B62]/20 transition-all disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In to Dashboard'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 p-3.5 rounded-xl bg-[#F5F7F5] border border-[#E5EBE6] text-xs text-[#516258]">
            <span className="font-semibold text-[#123B2A]">Default Initial Login:</span>{' '}
            <code className="text-[#159B62]">admin@dripcare.in</code> /{' '}
            <code className="text-[#159B62]">DripCare@2026</code>{' '}
            <span className="text-[#718078]">(updates when changed in Settings)</span>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Admin Password"
        subtitle="Enter your registered admin email to receive recovery instructions."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1.5">
              Registered Email
            </label>
            <input
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="admin@dripcare.in"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-xl border border-[#E5EBE6] hover:bg-[#F5F7F5]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white hover:bg-[#118252]"
            >
              Send Reset Link
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
