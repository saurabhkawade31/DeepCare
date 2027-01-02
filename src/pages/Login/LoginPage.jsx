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
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import loginHero from '../../assets/login-hero.jpg';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/common/Modal';

export default function LoginPage() {
  const {
    loading: appLoading,
    passwordIsSet,
    checkEmail,
    sendOtp,
    verifyOtp,
    setInitialPassword,
    completeOnboardingWithoutPassword,
    resetPasswordWithOtp,
    login,
  } = useApp();
  const navigate = useNavigate();

  // stepOverride: null | 'otp' | 'set-password'
  // When passwordIsSet is true and no override is active, show direct Email + Password login immediately.
  const [stepOverride, setStepOverride] = useState(null);
  const mode = stepOverride || (passwordIsSet ? 'password' : 'email');
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Forgot Password OTP modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetStep, setResetStep] = useState('email'); // 'email' | 'verify'
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetDevOtpHint, setResetDevOtpHint] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const isValidIdentifier = (val) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) || /^[6-9]\d{9}$/.test(val.trim());

  const handleContinueEmail = async (e) => {
    e.preventDefault();
    setErrors({});
    if (!isValidIdentifier(identifier)) {
      setErrors({ identifier: 'Enter a valid email address or 10-digit mobile number.' });
      return;
    }

    setLoading(true);
    const check = await checkEmail(identifier.trim());
    if (!check.ok) {
      setLoading(false);
      setErrors({ identifier: check.error });
      return;
    }

    if (check.passwordIsSet) {
      setLoading(false);
      setStepOverride(null);
      return;
    }

    // First time (password not set yet): require email and send OTP
    if (!identifier.includes('@')) {
      setLoading(false);
      setErrors({ identifier: 'For first-time OTP login, please enter your Email address.' });
      return;
    }

    const otpRes = await sendOtp(identifier.trim(), 'login');
    setLoading(false);
    if (otpRes.ok) {
      setDevOtpHint(otpRes.devOtp || '');
      setOtp('');
      setStepOverride('otp');
    } else {
      setErrors({ identifier: otpRes.error });
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrors({});
    if (!otp.trim() || otp.trim().length < 6) {
      setErrors({ otp: 'Enter the 6-digit OTP sent to your email.' });
      return;
    }

    setLoading(true);
    const res = await verifyOtp(identifier.trim(), otp.trim(), rememberMe, false);
    setLoading(false);

    if (!res.ok) {
      setErrors({ otp: res.error });
      return;
    }

    setDevOtpHint('');
    if (!res.passwordIsSet) {
      setStepOverride('set-password');
    } else {
      setStepOverride(null);
      await completeOnboardingWithoutPassword(rememberMe);
      navigate('/dashboard');
    }
  };

  const handleResendLoginOtp = async () => {
    setLoading(true);
    const otpRes = await sendOtp(identifier.trim(), 'login');
    setLoading(false);
    if (otpRes.ok) {
      setDevOtpHint(otpRes.devOtp || '');
    }
  };

  const handleSaveInitialPassword = async (e) => {
    e.preventDefault();
    setErrors({});
    if (!newPassword || newPassword.length < 6) {
      setErrors({ newPassword: 'Password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match.' });
      return;
    }
    setLoading(true);
    const res = await setInitialPassword(newPassword, rememberMe);
    setLoading(false);
    if (res.ok) {
      setStepOverride(null);
      navigate('/dashboard');
    } else {
      setErrors({ newPassword: res.error });
    }
  };

  const handleSkipPassword = async () => {
    setStepOverride(null);
    await completeOnboardingWithoutPassword(rememberMe);
    navigate('/dashboard');
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setErrors({});
    if (!isValidIdentifier(identifier)) {
      setErrors({ identifier: 'Enter a valid email address or 10-digit mobile number.' });
      return;
    }
    if (!password || password.length < 6) {
      setErrors({ password: 'Password must be at least 6 characters.' });
      return;
    }

    setLoading(true);
    const result = await login(identifier.trim(), password, rememberMe);
    setLoading(false);

    if (result?.ok) {
      navigate('/dashboard');
    } else {
      setErrors({ password: result?.error || 'Invalid email/mobile or password.' });
    }
  };

  const openForgotModal = () => {
    setResetEmail(identifier.includes('@') ? identifier.trim() : '');
    setResetStep('email');
    setResetOtp('');
    setResetDevOtpHint('');
    setResetNewPass('');
    setResetConfirmPass('');
    setResetError('');
    setForgotOpen(true);
  };

  const handleSendForgotOtp = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      setResetError('Enter your registered admin email.');
      return;
    }
    setResetLoading(true);
    const res = await sendOtp(resetEmail.trim(), 'reset');
    setResetLoading(false);
    if (res.ok) {
      setResetDevOtpHint(res.devOtp || '');
      setResetStep('verify');
    } else {
      setResetError(res.error || 'Unable to send OTP.');
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!resetOtp.trim() || resetOtp.trim().length < 6) {
      setResetError('Enter the 6-digit OTP.');
      return;
    }
    if (!resetNewPass || resetNewPass.length < 6) {
      setResetError('New password must be at least 6 characters.');
      return;
    }
    if (resetNewPass !== resetConfirmPass) {
      setResetError('Passwords do not match.');
      return;
    }

    setResetLoading(true);
    const res = await resetPasswordWithOtp(resetEmail.trim(), resetOtp.trim(), resetNewPass);
    setResetLoading(false);

    if (res.ok) {
      setForgotOpen(false);
      setIdentifier(resetEmail.trim());
      setPassword('');
      setStepOverride(null);
    } else {
      setResetError(res.error || 'Failed to reset password.');
    }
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
          {appLoading ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-[#159B62] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-[#718078]">Connecting to DripCare server...</p>
            </div>
          ) : (
            <>
              <div className="mb-7">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#159B62] bg-[#EBF7F1] px-2.5 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              {mode === 'otp'
                ? 'Email OTP Verification'
                : mode === 'set-password'
                  ? 'Set Admin Password'
                  : 'Admin Sign In'}
            </span>
            <h2 className="mt-3 text-2xl font-bold text-[#1B2B22]">
              {mode === 'otp'
                ? 'Verify your Email OTP'
                : mode === 'set-password'
                  ? 'Create your password'
                  : 'Welcome back'}
            </h2>
            <p className="text-sm text-[#718078] mt-1">
              {mode === 'email' &&
                'Enter your email to sign in with OTP (first time) or password.'}
              {mode === 'otp' &&
                `Enter the 6-digit OTP sent to ${identifier}.`}
              {mode === 'set-password' &&
                'Set a password now so future logins do not need an OTP.'}
              {mode === 'password' &&
                'Sign in with your email/mobile and admin password.'}
            </p>
          </div>

          {/* MODE 1: EMAIL CONTINUE */}
          {mode === 'email' && (
            <form onSubmit={handleContinueEmail} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-semibold text-[#1B2B22] mb-1.5">
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. acc712034@gmail.com"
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

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#159B62]/20 transition-all disabled:opacity-60"
              >
                {loading ? 'Checking & Sending OTP...' : 'Continue'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* MODE 2: FIRST-TIME OTP VERIFICATION */}
          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAFBF9] border border-[#E5EBE6] text-xs">
                <span className="font-medium text-[#1B2B22] truncate">{identifier}</span>
                <button
                  type="button"
                  onClick={() => {
                    setStepOverride(null);
                    setOtp('');
                    setErrors({});
                  }}
                  className="text-[#159B62] font-semibold hover:underline shrink-0 ml-2"
                >
                  Change
                </button>
              </div>

              {devOtpHint && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>Dev Mode OTP:</strong>{' '}
                  <code className="font-mono font-bold">{devOtpHint}</code> (set{' '}
                  <code>RESEND_API_KEY</code> for live email delivery)
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1B2B22] mb-1.5">
                  6-Digit Email OTP
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm tracking-[0.3em] font-mono rounded-xl border bg-[#FAFBF9] focus:bg-white focus:outline-none ${
                      errors.otp
                        ? 'border-rose-400'
                        : 'border-[#E5EBE6] focus:border-[#159B62]'
                    }`}
                  />
                </div>
                {errors.otp && <p className="text-xs text-rose-600 mt-1">{errors.otp}</p>}
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleResendLoginOtp}
                  className="inline-flex items-center gap-1 text-[#159B62] font-semibold hover:text-[#123B2A]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Resend OTP
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#159B62]/20 disabled:opacity-60"
              >
                {loading ? 'Verifying OTP...' : 'Verify OTP & Continue'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* MODE 3: SET PASSWORD RIGHT AFTER FIRST OTP LOGIN */}
          {mode === 'set-password' && (
            <form onSubmit={handleSaveInitialPassword} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-semibold text-[#1B2B22] mb-1.5">
                  New Password (min 6 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#718078]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="text-xs text-rose-600 mt-1">{errors.newPassword}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B2B22] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-rose-600 mt-1">{errors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#159B62]/20 disabled:opacity-60"
              >
                {loading ? 'Saving Password...' : 'Save Password & Enter Dashboard'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleSkipPassword}
                className="w-full py-2 text-xs font-medium text-[#718078] hover:text-[#123B2A]"
              >
                Skip for now (set later in Settings)
              </button>
            </form>
          )}

          {/* MODE 4: DIRECT PASSWORD LOGIN (ONCE PASSWORD IS SET) */}
          {mode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4" noValidate>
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
                    placeholder="Enter your registered email"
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
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                  onClick={openForgotModal}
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
          )}
            </>
          )}
        </div>
      </div>

      {/* Forgot Password via Email OTP Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password via Email OTP"
        subtitle={
          resetStep === 'email'
            ? 'We will send a 6-digit verification OTP to your registered email.'
            : `Enter the OTP sent to ${resetEmail} and choose a new password.`
        }
        maxWidth="max-w-md"
      >
        {resetStep === 'email' ? (
          <form onSubmit={handleSendForgotOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1.5">
                Registered Admin Email
              </label>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="e.g. acc712034@gmail.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
              />
            </div>
            {resetError && <p className="text-xs text-rose-600">{resetError}</p>}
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
                disabled={resetLoading}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white hover:bg-[#118252] disabled:opacity-60"
              >
                {resetLoading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
            {resetDevOtpHint && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Dev Mode OTP:</strong>{' '}
                <code className="font-mono font-bold">{resetDevOtpHint}</code>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                6-Digit OTP
              </label>
              <input
                type="text"
                maxLength={6}
                required
                value={resetOtp}
                onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit OTP"
                className="w-full px-3.5 py-2 text-sm font-mono tracking-[0.25em] rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                value={resetNewPass}
                onChange={(e) => setResetNewPass(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={resetConfirmPass}
                onChange={(e) => setResetConfirmPass(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
              />
            </div>
            {resetError && <p className="text-xs text-rose-600">{resetError}</p>}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setResetStep('email')}
                className="text-xs font-semibold text-[#718078] hover:text-[#123B2A]"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={resetLoading}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white hover:bg-[#118252] disabled:opacity-60"
              >
                {resetLoading ? 'Updating...' : 'Reset Password'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
