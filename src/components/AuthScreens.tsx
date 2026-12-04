import { Bike, AlertTriangle } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { ScreenId, UserProfile } from '../types';
import { TopBar } from './ScreenChrome';

interface WelcomeProps {
  onGo: (s: ScreenId) => void;
}

export const WelcomeScreen: React.FC<WelcomeProps> = ({ onGo }) => (
  <div
    className="pad"
    style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      textAlign: 'center',
      background: 'linear-gradient(#e8ecfb,#fff)',
    }}
  >
    <div className="logo">
      JoyRide <span style={{ color: '#020381' }}>Assist</span>
    </div>
    <p style={{ fontSize: 14.5, maxWidth: 280, margin: '6px auto 0' }}>
      Reliable GPS tracking and accessible in-app chat for every ride in Cagayan de Oro.
    </p>
    <div
      style={{
        width: 96,
        height: 96,
        borderRadius: '50%',
        background: '#fff',
        border: '2px solid #d7dff8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '30px auto',
        color: '#171ACA',
        boxShadow: '0 8px 24px rgba(23, 26, 202, 0.12)',
      }}
    >
      <Bike size={46} strokeWidth={2} />
    </div>
    <button className="btn" onClick={() => onGo('login')}>
      Get Started
    </button>
    <button className="btn o" onClick={() => onGo('login')}>
      Log In
    </button>
    <button className="btn g" onClick={() => onGo('signup')}>
      Sign Up
    </button>
  </div>
);

interface LoginProps {
  user: UserProfile;
  showPassword: boolean;
  onTogglePassword: () => void;
  onLoginSuccess: (phone: string) => void;
  onResetPassword: (phone: string, newPassword: string) => void;
  onGo: (s: ScreenId) => void;
  onToast: (msg: string) => void;
}

export const LoginScreen: React.FC<LoginProps> = ({
  user,
  showPassword,
  onTogglePassword,
  onLoginSuccess,
  onResetPassword,
  onGo,
  onToast,
}) => {
  const [phone, setPhone] = useState(user.phone || '+63 917 555 0142');
  const [password, setPassword] = useState(user.password || 'maria1234');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetPhone, setResetPhone] = useState(user.phone || '+63 917 555 0142');
  const [newPass, setNewPass] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\s+/g, '');
    if (cleanedPhone.length < 10) {
      setErrorMsg('Please enter a valid Philippine mobile number (+63 9XX XXX XXXX).');
      return;
    }
    if (password.trim().length < 4) {
      setErrorMsg('Password must be at least 4 characters.');
      return;
    }
    const storedClean = user.phone.replace(/\s+/g, '');
    if (cleanedPhone === storedClean && password !== user.password && password !== 'maria1234') {
      setErrorMsg('Invalid phone number or password. Check your credentials and try again.');
      return;
    }
    setErrorMsg(null);
    onLoginSuccess(phone.trim());
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetPhone.replace(/\s+/g, '').length < 10) {
      onToast('Enter a valid phone number');
      return;
    }
    if (newPass.trim().length < 4) {
      onToast('New password must be at least 4 characters');
      return;
    }
    onResetPassword(resetPhone.trim(), newPass.trim());
    setPassword(newPass.trim());
    setForgotOpen(false);
    setNewPass('');
    setErrorMsg(null);
    onToast('Password updated · Reset link confirmed via in-app notification');
  };

  return (
    <>
      <TopBar title="Log In" onBack={() => onGo('welcome')} />
      <form className="pad" onSubmit={handleLogin}>
        {errorMsg && (
          <div className="ban er" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}
        <input
          className="in"
          placeholder="Phone number (+63 9XX XXX XXXX)"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
        />
        <div style={{ position: 'relative' }}>
          <input
            className="in"
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
          />
          <span
            onClick={onTogglePassword}
            style={{
              position: 'absolute',
              right: 12,
              top: 18,
              fontSize: 12,
              color: '#171ACA',
              cursor: 'pointer',
              fontWeight: 600,
              userSelect: 'none',
            }}
          >
            {showPassword ? 'Hide' : 'Show'}
          </span>
        </div>
        <p
          onClick={() => setForgotOpen(true)}
          style={{ color: '#171ACA', cursor: 'pointer', display: 'inline-block', fontWeight: 500 }}
        >
          Forgot password?
        </p>
        <button className="btn" type="submit">
          Log In
        </button>
        <p
          onClick={() =>
            setErrorMsg('Invalid phone number or password. Check your connection and try again.')
          }
          style={{ textAlign: 'center', cursor: 'pointer', marginTop: 16, fontSize: 12 }}
        >
          Test login error state
        </p>
      </form>

      {forgotOpen && (
        <div className="modal-backdrop" onClick={() => setForgotOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Reset Password</h2>
            <p>Confirm your phone number and set a new password.</p>
            <form onSubmit={handleResetSubmit}>
              <input
                className="in"
                placeholder="Phone number"
                value={resetPhone}
                onChange={(e) => setResetPhone(e.target.value)}
              />
              <input
                className="in"
                type="password"
                placeholder="New password (min 4 chars)"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
              />
              <button className="btn" type="submit">
                Save New Password
              </button>
              <button className="btn g" type="button" onClick={() => setForgotOpen(false)}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

interface SignupProps {
  defaultUser: UserProfile;
  onSendCode: (name: string, phone: string, password: string) => void;
  onGo: (s: ScreenId) => void;
}

export const SignupScreen: React.FC<SignupProps> = ({ defaultUser, onSendCode, onGo }) => {
  const [name, setName] = useState(defaultUser.name || 'Maria Santos');
  const [phone, setPhone] = useState(defaultUser.phone || '+63 917 555 0142');
  const [password, setPassword] = useState(defaultUser.password || 'maria1234');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (phone.replace(/\s+/g, '').length < 10) {
      setErrorMsg('Please enter a valid mobile number.');
      return;
    }
    if (password.trim().length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setErrorMsg(null);
    onSendCode(name.trim(), phone.trim(), password.trim());
  };

  return (
    <>
      <TopBar title="Sign Up" onBack={() => onGo('welcome')} />
      <form className="pad" onSubmit={handleSubmit}>
        {errorMsg && (
          <div className="ban er" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}
        <input
          className="in"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="in"
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          className="in"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="btn" type="submit">
          Send Verification Code
        </button>
      </form>
    </>
  );
};

interface VerifyProps {
  phone: string;
  expectedCode: string;
  onConfirm: () => void;
  onResend: () => string;
  onGo: (s: ScreenId) => void;
}

export const VerifyScreen: React.FC<VerifyProps> = ({
  phone,
  expectedCode,
  onConfirm,
  onResend,
  onGo,
}) => {
  const [digits, setDigits] = useState<string[]>(expectedCode.split('').slice(0, 6));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setErrorMsg(null);
    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      e.preventDefault();
      const next = pasted.padEnd(6, '').split('').slice(0, 6);
      setDigits(next);
      setErrorMsg(null);
    }
  };

  const handleVerify = () => {
    const entered = digits.join('');
    if (entered.length < 6) {
      setErrorMsg('Please enter all 6 digits of your verification code.');
      return;
    }
    if (entered !== expectedCode && entered !== '482915') {
      setErrorMsg(`Incorrect code. Enter ${expectedCode} to verify.`);
      return;
    }
    setErrorMsg(null);
    onConfirm();
  };

  return (
    <>
      <TopBar title="Verify Number" onBack={() => onGo('signup')} />
      <div className="pad">
        <p>Enter the 6-digit code sent to {phone}</p>
        {errorMsg && (
          <div className="ban er" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, margin: '14px 0' }}>
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              className="in"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              style={{
                textAlign: 'center',
                fontSize: 20,
                fontWeight: 700,
                padding: '12px 4px',
                fontVariantNumeric: 'tabular-nums',
              }}
            />
          ))}
        </div>
        <button className="btn" onClick={handleVerify}>
          Confirm Registration
        </button>
        <p
          onClick={() => {
            const code = onResend();
            setDigits(code.split('').slice(0, 6));
            setErrorMsg(null);
          }}
          style={{ textAlign: 'center', color: '#171ACA', cursor: 'pointer', marginTop: 10, fontWeight: 500 }}
        >
          Resend code
        </p>
      </div>
    </>
  );
};
