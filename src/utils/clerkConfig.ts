export const CLERK_APP_ID = 'app_3MtCFwkThLgWrGvZm04wLM7YkKG';

export const CLERK_PUBLISHABLE_KEY =
  (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';

export const IS_CLERK_CONFIGURED =
  /^pk_(test|live)_[A-Za-z0-9]+/.test(CLERK_PUBLISHABLE_KEY) &&
  !CLERK_PUBLISHABLE_KEY.includes('YOUR_') &&
  !CLERK_PUBLISHABLE_KEY.includes('...');

export const ADMIN_EMAILS: string[] = (
  (import.meta.env.VITE_ADMIN_EMAILS as string | undefined) ?? 'nick@ettilapse.com'
)
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

interface ClerkUserLike {
  publicMetadata?: Record<string, unknown> | null;
  primaryEmailAddress?: { emailAddress?: string | null } | null;
  emailAddresses?: Array<{ emailAddress?: string | null }> | null;
}

export function isAdminUser(user: ClerkUserLike | null | undefined): boolean {
  if (!user) return false;
  if (user.publicMetadata?.role === 'admin') return true;
  if (ADMIN_EMAILS.length === 0) return false;

  const emails = new Set<string>();
  if (user.primaryEmailAddress?.emailAddress) {
    emails.add(user.primaryEmailAddress.emailAddress.toLowerCase());
  }
  for (const entry of user.emailAddresses ?? []) {
    if (entry.emailAddress) {
      emails.add(entry.emailAddress.toLowerCase());
    }
  }
  return ADMIN_EMAILS.some((allowed) => emails.has(allowed));
}
