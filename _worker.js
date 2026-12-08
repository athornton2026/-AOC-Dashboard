const SOURCE = 'https://www.defconlevel.com/current-level/';
function parseEstimate(html) {
  const text = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|#160);/gi,' ').replace(/\s+/g,' ');
  const a = text.match(/OSINT\s+Estimate\s+DEFCON\s+([1-5])\b/i);
  const b = text.match(/current DEFCON level for the United States is\s+([1-5])\b/i);
  if (!a || !b || a[1] !== b[1]) throw new Error('Missing or conflicting estimate');
  return Number(a[1]);
}
async function onRequestGet() {
  try {
    const r = await fetch(SOURCE,{headers:{Accept:'text/html'},signal:AbortSignal.timeout(12000)});
    if (!r.ok) throw new Error('Source unavailable');
    const level = parseEstimate(await r.text());
    return Response.json({level,checkedAt:new Date().toISOString(),source:SOURCE},{headers:{'Cache-Control':'no-store'}});
  } catch { return Response.json({error:'Estimate unavailable'},{status:503,headers:{'Cache-Control':'no-store'}}); }
}

export default { async fetch(request, env) { const u = new URL(request.url); if (u.pathname === "/api/defcom") return request.method === "GET" ? onRequestGet() : new Response("Method not allowed", {status:405}); return env.ASSETS.fetch(request); } };
