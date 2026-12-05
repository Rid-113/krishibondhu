import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_admin';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = await requireAdmin(req, res);
  if (!auth) return;

  if (req.method === 'GET') {
    const { data, error } = await auth.client.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (error) return res.status(500).json({ error: 'Could not load registered users.' });
    const users = await Promise.all((data?.users ?? []).map(async (user) => {
      const { data: profile } = await auth.client.from('profiles').select('role').eq('id', user.id).maybeSingle();
      return {
        id: user.id,
        email: user.email ?? '',
        phone: user.phone ?? '',
        fullName: typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '',
        role: profile?.role ?? 'farmer',
      };
    }));
    return res.status(200).json({ users });
  }

  if (req.method === 'POST') {
    const { email, password } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {};
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== 'string' || password.length < 8 || password.length > 72) {
      return res.status(400).json({ error: 'Provide a valid email and a password of 8–72 characters.' });
    }
    const { data, error } = await auth.client.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json({ userId: data.user.id });
  }

  if (req.method === 'DELETE') {
    const { userId } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {};
    if (typeof userId !== 'string' || !/^[0-9a-f-]{36}$/i.test(userId)) {
      return res.status(400).json({ error: 'A valid user ID is required.' });
    }
    if (userId === auth.user.id) {
      return res.status(400).json({ error: 'You cannot delete the currently signed-in administrator.' });
    }
    const { error } = await auth.client.auth.admin.deleteUser(userId);
    if (error) return res.status(400).json({ error: error.message });
    return res.status(200).json({ success: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
