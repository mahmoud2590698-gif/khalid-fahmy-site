/* تفريغات الدروس: يعرض نص التفريغ تحت مشغّل الدرس إذا كان للدرس تفريغ (مطابقة بمعرّف يوتيوب). */
(function () {
  var BASE = "/khalid-fahmy-library/data/transcripts/";
  var indexPromise = null;
  var cache = {};
  function loadIndex() {
    if (!indexPromise) indexPromise = fetch(BASE + "index.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    return indexPromise;
  }
  function loadTranscript(id) {
    if (!cache[id]) cache[id] = fetch(BASE + encodeURIComponent(id) + ".json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return cache[id];
  }
  function videoId(src) {
    var m = /youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{11})/.exec(src || "");
    return m ? m[1] : null;
  }
  function injectStyle() {
    if (document.getElementById("kf-transcript-style")) return;
    var s = document.createElement("style");
    s.id = "kf-transcript-style";
    s.textContent = "[role=dialog].kf-has-transcript>div.relative.z-10{overflow-y:auto!important;max-height:94vh;max-height:94dvh;-webkit-overflow-scrolling:touch}" +
      ".kf-transcript{margin:14px 16px 6px;border:1px solid rgba(201,168,76,.35);border-radius:14px;background:rgba(255,255,255,.04);color:#f1f5f2;text-align:right;direction:rtl}" +
      ".kf-transcript>summary{cursor:pointer;padding:12px 16px;font-weight:700;font-size:16px;color:#e8d28a;list-style-position:inside}" +
      ".kf-transcript .kf-transcript-body{max-height:60vh;overflow-y:auto;padding:4px 18px 16px;font-family:'Noto Naskh Arabic','Amiri',serif;font-size:19px;line-height:2.05}" +
      ".kf-transcript .kf-transcript-body p{margin:0 0 12px}" +
      "@media (max-width:640px){.kf-transcript{margin:10px 10px 4px}.kf-transcript .kf-transcript-body{font-size:17px;padding:2px 12px 12px}}";
    document.head.appendChild(s);
  }
  function render(dialog, holder, id, data) {
    if (!data || !Array.isArray(data.paragraphs) || !data.paragraphs.length) return;
    if (holder.getAttribute("data-kf-transcript") !== id) return;
    if (dialog.querySelector('.kf-transcript[data-for="' + id + '"]')) return;
    injectStyle();
    var d = document.createElement("details");
    d.className = "kf-transcript";
    d.open = true;
    d.setAttribute("data-for", id);
    var sum = document.createElement("summary");
    sum.textContent = "نص التفريغ";
    d.appendChild(sum);
    var body = document.createElement("div");
    body.className = "kf-transcript-body";
    data.paragraphs.forEach(function (p) {
      var el = document.createElement("p");
      el.textContent = p;
      body.appendChild(el);
    });
    d.appendChild(body);
    var anchor = holder;
    while (anchor.parentElement && anchor.parentElement !== dialog && !(anchor.parentElement.classList.contains("relative") && anchor.parentElement.classList.contains("p-4"))) anchor = anchor.parentElement;
    var container = anchor.parentElement || dialog;
    if (anchor.nextSibling) container.insertBefore(d, anchor.nextSibling); else container.appendChild(d);
    dialog.classList.add("kf-has-transcript");
  }
  function parentFooter() {
    if (document.getElementById("mueen-parent-links")) return;
    if (!document.body) return;
    var f = document.createElement("footer");
    f.id = "mueen-parent-links";
    f.className = "mueen-parent-links";
    f.setAttribute("dir", "rtl");
    f.setAttribute("aria-label", "روابط منصة مُعين");
    f.innerHTML = '<a href="https://www.facebook.com/profile.php?id=61589935061240" target="_blank" rel="noopener">صفحتنا على فيسبوك</a><span class="mueen-sep" aria-hidden="true">·</span><a href="https://moeenlibrary.com/" target="_blank" rel="noopener">منصة معين</a>';
    document.body.appendChild(f);
  }
  function parentStyle() {
    if (document.getElementById("mueen-parent-style")) return;
    var s = document.createElement("style");
    s.id = "mueen-parent-style";
    s.textContent = ".mueen-parent-links{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2px 6px;box-sizing:border-box;width:100%;margin:0;padding:6px 12px 72px;direction:rtl;text-align:center;font-size:14px;line-height:1.5;background:rgba(127,127,127,.07);border-top:1px solid rgba(127,127,127,.28);color:inherit;position:relative;z-index:5;clear:both}" +
      "@media (min-width:768px){.mueen-parent-links{padding-bottom:6px}}" +
      ".mueen-parent-links a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 10px;color:inherit;text-decoration:underline;text-underline-offset:3px;font-size:14px;opacity:.92}" +
      ".mueen-parent-links .mueen-sep{opacity:.55;padding:0 2px}";
    document.head.appendChild(s);
  }
  function scan() {
    parentStyle();
    parentFooter();
    var frames = document.querySelectorAll('[role="dialog"] iframe');
    for (var i = 0; i < frames.length; i++) {
      (function (f) {
        var id = videoId(f.getAttribute("src"));
        var dialog = f.closest('[role="dialog"]');
        if (!dialog) return;
        var holder = f.parentElement;
        if (!id) return;
        if (holder.getAttribute("data-kf-transcript") === id) return;
        holder.setAttribute("data-kf-transcript", id);
        var old = dialog.querySelectorAll(".kf-transcript");
        for (var k = 0; k < old.length; k++) if (old[k].getAttribute("data-for") !== id) old[k].remove();
        loadIndex().then(function (idx) {
          if (!idx || !idx[id]) return;
          return loadTranscript(id).then(function (data) { render(dialog, holder, id, data); });
        });
      })(frames[i]);
    }
  }
  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(function () { pending = false; scan(); }, 80);
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule); else schedule();
})();
