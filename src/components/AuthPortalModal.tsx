import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  LogOut,
  Mail,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  User,
  X
} from 'lucide-react';
import { BookingDetails, PrescriptionData, UserAccount } from '../types/eyewear';

type AuthTab = 'otp' | 'password' | 'signup';

interface AuthPortalModalProps {
  isOpen: boolean;
  user: UserAccount | null;
  goldActive: boolean;
  savedPrescription: PrescriptionData | null;
  savedBookings: BookingDetails[];
  wishlistCount: number;
  homeTrialCount: number;
  onClose: () => void;
  onSignIn: (account: UserAccount) => void;
  onSignOut: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const AuthPortalModal: React.FC<AuthPortalModalProps> = ({
  isOpen,
  user,
  goldActive,
  savedPrescription,
  savedBookings,
  wishlistCount,
  homeTrialCount,
  onClose,
  onSignIn,
  onSignOut,
  onNavigateSection
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const otpAbortRef = useRef<AbortController | null>(null);

  const [tab, setTab] = useState<AuthTab>('otp');

  // OTP state
  const [otpPhone, setOtpPhone] = useState('');
  const [otpSentCode, setOtpSentCode] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');

  // Email & Password state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [resetNotice, setResetNotice] = useState('');

  // Sign up state
  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Social OAuth (Google / Apple) account picker state
  const [oauthFlow, setOauthFlow] = useState<'google' | 'apple' | null>(null);
  const [oauthCustomName, setOauthCustomName] = useState('');
  const [oauthCustomEmail, setOauthCustomEmail] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Light dismiss fallback for browsers without closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) onClose();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  const stopWebOtp = () => {
    if (otpAbortRef.current) {
      otpAbortRef.current.abort();
      otpAbortRef.current = null;
    }
  };

  // Optional WebOTP listener when OTP input is active
  useEffect(() => {
    if (!isOpen || user || tab !== 'otp' || !otpSentCode) {
      stopWebOtp();
      return;
    }
    if (!('OTPCredential' in window)) return;

    stopWebOtp();
    const ac = new AbortController();
    otpAbortRef.current = ac;

    (
      navigator.credentials as unknown as {
        get: (opts: { otp: { transport: string[] }; signal: AbortSignal }) => Promise<{ code: string } | null>;
      }
    )
      .get({ otp: { transport: ['sms'] }, signal: ac.signal })
      .then((cred) => {
        if (cred?.code) {
          setOtpInput(cred.code);
        }
      })
      .catch(() => {
        // Ignore expected AbortError or unsupported contexts
      });

    return () => stopWebOtp();
  }, [isOpen, user, tab, otpSentCode]);

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    const digits = otpPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setOtpError('Please enter a valid 10-digit mobile number.');
      return;
    }
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setOtpSentCode(generated);
    setOtpInput('');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    stopWebOtp();
    setOtpError('');
    if (!otpSentCode || otpInput.trim() !== otpSentCode) {
      setOtpError('Verification code does not match. Check the 6-digit code shown above.');
      return;
    }
    const cleanPhone = otpPhone.trim();
    onSignIn({
      id: `PVM-${Math.floor(10000 + Math.random() * 90000)}`,
      name: `Pure Vision Member (${cleanPhone.slice(-4)})`,
      phone: cleanPhone,
      authMethod: 'otp',
      joinedAt: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    });
    setOtpSentCode(null);
    setOtpInput('');
  };

  const handlePasswordSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setResetNotice('');
    if (!email.trim() || password.length < 4) {
      setPasswordError('Enter your email and password (at least 4 characters).');
      return;
    }
    const localName = email.split('@')[0]?.replace(/[._-]/g, ' ') || 'Member';
    const formattedName = localName.replace(/\b\w/g, (c) => c.toUpperCase());
    onSignIn({
      id: `PVM-${Math.floor(10000 + Math.random() * 90000)}`,
      name: formattedName,
      email: email.trim(),
      phone: '098843 08700',
      authMethod: 'password',
      joinedAt: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    });
    setPassword('');
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim() || !signupPhone.trim() || !signupEmail.trim() || signupPassword.length < 6) return;
    onSignIn({
      id: `PVM-${Math.floor(10000 + Math.random() * 90000)}`,
      name: signupName.trim(),
      email: signupEmail.trim(),
      phone: signupPhone.trim(),
      authMethod: 'password',
      joinedAt: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    });
    setSignupPassword('');
  };

  const handleOpenOAuth = (provider: 'google' | 'apple') => {
    setOauthFlow(provider);
    if (provider === 'google') {
      setOauthCustomName('Gnane');
      setOauthCustomEmail('gnane@gmail.com');
    } else {
      setOauthCustomName('Gnane');
      setOauthCustomEmail('gnane@icloud.com');
    }
  };

  const handleCompleteOAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oauthFlow) return;
    const cleanEmail = oauthCustomEmail.trim() || (oauthFlow === 'google' ? 'member@gmail.com' : 'member@icloud.com');
    const cleanName = oauthCustomName.trim() || cleanEmail.split('@')[0] || 'Member';
    onSignIn({
      id: `PVM-${Math.floor(10000 + Math.random() * 90000)}`,
      name: cleanName,
      email: cleanEmail,
      phone: '098843 08700',
      authMethod: oauthFlow,
      joinedAt: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    });
    setOauthFlow(null);
  };

  return (
    <dialog
      ref={dialogRef}
      className="pv-dialog"
      style={{ inlineSize: 'min(620px, calc(100vw - 2rem))' }}
      aria-labelledby="auth-portal-title"
      closedby="any"
      onClose={onClose}
    >
      <div className="dialog-header">
        <div>
          <span className="eyebrow" style={{ fontSize: '0.7rem' }}>
            {user ? 'Pure Vision Member Portal' : 'DAYNERA Optical Account'}
          </span>
          <h1 id="auth-portal-title" className="font-display" style={{ fontSize: '1.75rem', lineHeight: 1.1 }}>
            {user ? `Welcome back, ${user.name}` : 'Sign In to DAYNERA'}
          </h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Close login portal" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="dialog-body" style={{ display: 'grid', gap: '1.25rem' }}>
        {user ? (
          /* Authenticated Member Dashboard */
          <div style={{ display: 'grid', gap: '1.15rem' }}>
            <div
              style={{
                padding: '1.1rem 1.25rem',
                borderRadius: 'var(--radius-lg)',
                background: 'linear-gradient(135deg, #102420 0%, #0b1413 100%)',
                color: '#f4f0e8',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    inlineSize: '3rem',
                    blockSize: '3rem',
                    borderRadius: '50%',
                    background: 'var(--pv-brass-light)',
                    color: '#111615',
                    fontWeight: 700,
                    fontSize: '1.1rem'
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{user.name}</div>
                  <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--pv-brass-light)' }}>
                    {user.id} • {user.email || user.phone}
                  </div>
                </div>
              </div>

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '999px',
                  background: goldActive ? 'rgba(212, 175, 122, 0.22)' : 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(212, 175, 122, 0.45)',
                  fontSize: '0.76rem',
                  fontWeight: 600
                }}
              >
                <Award size={14} color="#d4af7a" aria-hidden="true" />
                {goldActive ? 'Pure Vision Gold Active' : 'Standard Member'}
              </span>
            </div>

            {/* Quick Member Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateSection('collection');
                }}
                style={{
                  padding: '0.9rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--pv-border)',
                  background: 'var(--pv-ivory)',
                  textAlign: 'start',
                  cursor: 'pointer'
                }}
              >
                <Heart size={17} color="var(--pv-jade)" aria-hidden="true" />
                <div className="font-mono" style={{ fontSize: '1.2rem', fontWeight: 700, marginBlockStart: '0.35rem' }}>
                  {wishlistCount}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>Saved Frames</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateSection('digital-services');
                }}
                style={{
                  padding: '0.9rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--pv-border)',
                  background: 'var(--pv-ivory)',
                  textAlign: 'start',
                  cursor: 'pointer'
                }}
              >
                <PackageCheck size={17} color="var(--pv-jade)" aria-hidden="true" />
                <div className="font-mono" style={{ fontSize: '1.2rem', fontWeight: 700, marginBlockStart: '0.35rem' }}>
                  {homeTrialCount}/3
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>Home Trial Box</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateSection('digital-services');
                }}
                style={{
                  padding: '0.9rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--pv-border)',
                  background: 'var(--pv-ivory)',
                  textAlign: 'start',
                  cursor: 'pointer'
                }}
              >
                <CalendarCheck size={17} color="var(--pv-jade)" aria-hidden="true" />
                <div className="font-mono" style={{ fontSize: '1.2rem', fontWeight: 700, marginBlockStart: '0.35rem' }}>
                  {savedBookings.length}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>Eye Exam Bookings</div>
              </button>
            </div>

            {/* Saved Prescription Card */}
            <div
              style={{
                padding: '1rem 1.1rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--pv-sage-mist)',
                border: '1px solid var(--pv-border)'
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--pv-jade)' }}>
                Saved Eye Power (Rx) Profile
              </div>
              {savedPrescription ? (
                <div className="font-mono" style={{ fontSize: '0.8rem', marginBlockStart: '0.4rem' }}>
                  {savedPrescription.lensType} • OD: {savedPrescription.od.sph} / {savedPrescription.od.cyl} • OS:{' '}
                  {savedPrescription.os.sph} / {savedPrescription.os.cyl} • PD {savedPrescription.pd}mm
                </div>
              ) : (
                <p style={{ fontSize: '0.84rem', color: 'var(--pv-slate-ink)', marginBlockStart: '0.35rem' }}>
                  No prescription saved yet. Configure lenses on any frame or book a Madipakkam eye exam to sync your
                  digital Rx card.
                </p>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--pv-slate-ink)' }}>
                Signed in via{' '}
                <strong style={{ textTransform: 'capitalize' }}>
                  {user.authMethod === 'otp' ? 'Mobile OTP' : user.authMethod === 'password' ? 'Email' : user.authMethod}
                </strong>{' '}
                • Member since {user.joinedAt}
              </span>
              <button type="button" className="btn btn-outline" onClick={onSignOut}>
                <LogOut size={15} aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </div>
        ) : oauthFlow ? (
          /* Google / Apple OAuth Account Confirmation Sheet */
          <form onSubmit={handleCompleteOAuth} style={{ display: 'grid', gap: '1rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.9rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: oauthFlow === 'apple' ? '#111615' : 'var(--pv-ivory)',
                color: oauthFlow === 'apple' ? '#fffdf9' : 'var(--pv-obsidian)',
                border: '1px solid var(--pv-border-strong)'
              }}
            >
              {oauthFlow === 'google' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
                </svg>
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                  {oauthFlow === 'google' ? 'Continue with Google' : 'Continue with Apple'}
                </div>
                <div style={{ fontSize: '0.78rem', opacity: 0.78 }}>
                  Authorize DAYNERA BY PURE VISION to sync your optical profile
                </div>
              </div>
            </div>

            <label className="field-label" htmlFor="oauth-name">
              Display Name
              <input
                id="oauth-name"
                type="text"
                autoComplete="name"
                className="field-input"
                value={oauthCustomName}
                onChange={(e) => setOauthCustomName(e.target.value)}
                required
                autoFocus
              />
            </label>

            <label className="field-label" htmlFor="oauth-email">
              {oauthFlow === 'google' ? 'Google Email' : 'Apple ID Email (or Hide My Email)'}
              <input
                id="oauth-email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                className="field-input"
                value={oauthCustomEmail}
                onChange={(e) => setOauthCustomEmail(e.target.value)}
                required
              />
            </label>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: '1 1 200px' }}>
                Authorize &amp; Continue
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setOauthFlow(null)}>
                Back
              </button>
            </div>
          </form>
        ) : (
          /* Sign-In & Sign-Up Portal */
          <>
            {/* One-Tap Social Sign-In Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn"
                onClick={() => handleOpenOAuth('google')}
                style={{
                  background: '#ffffff',
                  color: '#111615',
                  borderColor: 'var(--pv-border-strong)',
                  boxShadow: '0 2px 8px rgba(17, 22, 21, 0.06)'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                Continue with Google
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => handleOpenOAuth('apple')}
                style={{
                  background: '#111615',
                  color: '#fffdf9',
                  borderColor: '#111615'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
                </svg>
                Continue with Apple
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontSize: '0.74rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--pv-slate-ink)'
              }}
            >
              <span style={{ flex: 1, blockSize: '1px', background: 'var(--pv-border)' }} />
              <span>or with OTP / Email</span>
              <span style={{ flex: 1, blockSize: '1px', background: 'var(--pv-border)' }} />
            </div>
            <div className="tablist" role="tablist" aria-label="Sign-in options">
              <button
                type="button"
                role="tab"
                className="tab-btn"
                aria-selected={tab === 'otp'}
                onClick={() => setTab('otp')}
              >
                <Smartphone size={15} aria-hidden="true" />
                Mobile OTP
              </button>
              <button
                type="button"
                role="tab"
                className="tab-btn"
                aria-selected={tab === 'password'}
                onClick={() => setTab('password')}
              >
                <Mail size={15} aria-hidden="true" />
                Email &amp; Password
              </button>
              <button
                type="button"
                role="tab"
                className="tab-btn"
                aria-selected={tab === 'signup'}
                onClick={() => setTab('signup')}
              >
                <User size={15} aria-hidden="true" />
                Create Account
              </button>
            </div>

            {/* Tab 1: Mobile OTP (Lenskart/Specsmakers style) */}
            {tab === 'otp' && (
              <div role="tabpanel" style={{ display: 'grid', gap: '1rem' }}>
                {!otpSentCode ? (
                  <form onSubmit={handleRequestOtp} style={{ display: 'grid', gap: '0.9rem' }}>
                    <label className="field-label" htmlFor="login-phone">
                      Mobile Number
                      <input
                        id="login-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        enterKeyHint="done"
                        className="field-input"
                        placeholder="+91 98843 08700"
                        value={otpPhone}
                        onChange={(e) => setOtpPhone(e.target.value)}
                        required
                        autoFocus
                      />
                    </label>
                    {otpError && (
                      <p role="alert" style={{ color: '#b4233b', fontSize: '0.84rem', fontWeight: 600 }}>
                        {otpError}
                      </p>
                    )}
                    <button type="submit" className="btn btn-primary">
                      Send 6-Digit OTP
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} style={{ display: 'grid', gap: '0.9rem' }}>
                    <div
                      role="status"
                      style={{
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--pv-jade-tint)',
                        border: '1px solid var(--pv-jade)',
                        fontSize: '0.84rem'
                      }}
                    >
                      <CheckCircle2 size={15} color="var(--pv-jade)" style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '0.4rem' }} />
                      Demo OTP sent to <strong>{otpPhone}</strong>:{' '}
                      <strong className="font-mono" style={{ fontSize: '0.98rem', letterSpacing: '0.12em' }}>
                        {otpSentCode}
                      </strong>
                    </div>

                    <div>
                      <label className="field-label" htmlFor="otp-code-input">
                        Verification Code
                      </label>
                      <p id="otp-hint" style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)', marginBlock: '0.2rem 0.45rem' }}>
                        Enter the 6-digit code sent to your mobile number.
                      </p>
                      <input
                        id="otp-code-input"
                        name="otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="\d{6}"
                        maxLength={6}
                        aria-describedby="otp-hint"
                        enterKeyHint="done"
                        className="field-input font-mono"
                        style={{
                          inlineSize: '100%',
                          boxSizing: 'border-box',
                          fontSize: '1.25rem',
                          letterSpacing: '0.35em',
                          textAlign: 'center'
                        }}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        required
                        autoFocus
                      />
                    </div>

                    {otpError && (
                      <p role="alert" style={{ color: '#b4233b', fontSize: '0.84rem', fontWeight: 600 }}>
                        {otpError}
                      </p>
                    )}

                    <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <button type="submit" className="btn btn-primary" style={{ flex: '1 1 180px' }}>
                        Verify &amp; Sign In
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => {
                          stopWebOtp();
                          setOtpSentCode(null);
                          setOtpError('');
                        }}
                      >
                        Change Number
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Tab 2: Email & Password */}
            {tab === 'password' && (
              <form role="tabpanel" onSubmit={handlePasswordSignIn} style={{ display: 'grid', gap: '0.95rem' }}>
                <label className="field-label" htmlFor="signin-email">
                  Email Address
                  <input
                    id="signin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    spellCheck={false}
                    enterKeyHint="next"
                    className="field-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </label>

                <label className="field-label" htmlFor="signin-password">
                  Password
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      id="signin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      enterKeyHint="done"
                      className="field-input"
                      style={{ inlineSize: '100%', paddingInlineEnd: '2.75rem' }}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((s) => !s)}
                      style={{
                        position: 'absolute',
                        insetInlineEnd: '0.5rem',
                        border: 0,
                        background: 'transparent',
                        padding: '0.35rem',
                        cursor: 'pointer',
                        color: 'var(--pv-slate-ink)'
                      }}
                    >
                      {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                    </button>
                  </div>
                </label>

                {passwordError && (
                  <p role="alert" style={{ color: '#b4233b', fontSize: '0.84rem', fontWeight: 600 }}>
                    {passwordError}
                  </p>
                )}

                {resetNotice && (
                  <p role="status" style={{ color: 'var(--pv-jade)', fontSize: '0.82rem', fontWeight: 600 }}>
                    {resetNotice}
                  </p>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() =>
                      setResetNotice(
                        email.trim()
                          ? `Password reset instructions prepared for ${email.trim()}.`
                          : 'Enter your email above or use Mobile OTP to sign in instantly.'
                      )
                    }
                    style={{
                      border: 0,
                      background: 'transparent',
                      padding: 0,
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: 'var(--pv-jade)',
                      cursor: 'pointer'
                    }}
                  >
                    <KeyRound size={13} style={{ display: 'inline', marginRight: '0.3rem', verticalAlign: 'middle' }} />
                    Forgot password?
                  </button>

                  <button type="submit" className="btn btn-primary">
                    Sign In
                  </button>
                </div>
              </form>
            )}

            {/* Tab 3: Create Account */}
            {tab === 'signup' && (
              <form role="tabpanel" onSubmit={handleSignUp} style={{ display: 'grid', gap: '0.85rem' }}>
                <label className="field-label" htmlFor="signup-name">
                  Full Name
                  <input
                    id="signup-name"
                    name="fullname"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
                    className="field-input"
                    placeholder="e.g. Karthik Subramanian"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    required
                    autoFocus
                  />
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <label className="field-label" htmlFor="signup-phone">
                    Mobile Number
                    <input
                      id="signup-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      className="field-input"
                      placeholder="+91 98XXX XXXXX"
                      value={signupPhone}
                      onChange={(e) => setSignupPhone(e.target.value)}
                      required
                    />
                  </label>

                  <label className="field-label" htmlFor="signup-email">
                    Email Address
                    <input
                      id="signup-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      spellCheck={false}
                      enterKeyHint="next"
                      className="field-input"
                      placeholder="you@example.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      required
                    />
                  </label>
                </div>

                <label className="field-label" htmlFor="signup-password">
                  Create Password (min. 6 characters)
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      id="signup-password"
                      name="password"
                      type={showSignupPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      enterKeyHint="done"
                      minLength={6}
                      className="field-input"
                      style={{ inlineSize: '100%', paddingInlineEnd: '2.75rem' }}
                      placeholder="Create a strong password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowSignupPassword((s) => !s)}
                      style={{
                        position: 'absolute',
                        insetInlineEnd: '0.5rem',
                        border: 0,
                        background: 'transparent',
                        padding: '0.35rem',
                        cursor: 'pointer',
                        color: 'var(--pv-slate-ink)'
                      }}
                    >
                      {showSignupPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                    </button>
                  </div>
                </label>

                <button type="submit" className="btn btn-primary" style={{ marginBlockStart: '0.25rem' }}>
                  Create DAYNERA Account
                </button>
              </form>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--pv-border)',
                fontSize: '0.78rem',
                color: 'var(--pv-slate-ink)'
              }}
            >
              <ShieldCheck size={16} color="var(--pv-jade)" aria-hidden="true" />
              Syncs your saved eye power (Rx), 3-frame home trial box, and Pure Vision Madipakkam store visits.
            </div>
          </>
        )}
      </div>
    </dialog>
  );
};
