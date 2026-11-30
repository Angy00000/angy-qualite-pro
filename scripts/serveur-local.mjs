// Serveur de développement : l'API sur http://localhost:3000, branchée sur un Postgres local (tests/neon-local.mjs).
import http from "node:http";
import "../tests/neon-local.mjs";
process.env.DATABASE_URL ||= "postgres://u:p@neon.local/db";
const api = (await import("../api/index.mjs")).default;
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const r = await api.fetch(new Request(`http://localhost${req.url}`, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : body }));
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(3000, () => console.log("API locale sur :3000"));
