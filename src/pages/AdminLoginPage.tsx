import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  Info,
  Database,
} from 'lucide-react';
import { dataService } from '../services/dataService';
import { AdminUser } from '../types';
import { BrandLogo } from '../components/BrandLogo';

interface AdminLoginPageProps {
  onLoginSuccess: (admin: AdminUser) => void;
  navigate: (route: string) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onLoginSuccess,
  navigate,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showSetupHint, setShowSetupHint] = useState(false);

  const isLiveSupabase = dataService.isUsingLiveSupabase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMessage('Please enter your Supabase admin email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const adminUser = await dataService.loginAdmin(identifier.trim(), password);
      onLoginSuccess(adminUser);
      navigate('/admin');
    } catch (err: any) {
      console.error('[AdminLoginPage] Sign-in error:', err);
      setErrorMessage(err?.message || 'Authentication failed. Please verify your Supabase Auth credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl border border-neutral-200 shadow-xl p-8 space-y-6">

        {/* Top Header with Official Logo */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo size="md" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-neutral-900 font-heading">
              Admin Portal Login
            </h1>
            <p className="text-xs text-neutral-500">
              Content, Product &amp; Order Management
            </p>
          </div>
          {isLiveSupabase && (
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <Database className="w-3 h-3" />
              <span>Authenticated via Supabase Auth</span>
            </div>
          )}
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Supabase Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full pl-9 pr-3 py-2.5 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your Supabase Auth password"
                autoComplete="current-password"
                className="w-full pl-9 pr-10 py-2.5 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 text-xs font-semibold text-white bg-[#151515] hover:bg-neutral-800 disabled:opacity-50 rounded-lg shadow transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <span>{isLoading ? 'Verifying with Supabase...' : 'Sign In to Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Admin Setup Guide Accordion */}
        <div className="pt-2 border-t border-neutral-100">
          <button
            type="button"
            onClick={() => setShowSetupHint(!showSetupHint)}
            className="w-full flex items-center justify-between text-[11px] text-neutral-500 hover:text-neutral-800"
          >
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#D71920]" />
              <span>How to Set Up Your Supabase Admin Account</span>
            </span>
            <span>{showSetupHint ? 'Hide' : 'View'}</span>
          </button>

          {showSetupHint && (
            <div className="mt-2.5 p-3 bg-neutral-50 rounded-lg border border-neutral-200 text-[11px] text-neutral-600 space-y-2 leading-relaxed">
              <p>
                <strong>1.</strong> In Supabase Dashboard → <strong>Authentication → Users</strong>, click <strong>Add user → Create new user</strong> with your email &amp; password (enable Auto Confirm User).
              </p>
              <p>
                <strong>2.</strong> In Supabase <strong>SQL Editor</strong>, promote your user to admin:
              </p>
              <pre className="p-2 bg-neutral-900 text-neutral-100 rounded text-[10px] overflow-x-auto font-mono">
{`INSERT INTO public.profiles (id, display_name, role)
SELECT id, 'Administrator', 'admin'
FROM auth.users WHERE email = 'your-email@example.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';`}
              </pre>
            </div>
          )}
        </div>

        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="text-xs text-neutral-500 hover:text-neutral-800 hover:underline"
          >
            ← Return to Public Website
          </button>
        </div>

      </div>
    </div>
  );
};
