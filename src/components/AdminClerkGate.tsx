import React from 'react';
import { Link } from 'react-router-dom';
import { SignIn, SignOutButton, useAuth, useUser } from '@clerk/react';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { IS_CLERK_CONFIGURED, isAdminUser } from '../utils/clerkConfig';

interface AdminClerkGateProps {
  children: React.ReactNode;
}

const ClerkGateInner: React.FC<AdminClerkGateProps> = ({ children }) => {
  const { isLoaded, isSignedIn } = useAuth();
  const { isLoaded: userLoaded, user } = useUser();

  if (!isLoaded || (isSignedIn && !userLoaded)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest px-6 py-5 text-sm text-on-surface-variant shadow-sm">
          Checking admin session…
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-5 py-10">
        <div className="text-center">
          <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-on-surface">
            Hijinks Studio Admin
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Sign in with your admin account to manage journal posts, calculators, and corridor routes.
          </p>
        </div>

        <SignIn routing="hash" forceRedirectUrl="/admin" fallbackRedirectUrl="/admin" />

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant hover:text-on-surface"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Winter Hijinks
        </Link>
      </div>
    );
  }

  if (!isAdminUser(user)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center py-10">
        <div className="w-full rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-sm">
          <div className="flex items-center gap-2 text-amber-600">
            <ShieldAlert className="h-5 w-5" />
            <h2 className="text-lg font-bold">Admin Access Required</h2>
          </div>
          <p className="mt-2 text-sm text-on-surface-variant">
            Signed in as{' '}
            <strong className="text-on-surface">
              {user?.primaryEmailAddress?.emailAddress ?? 'standard user'}
            </strong>
            , which does not have admin access to Hijinks Studio.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Site
            </Link>
            <SignOutButton redirectUrl="/">
              <button
                type="button"
                className="rounded-xl border border-outline-variant px-4 py-2 text-sm font-semibold text-on-surface hover:bg-surface-container"
              >
                Sign out
              </button>
            </SignOutButton>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export const AdminClerkGate: React.FC<AdminClerkGateProps> = ({ children }) => {
  if (!IS_CLERK_CONFIGURED) {
    return <>{children}</>;
  }
  return <ClerkGateInner>{children}</ClerkGateInner>;
};
