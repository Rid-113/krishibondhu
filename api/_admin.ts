import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const url = process.env.SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function adminClient() {
  if (!url || !anonKey || !serviceRoleKey) {
    throw new Error('Supabase server credentials are not configured.');
  }
  return createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function requireUser(req: VercelRequest, res: VercelResponse) {
  if (!url || !anonKey) {
    res.status(503).json({ error: 'Supabase server credentials are not configured.' });
    return null;
  }
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) {
    res.status(401).json({ error: 'Sign in is required.' });
    return null;
  }
  const client = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) {
    res.status(401).json({ error: 'Your session is invalid or expired.' });
    return null;
  }
  return data.user;
}

export async function requireAdmin(req: VercelRequest, res: VercelResponse) {
  if (!url || !anonKey || !serviceRoleKey) {
    res.status(503).json({ error: 'Supabase server credentials are not configured.' });
    return null;
  }
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) {
    res.status(401).json({ error: 'Sign in is required.' });
    return null;
  }

  const client = adminClient();
  const { data: userData, error: userError } = await client.auth.getUser(token);
  if (userError || !userData.user) {
    res.status(401).json({ error: 'Your session is invalid or expired.' });
    return null;
  }

  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('role')
    .eq('id', userData.user.id)
    .single();
  if (profileError) {
    res.status(500).json({ error: 'Could not verify administrator access.' });
    return null;
  }
  if (profile.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access is required.' });
    return null;
  }
  return { client, user: userData.user };
}
