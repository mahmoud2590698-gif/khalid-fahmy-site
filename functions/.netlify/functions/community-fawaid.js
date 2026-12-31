// بديل دالة Netlify community-fawaid: يعرض ملف البيانات الثابت data/community-fawaid.json كما هو.
export async function onRequest(context) {
  const url = new URL("/khalid-fahmy-library/data/community-fawaid.json", context.request.url);
  const res = await context.env.ASSETS.fetch(new Request(url.toString()));
  if (!res.ok) return new Response("[]", { headers: { "content-type": "application/json; charset=utf-8" } });
  return new Response(res.body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" } });
}
