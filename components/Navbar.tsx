'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Key, ChevronRight, Menu, X } from 'lucide-react';
import { supabase, getCurrentUser } from '@/lib/supabase';

export function Navbar() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const user = await getCurrentUser();
      setIsLoggedIn(Boolean(user));
    };

    checkAuth();

    // Listen to local auth events
    window.addEventListener('bloodbridge_auth_changed', checkAuth);

    // Listen to live Supabase auth changes if client configured
    let unsubscribe = () => {};
    if (supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        setIsLoggedIn(Boolean(session));
      });
      unsubscribe = () => listener?.subscription?.unsubscribe();
    }

    return () => {
      window.removeEventListener('bloodbridge_auth_changed', checkAuth);
      unsubscribe();
    };
  }, []);

  const isDashboardPage = pathname === '/dashboard';

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-lg bg-red-600 flex items-center justify-center shadow-sm group-hover:bg-red-700 transition-colors">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
                BloodBridge <span className="text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-mono font-semibold border border-blue-200">AI</span>
              </span>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Enterprise Intelligence API</span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-semibold text-slate-600">
            <Link href="/#apis" className="hover:text-blue-600 transition-colors">
              APIs
            </Link>
            <Link href="/#playground" className="hover:text-blue-600 transition-colors">
              API Playground
            </Link>
            <Link href="/docs" className="hover:text-blue-600 transition-colors">
              Documentation
            </Link>
            <Link href="/#pricing" className="hover:text-blue-600 transition-colors">
              Pricing
            </Link>
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className={`inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg transition-all gap-2 ${
                  isDashboardPage
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 text-xs font-mono'
                    : 'text-white bg-blue-600 hover:bg-blue-700 shadow-sm'
                }`}
              >
                <Key className="w-4 h-4" />
                {isDashboardPage ? 'Portal Active' : 'Developer Portal'}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all gap-1.5 group"
                >
                  Get API Key
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-3">
          <Link
            href="/#apis"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-slate-700 hover:text-slate-900 text-base py-2 font-medium"
          >
            APIs
          </Link>
          <Link
            href="/#playground"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-slate-700 hover:text-slate-900 text-base py-2 font-medium"
          >
            API Playground
          </Link>
          <Link
            href="/docs"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-slate-700 hover:text-slate-900 text-base py-2 font-medium"
          >
            Documentation
          </Link>
          <Link
            href="/#pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-slate-700 hover:text-slate-900 text-base py-2 font-medium"
          >
            Pricing
          </Link>
          <div className="pt-2 border-t border-slate-200 space-y-2">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center w-full py-2.5 px-4 bg-blue-600 text-white rounded-lg font-semibold"
              >
                Developer Portal
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center w-full py-2 text-slate-700 font-medium"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center w-full py-2.5 px-4 bg-blue-600 text-white rounded-lg font-semibold"
                >
                  Get API Key
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
