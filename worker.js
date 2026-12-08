const json = (d, s = 200) =>
  new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json' } });

export default {
  async fetch(req, env) {
    const { pathname: p } = new URL(req.url), db = env.DB;
    if (p === '/api/contacts' && req.method === 'GET') {
      const { results } = await db.prepare('SELECT id,name,phone,email FROM contacts ORDER BY name').all();
      return json(results);
    }
    if (p === '/api/contacts' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (!b.name || !b.name.trim()) return json({ error: 'Name is required' }, 400);
      await db.prepare('INSERT INTO contacts(name,phone,email) VALUES(?,?,?)')
        .bind(b.name.trim(), b.phone || null, b.email || null).run();
      return json({ ok: true });
    }
    const id = (p.match(/^\/api\/contacts\/(\d+)$/) || [])[1];
    if (id && req.method === 'DELETE') {
      await db.prepare('DELETE FROM contacts WHERE id=?').bind(id).run();
      return json({ ok: true });
    }
    return json({ error: 'Not found' }, 404);
  },
};
