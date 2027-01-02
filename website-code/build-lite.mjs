// Lite static build for GitHub Pages (docs/):
// - app.js / app.css are code-only (no embedded media), fetched by a
//   resilient loader in index.html with progress + retries.
// - Images / voice clips / hero video / fonts live as separate base64
//   text files under assets/media/ and assets/fonts/ (snapshot push is
//   UTF-8 only) and are fetched lazily, only when actually shown/played.
//   First load stays well under 1 MB even before gzip.
import tailwind from "bun-plugin-tailwind";
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from "node:fs";
import { basename } from "node:path";

const DOCS = process.env.HOME + "/workspace/edurise-repo-push/docs";
const MEDIA_SRC = "/tmp/edurise-media";
const VERSION = "20270102c";

const lazyAssets = {
  name: "lazy-assets",
  setup(build) {
    build.onLoad({ filter: /\.(jpg|jpeg|png|webp|mp3|mp4)$/ }, (args) => ({
      contents: `export default "assets/media/${basename(args.path)}.b64";`,
      loader: "js",
    }));
  },
};

const result = await Bun.build({
  entrypoints: ["./src/main.tsx"],
  outdir: "./dist-lite",
  target: "browser",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [lazyAssets, tailwind],
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}
for (const o of result.outputs) console.log(o.path, o.size, o.kind);

const files = readdirSync("./dist-lite");
const js = readFileSync(`./dist-lite/${files.find((f) => f.endsWith(".js"))}`, "utf8");
const css = readFileSync(`./dist-lite/${files.find((f) => f.endsWith(".css"))}`, "utf8");
if (js.includes("data:audio") || js.includes("data:image/jpeg")) {
  console.error("media leaked into app.js"); process.exit(1);
}

rmSync(DOCS + "/assets", { recursive: true, force: true });
mkdirSync(DOCS + "/assets/media", { recursive: true });
mkdirSync(DOCS + "/assets/fonts", { recursive: true });
writeFileSync(DOCS + "/assets/app.js", js);
writeFileSync(DOCS + "/assets/app.css", css);

let mediaBytes = 0;
for (const f of readdirSync(MEDIA_SRC)) {
  const b64 = readFileSync(`${MEDIA_SRC}/${f}`).toString("base64");
  writeFileSync(`${DOCS}/assets/media/${f}.b64`, b64);
  mediaBytes += b64.length;
}

// Fonts: extract woff2 subsets from the inline css, ship as lazy b64 files.
const fontsCss = readFileSync("./fonts/fonts-inline.css", "utf8");
const fontFaces = [];
const re = /font-family:'([^']+)';font-style:normal;font-weight:([\d ]+);font-display:swap;src:url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\) format\('woff2'\);unicode-range:([^;}]+)/g;
let m, fi = 0;
while ((m = re.exec(fontsCss))) {
  const name = `font-${fi++}.woff2.b64`;
  writeFileSync(`${DOCS}/assets/fonts/${name}`, m[3]);
  fontFaces.push({ family: m[1], weight: m[2], range: m[4], file: `assets/fonts/${name}` });
}
console.log("media b64 bytes:", mediaBytes, "fonts:", fontFaces.length);

const html = `<!doctype html>
<html lang="hi">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="color-scheme" content="dark" />
    <meta name="description" content="EDURISE Smart Coaching Platform — बोर्ड, JEE–NEET, सरकारी नौकरी और कौशल कोचिंग की स्मार्ट वेबसाइट: कोर्स, शिक्षक परिचय, बैच खोज, AI सहायक और एडमिन पैनल।" />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%231746b8'/%3E%3Ctext x='32' y='44' font-size='34' font-family='sans-serif' font-weight='800' fill='white' text-anchor='middle'%3EE%3C/text%3E%3C/svg%3E" />
    <title>EDURISE Smart Coaching Platform</title>
    <style>
      html, body { margin: 0; background: #06122e; color: #fff8ea; }
      .boot-splash { min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; font-family: system-ui, "Noto Sans Devanagari", sans-serif; text-align: center; padding: 24px; box-sizing: border-box; }
      .boot-logo { width: 64px; height: 64px; border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 34px; font-weight: 800; color: #fff; background: linear-gradient(145deg, #2b5fe3, #1746b8 55%, #0a1c44); box-shadow: inset 0 2px 3px rgba(255,255,255,.55), 0 14px 30px rgba(0,0,0,.5); }
      .boot-name { font-size: 26px; font-weight: 800; letter-spacing: .02em; }
      .boot-name span { color: #d9a521; }
      .boot-spin { width: 34px; height: 34px; border-radius: 50%; border: 4px solid rgba(217,165,33,.25); border-top-color: #d9a521; animation: boot-spin 0.9s linear infinite; }
      @keyframes boot-spin { to { transform: rotate(360deg); } }
      .boot-text { font-size: 15px; color: #c3cdea; max-width: 320px; line-height: 1.5; }
      .boot-bar { width: min(280px, 80vw); height: 8px; border-radius: 99px; background: rgba(255,255,255,.14); overflow: hidden; }
      .boot-fill { height: 100%; width: 0%; border-radius: 99px; background: linear-gradient(90deg, #2b5fe3, #d9a521); transition: width .3s ease; }
      .boot-pct { font-size: 20px; font-weight: 800; color: #d9a521; }
      .boot-retry { display: none; margin-top: 6px; padding: 12px 26px; border: 0; border-radius: 99px; background: #d9a521; color: #06122e; font-size: 16px; font-weight: 800; cursor: pointer; }
    </style>
  </head>
  <body>
    <div data-generated-space-root="">
      <div class="boot-splash" role="status" aria-label="लोड हो रहा है, Loading">
        <div class="boot-logo">E</div>
        <div class="boot-name">EDU<span>RISE</span></div>
        <div class="boot-spin"></div>
        <div class="boot-pct" id="boot-pct">0%</div>
        <div class="boot-bar"><div class="boot-fill" id="boot-fill"></div></div>
        <div class="boot-text" id="boot-text">लोड हो रहा है… धीरे network पर थोड़ा समय लगेगा, page खुल जाएगा।<br/>Loading… on a slow network this may take a little while.</div>
        <button class="boot-retry" id="boot-retry" type="button">फिर से खोलें • Try again</button>
      </div>
    </div>
    <noscript><p style="text-align:center;padding:20px">यह वेबसाइट चलाने के लिए JavaScript चालू करें। • Please enable JavaScript.</p></noscript>
    <script>
    (function () {
      var VERSION = "${VERSION}";
      var TOTAL = ${Buffer.byteLength(js) + Buffer.byteLength(css)};
      var FONTS = ${JSON.stringify(fontFaces)};
      var MIME = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", mp3: "audio/mpeg", mp4: "video/mp4", woff2: "font/woff2" };

      function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

      // Fetch with long timeout + up to 3 retries (backoff). Never gives
      // up on a slow-but-alive connection: each attempt gets 120 seconds.
      function fetchRetry(url, onBytes) {
        var attempt = 0;
        function go() {
          attempt++;
          var ctrl = ("AbortController" in window) ? new AbortController() : null;
          var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 120000) : null;
          return fetch(url, ctrl ? { signal: ctrl.signal } : undefined).then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            if (!res.body || !res.body.getReader) return res.text();
            var reader = res.body.getReader(), chunks = [], got = 0;
            function pump() {
              return reader.read().then(function (r) {
                if (r.done) {
                  var all = new Uint8Array(got), off = 0;
                  chunks.forEach(function (c) { all.set(c, off); off += c.length; });
                  return new TextDecoder("utf-8").decode(all);
                }
                chunks.push(r.value); got += r.value.length;
                if (onBytes) onBytes(r.value.length);
                return pump();
              });
            }
            return pump();
          }).then(function (text) {
            if (timer) clearTimeout(timer);
            return text;
          }).catch(function (err) {
            if (timer) clearTimeout(timer);
            if (attempt > 3) throw err;
            return sleep(attempt * 1500).then(go);
          });
        }
        return go();
      }

      // ---- Lazy media: base64 text file -> blob URL, fetched on demand ----
      var mediaCache = {};
      function resolveMedia(path) {
        if (mediaCache[path]) return mediaCache[path];
        var ext = path.replace(/\\.b64$/, "").split(".").pop().toLowerCase();
        mediaCache[path] = fetchRetry(path + "?v=" + VERSION).then(function (b64) {
          var bin = atob(b64.replace(/\\s+/g, ""));
          var bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return URL.createObjectURL(new Blob([bytes], { type: MIME[ext] || "application/octet-stream" }));
        }).catch(function (err) { delete mediaCache[path]; throw err; });
        return mediaCache[path];
      }
      window.__eduriseResolveMedia = resolveMedia;

      function upgradeEl(el) {
        ["src", "poster"].forEach(function (attr) {
          var v = el.getAttribute && el.getAttribute(attr);
          if (v && v.indexOf("assets/media/") === 0) {
            el.removeAttribute(attr);
            resolveMedia(v).then(function (url) {
              el.setAttribute(attr, url);
              if (el.tagName === "VIDEO" && attr === "src") {
                el.muted = true;
                var p = el.play(); if (p) p.catch(function () {});
              }
            }).catch(function () {});
          }
        });
      }
      function scan(root) {
        if (!root || !root.querySelectorAll) return;
        root.querySelectorAll("img, video").forEach(upgradeEl);
        if (root.tagName === "IMG" || root.tagName === "VIDEO") upgradeEl(root);
      }
      var observer = new MutationObserver(function (muts) {
        muts.forEach(function (mu) {
          if (mu.type === "attributes") upgradeEl(mu.target);
          mu.addedNodes.forEach(scan);
        });
      });
      observer.observe(document.documentElement, {
        childList: true, subtree: true, attributes: true, attributeFilter: ["src", "poster"],
      });

      // ---- Fonts in background after first paint (swap when ready) ----
      function loadFonts() {
        if (!("FontFace" in window)) return;
        FONTS.forEach(function (f) {
          fetchRetry(f.file + "?v=" + VERSION).then(function (b64) {
            var bin = atob(b64.replace(/\\s+/g, ""));
            var bytes = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            var face = new FontFace(f.family, bytes.buffer, { weight: f.weight, unicodeRange: f.range, display: "swap" });
            return face.load().then(function (loaded) { document.fonts.add(loaded); });
          }).catch(function () {});
        });
      }

      // ---- Boot: code only, with progress ----
      var received = 0;
      function progress(n) {
        received += n;
        var pct = Math.min(99, Math.floor((received / TOTAL) * 100));
        var fill = document.getElementById("boot-fill");
        var label = document.getElementById("boot-pct");
        if (fill) fill.style.width = pct + "%";
        if (label) label.textContent = pct + "%";
      }
      Promise.all([
        fetchRetry("assets/app.css?v=" + VERSION, progress),
        fetchRetry("assets/app.js?v=" + VERSION, progress),
      ]).then(function (parts) {
        var fill = document.getElementById("boot-fill");
        var label = document.getElementById("boot-pct");
        if (fill) fill.style.width = "100%";
        if (label) label.textContent = "100%";
        var style = document.createElement("style");
        style.textContent = parts[0];
        document.head.appendChild(style);
        var script = document.createElement("script");
        script.type = "module";
        script.src = URL.createObjectURL(new Blob([parts[1]], { type: "text/javascript" }));
        document.body.appendChild(script);
        if ("requestIdleCallback" in window) requestIdleCallback(loadFonts, { timeout: 4000 });
        else setTimeout(loadFonts, 1500);
      }).catch(function () {
        var text = document.getElementById("boot-text");
        var retry = document.getElementById("boot-retry");
        if (text) text.textContent = "network बहुत धीमा है — button दबाकर फिर से कोशिश करें। • Network is very slow — tap to try again.";
        if (retry) {
          retry.style.display = "block";
          retry.onclick = function () { location.reload(); };
        }
      });
    })();
    </script>
  </body>
</html>
`;
writeFileSync(DOCS + "/index.html", html);
console.log("index.html bytes:", Buffer.byteLength(html));
console.log("initial code bytes (index+css+js):", Buffer.byteLength(html) + Buffer.byteLength(css) + Buffer.byteLength(js));
