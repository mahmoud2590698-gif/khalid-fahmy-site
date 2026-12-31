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
      ".kf-footnotes{margin:8px 0 4px;padding-top:10px;border-top:1px solid rgba(201,168,76,.35);font-size:.92em}" +
      ".kf-footnotes h3{font-size:1.05em;margin:0 0 6px;color:#e8d28a}" +
      ".kf-footnotes ol{list-style:none;padding:0;margin:0}" +
      ".kf-footnotes li::before{content:attr(data-n) '. ';font-weight:700}" +
      "sup.fn-ref a{color:inherit;text-decoration:none;font-weight:700}" +
      "@media (max-width:640px){.kf-transcript{margin:10px 10px 4px}.kf-transcript .kf-transcript-body{font-size:17px;padding:2px 12px 12px}}";
    document.head.appendChild(s);
  }
  var SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
  function linkSuperscripts(el, nums, seen) {
    var text = el.textContent;
    if (!/[⁰¹²³⁴-⁹]/.test(text)) return;
    el.textContent = "";
    var re = /[⁰¹²³⁴-⁹]+/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
      var n = Number([].map.call(m[0], function (c) { return SUP[c] || ""; }).join(""));
      if (nums[n]) {
        var sup = document.createElement("sup");
        sup.className = "fn-ref";
        var a = document.createElement("a");
        a.href = "#fn-" + n;
        if (!seen[n]) { a.id = "fnref-" + n; seen[n] = true; }
        a.textContent = m[0];
        sup.appendChild(a);
        el.appendChild(sup);
      } else el.appendChild(document.createTextNode(m[0]));
      last = m.index + m[0].length;
    }
    if (last < text.length) el.appendChild(document.createTextNode(text.slice(last)));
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
    var fns = Array.isArray(data.footnotes) ? data.footnotes.filter(function (f) { return f && String(f.text || "").trim(); }) : [];
    var fnNums = {};
    fns.forEach(function (f, i) { fnNums[Number(f.n) || i + 1] = true; });
    var seenFn = {};
    data.paragraphs.forEach(function (p) {
      var el = document.createElement("p");
      el.textContent = p;
      if (fns.length) linkSuperscripts(el, fnNums, seenFn);
      body.appendChild(el);
    });
    if (fns.length) {
      var sec = document.createElement("section");
      sec.className = "kf-footnotes";
      var h = document.createElement("h3");
      h.textContent = "الحواشي";
      sec.appendChild(h);
      var ol = document.createElement("ol");
      fns.forEach(function (f, i) {
        var n = Number(f.n) || i + 1;
        var li = document.createElement("li");
        li.id = "fn-" + n;
        li.setAttribute("data-n", String(n).replace(/\d/g, function (x) { return "٠١٢٣٤٥٦٧٨٩"[+x]; }));
        li.textContent = f.text;
        ol.appendChild(li);
      });
      sec.appendChild(ol);
      body.appendChild(sec);
    }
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

/* صوت Google Drive: إذا تعذّر تشغيل ملف الصوت داخل المشغّل يُعرض مشغّل معاينة Google Drive لنفس الملف. */
(function () {
  function driveId(src) {
    var m = /drive\.google\.com\/uc\?[^"']*[?&]?id=([A-Za-z0-9_-]+)/.exec(src || "") || /drive\.usercontent\.google\.com\/download\?[^"']*id=([A-Za-z0-9_-]+)/.exec(src || "");
    return m ? m[1] : null;
  }
  function swap(a) {
    if (!a || a.tagName !== "AUDIO" || a.dataset.kfDrive === "1") return;
    var id = driveId(a.currentSrc || a.getAttribute("src"));
    if (!id) return;
    a.dataset.kfDrive = "1";
    var frame = document.createElement("iframe");
    frame.className = "kf-drive-audio";
    frame.src = "https://drive.google.com/file/d/" + id + "/preview";
    frame.title = "مشغّل الصوت";
    frame.allow = "autoplay";
    frame.setAttribute("allowfullscreen", "");
    frame.style.cssText = "width:100%;height:120px;border:0;border-radius:12px;background:#000;display:block";
    a.style.display = "none";
    a.pause && a.pause();
    if (a.nextSibling) a.parentNode.insertBefore(frame, a.nextSibling); else a.parentNode.appendChild(frame);
  }
  function check(a) {
    if (!a || a.tagName !== "AUDIO") return;
    if (driveId(a.currentSrc || a.getAttribute("src"))) swap(a);
  }
  function scanAudio() {
    var list = document.querySelectorAll("audio");
    for (var i = 0; i < list.length; i++) check(list[i]);
  }
  new MutationObserver(scanAudio).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("error", function (e) { if (e.target && e.target.tagName === "AUDIO") swap(e.target); }, true);
  scanAudio();
})();
