// بديل دالة Netlify library-visits: لا يخزّن شيئًا. الزيارات تُقاس عبر Cloudflare Web Analytics.
export async function onRequest(context) {
  const m = context.request.method;
  if (m === "POST" || m === "OPTIONS") return new Response(null, { status: 204 });
  return new Response(JSON.stringify({ totalPageViews: null, uniqueVisitors: null }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
