import { supabase } from './supabase';

export interface AuthenticatedUser {
  id: string;
  email?: string;
}

/**
 * Verifies standard Supabase JWT token received inside the HTTP Authorization header.
 * Automatically handles offline/sandbox mode cleanly when database credentials are not configured or are set to placeholders.
 */
export async function verifySession(request: Request): Promise<AuthenticatedUser | null> {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');
  const isOfflineMode = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                        process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project') ||
                        (!authHeader && (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test'));
  
  if (isOfflineMode) {
    console.log('[AUTH MOCK] Permitting offline/sandbox mock developer credentials.');
    return { id: 'mock-offline-user-id', email: 'mock@openprimer.app' };
  }

  if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
    return null;
  }
  
  const token = authHeader.split(' ')[1];
  if (!token) return null;

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      console.warn('[AUTH ERROR] Supabase token verification failed:', error?.message);
      return null;
    }
    return user;
  } catch (err) {
    console.error('[AUTH EXCEPTION] Failed to verify token:', err);
    return null;
  }
}

/**
 * Verifies whether an incoming task-worker or dispatcher HTTP request is authorized
 * via CRON_SECRET, an authenticated admin/user session, or an explicit dev bypass.
 */
export async function isAuthorizedTaskRequest(request: Request): Promise<boolean> {
  const authHeader = request.headers.get('authorization');
  const { searchParams } = new URL(request.url);
  const secretParam = searchParams.get('secret');
  const cronSecret = process.env.CRON_SECRET;
  const isProd = process.env.NODE_ENV === 'production';

  if (cronSecret && (authHeader === `Bearer ${cronSecret}` || secretParam === cronSecret)) {
    return true;
  }

  try {
    const user = await verifySession(request);
    if (user) {
      return true;
    }
  } catch (err) {
    console.error('[SECURITY] Error during verifySession:', err);
  }

  return !isProd && process.env.ALLOW_OPEN_TASKS === 'true';
}
