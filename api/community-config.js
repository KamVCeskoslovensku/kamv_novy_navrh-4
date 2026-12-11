module.exports = function config(req, res) {
  const { KAMV_SUPABASE_URL: url, KAMV_SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).end();
  if (!url || !key) return res.status(503).json({ message: 'Komunita zatiaľ nie je pripojená k databáze.' });
  return res.json({ url, key, owner: process.env.KAMV_ADMIN_USER_ID || '27a2f433-bed6-4463-90f6-6c8a4e41c031' });
};
