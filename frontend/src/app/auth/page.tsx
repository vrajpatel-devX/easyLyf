"use client";

import React, { useState } from 'react';
import Link from 'next/link';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }
    
    if (!isLogin && !agreeTerms) {
      setError("You must agree to the Terms of Service");
      setIsLoading(false);
      return;
    }

    if (!isLogin && !/^\+?[1-9]\d{7,14}$/.test(phone.trim())) {
      setError("Enter a valid phone number with country code, e.g. +919876543210");
      setIsLoading(false);
      return;
    }

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin
        ? { email, password }
        : { name, email, password, phone: phone.trim() };
        
      const response = await fetch(`http://127.0.0.1:8000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Authentication failed');
      }

      localStorage.setItem('token', data.access_token);
      window.location.href = '/';
      
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const GoogleIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );

  const AppleIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.126 3.792 3.08 1.498-.046 2.096-.948 3.924-.948 1.828 0 2.392.948 3.961.913 1.625-.036 2.66-1.512 3.659-2.99 1.151-1.688 1.625-3.328 1.65-3.415-.035-.015-3.21-1.233-3.242-4.935-.027-3.1 2.535-4.595 2.651-4.664-1.444-2.115-3.693-2.404-4.5-2.45-1.921-.194-3.805 1.141-4.786 1.141zm1.18-5.34c.83-.984 1.393-2.35 1.24-3.715-1.168.047-2.613.777-3.468 1.782-.767.892-1.439 2.285-1.263 3.626 1.306.101 2.663-.703 3.491-1.693z"/>
    </svg>
  );

  /* Shared input wrapper style */
  const inputWrapperStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    backgroundColor: '#15171e',
    border: '1px solid #2a2d3a',
    borderRadius: '10px',
    padding: '0 14px',
    gap: '10px',
    transition: 'border-color 0.2s',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    padding: '11px 0',
    color: '#fff',
    fontSize: '14px',
    fontFamily: 'inherit',
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0d0f14',
      color: '#fff',
      fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
      padding: '16px',
    }}>
      {/* Card Container */}
      <div style={{
        width: '100%',
        maxWidth: '440px',
        backgroundColor: '#13151c',
        border: '1px solid #232636',
        borderRadius: '16px',
        padding: '32px 32px',
      }}>
        {/* Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ marginBottom: '8px' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'inline-block' }}>
              <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="#F97316"/>
            </svg>
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#b480ff', marginBottom: '14px' }}>
            easyLyf
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#fff', margin: '0 0 6px 0' }}>
            {isLogin ? 'Welcome back! 👋' : 'Create your account'}
          </h1>
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
            {isLogin ? 'Log in to continue to easyLyf' : 'Sign up to get started with easyLyf'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Full Name - Sign Up only */}
          {!isLogin && (
            <div style={{ marginBottom: '14px' }}>
              <label htmlFor="name" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#fff', marginBottom: '6px' }}>
                Full Name
              </label>
              <div style={inputWrapperStyle}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inputStyle}
                  placeholder="Enter your full name"
                />
              </div>
            </div>
          )}

          {/* Phone - Sign Up only */}
          {!isLogin && (
            <div style={{ marginBottom: '14px' }}>
              <label htmlFor="phone" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#fff', marginBottom: '6px' }}>
                Phone Number
              </label>
              <div style={inputWrapperStyle}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={inputStyle}
                  placeholder="+919876543210"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="email" style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '8px' }}>
              Email
            </label>
            <div style={inputWrapperStyle}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                placeholder="Enter your email"
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: isLogin ? '12px' : '20px' }}>
            <label htmlFor="password" style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '8px' }}>
              Password
            </label>
            <div style={inputWrapperStyle}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
                placeholder={isLogin ? "Enter your password" : "Create a password"}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', padding: 0, flexShrink: 0 }}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22"/></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
          </div>

          {/* Forgot Password - Login only */}
          {isLogin && (
            <div style={{ textAlign: 'right', marginBottom: '24px' }}>
              <Link href="#" style={{ fontSize: '14px', color: '#b480ff', textDecoration: 'none' }}>
                Forgot Password?
              </Link>
            </div>
          )}

          {/* Confirm Password - Sign Up only */}
          {!isLogin && (
            <div style={{ marginBottom: '16px' }}>
              <label htmlFor="confirmPassword" style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '8px' }}>
                Confirm Password
              </label>
              <div style={inputWrapperStyle}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={inputStyle}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', padding: 0, flexShrink: 0 }}
                >
                  {showConfirmPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22"/></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Terms checkbox - Sign Up only */}
          {!isLogin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <input
                type="checkbox"
                id="agreeTerms"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#7c3aed', cursor: 'pointer', flexShrink: 0 }}
              />
              <label htmlFor="agreeTerms" style={{ fontSize: '13px', color: '#94a3b8' }}>
                I agree to the{' '}
                <Link href="#" style={{ color: '#b480ff', textDecoration: 'underline' }}>Terms of Service</Link>
                {' '}and{' '}
                <Link href="#" style={{ color: '#b480ff', textDecoration: 'underline' }}>Privacy Policy</Link>
              </label>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div style={{
              padding: '12px 16px',
              borderRadius: '10px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: '#f87171',
              fontSize: '14px',
              marginBottom: '16px',
            }}>
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              backgroundColor: '#7c3aed',
              color: '#fff',
              fontWeight: 600,
              fontSize: '15px',
              padding: '14px 0',
              borderRadius: '12px',
              border: 'none',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontFamily: 'inherit',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => { if (!isLoading) (e.target as HTMLButtonElement).style.backgroundColor = '#6d28d9'; }}
            onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.backgroundColor = '#7c3aed'; }}
          >
            {isLoading && (
              <svg style={{ animation: 'spin 1s linear infinite' }} width="20" height="20" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            {isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', margin: '24px 0', gap: '16px' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#232636' }} />
          <span style={{ fontSize: '13px', color: '#64748b' }}>or</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#232636' }} />
        </div>

        {/* Social Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button
            type="button"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              backgroundColor: 'transparent',
              border: '1px solid #2a2d3a',
              borderRadius: '12px',
              color: '#fff',
              padding: '13px 0',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => { (e.target as HTMLButtonElement).style.backgroundColor = '#1a1d28'; }}
            onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.backgroundColor = 'transparent'; }}
          >
            <GoogleIcon />
            {isLogin ? 'Continue with Google' : 'Sign up with Google'}
          </button>
          
          <button
            type="button"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              backgroundColor: 'transparent',
              border: '1px solid #2a2d3a',
              borderRadius: '12px',
              color: '#fff',
              padding: '13px 0',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => { (e.target as HTMLButtonElement).style.backgroundColor = '#1a1d28'; }}
            onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.backgroundColor = 'transparent'; }}
          >
            <AppleIcon />
            {isLogin ? 'Continue with Apple' : 'Sign up with Apple'}
          </button>
        </div>

        {/* Toggle Link */}
        <div style={{ marginTop: '28px', textAlign: 'center', fontSize: '14px', color: '#94a3b8' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            style={{
              background: 'none',
              border: 'none',
              color: '#b480ff',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '14px',
              fontFamily: 'inherit',
              textDecoration: 'underline',
            }}
          >
            {isLogin ? 'Sign Up' : 'Log In'}
          </button>
        </div>
      </div>

      {/* Keyframe for spinner */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input::placeholder {
          color: #4a5568 !important;
        }
      `}</style>
    </div>
  );
}
