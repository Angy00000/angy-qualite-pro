// Imite l'endpoint HTTP /sql de Neon au-dessus d'un Postgres local (tests uniquement).
import pg from "pg";
const pool = new pg.Pool({ host: process.env.PGHOST || "/tmp", port: Number(process.env.PGPORT || 5434), user: "postgres", database: "postgres" });
const raw = { getTypeParser: () => (v) => v };
const run = async (c, { query, params }) => {
  const r = await c.query({ text: query, values: params, types: raw });
  return { fields: r.fields.map((f) => ({ name: f.name, dataTypeID: f.dataTypeID })), rows: r.rows };
};
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opts) => {
  if (!String(url).endsWith("/sql")) return realFetch(url, opts);
  const body = JSON.parse(opts.body);
  const c = await pool.connect();
  try {
    if (body.queries) {
      await c.query("begin");
      const results = [];
      try { for (const q of body.queries) results.push(await run(c, q)); await c.query("commit"); }
      catch (e) { await c.query("rollback"); throw e; }
      return new Response(JSON.stringify({ results }), { status: 200 });
    }
    return new Response(JSON.stringify(await run(c, body)), { status: 200 });
  } catch (e) {
    return new Response(JSON.stringify({ message: e.message }), { status: 400 });
  } finally { c.release(); }
};
export const fermer = () => pool.end();
