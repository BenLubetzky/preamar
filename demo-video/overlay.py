# Everything the demo draws on top of the app, as one script added to the page: the cursor and click ripple,
# the camera (zooming the app's windows, with the forest following more gently behind them), captions and the end card.
# Every animation runs on requestAnimationFrame + performance.now, so it follows the page's frozen clock frame by frame.

OVERLAY_JS = r"""
(() => {
    if (window.top !== window) return;

    // ---- Tweens: animate a list of numbers from -> to over ms, on the page clock ----
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const tweens = new Map();
    const tween = (key, from, to, ms, apply, done) =>
        tweens.set(key, { from, to, ms, apply, done, start: performance.now() });
    const loop = () => {
        const now = performance.now();
        for (const [key, tw] of tweens) {
            const p = Math.min(1, (now - tw.start) / tw.ms);
            tw.apply(tw.from.map((f, i) => f + (tw.to[i] - f) * ease(p)));
            if (p >= 1) { tweens.delete(key); if (tw.done) tw.done(); }
        }
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    const setup = () => {
        // No page scrolling (the camera pans instead) and no Next.js dev badge
        const style = document.createElement("style");
        style.textContent = "html{overflow:clip!important} nextjs-portal{display:none!important}";
        document.documentElement.appendChild(style);

        // ---- Cursor: follows the real mouse events; a ring on every press ----
        const cursor = document.createElement("div");
        cursor.id = "demo-cursor";
        cursor.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24"><path d="M3 2 L3 19 L7.5 15 L10.5 22 L13.5 20.7 L10.6 14 L16.5 14 Z"
            fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
        cursor.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;" +
            "transform:translate(-100px,-100px);filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))";
        document.documentElement.appendChild(cursor);
        const follow = (e) => { cursor.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 2}px)`; };
        addEventListener("mousemove", follow, true);
        addEventListener("pointermove", follow, true);
        addEventListener("mousedown", (e) => {
            const ring = document.createElement("div");
            ring.style.cssText = `position:fixed;left:${e.clientX - 20}px;top:${e.clientY - 20}px;width:40px;height:40px;` +
                "border-radius:50%;border:3px solid rgba(255,255,255,.9);pointer-events:none;z-index:2147483646";
            document.documentElement.appendChild(ring);
            tween(ring, [0.3, 0.9], [1.2, 0], 420,
                ([s, o]) => { ring.style.transform = `scale(${s})`; ring.style.opacity = o; }, () => ring.remove());
        }, true);
    };
    if (document.documentElement) setup(); else addEventListener("DOMContentLoaded", setup);

    // ---- Camera: the app's windows zoom; the forest behind zooms 35% as much (depth) and always covers the screen ----
    const cam = { s: 1, tx: 0, ty: 0 };
    const applyCam = ([s, tx, ty]) => {
        Object.assign(cam, { s, tx, ty });
        const ui = document.querySelector("h1")?.closest("div.min-h-screen");
        if (ui) {
            ui.style.transformOrigin = "0 0";
            ui.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
        }
        const bg = document.querySelector("canvas");
        if (bg) {
            const W = innerWidth, H = innerHeight;
            const fx = (W / 2 - tx) / s, fy = (H / 2 - ty) / s, sb = 1 + (s - 1) * 0.35;
            const bx = Math.min(0, Math.max(W - sb * W, W / 2 - sb * fx));
            const by = Math.min(0, Math.max(H - sb * H, H / 2 - sb * fy));
            bg.style.transformOrigin = "0 0";
            bg.style.transform = `translate(${bx}px, ${by}px) scale(${sb})`;
        }
    };
    // Puts the unzoomed point (x, y) a little above the middle of the screen (room for the caption) at scale s
    window.__cam = (x, y, s, ms) => {
        const tx = innerWidth / 2 - s * x, ty = innerHeight / 2 - 60 - s * y;
        tween("cam", [cam.s, cam.tx, cam.ty], [s, tx, ty], ms, applyCam);
    };
    window.__camWide = (ms) => tween("cam", [cam.s, cam.tx, cam.ty], [1, 0, 0], ms, applyCam);
    // A point on screen right now -> the same point unzoomed
    window.__unzoom = (vx, vy) => [(vx - cam.tx) / cam.s, (vy - cam.ty) / cam.s];

    // ---- Caption: white text on a dark glass box, always bottom center ----
    const sans = `'Segoe UI Variable Display','Segoe UI',system-ui,sans-serif`;
    let caption = null;
    const showCaption = ([o, y]) => {
        caption.style.opacity = o;
        caption.style.transform = `translate(-50%, ${y}px)`;
    };
    window.__caption = (text) => {
        if (!caption) {
            caption = document.createElement("div");
            caption.style.cssText = "position:fixed;left:50%;bottom:54px;z-index:2147483640;pointer-events:none;" +
                `font:600 42px/1.2 ${sans};letter-spacing:.2px;color:#fff;white-space:nowrap;` +
                "background:rgba(14,11,8,.74);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.12);" +
                "border-radius:16px;padding:16px 32px 18px;box-shadow:0 12px 40px rgba(0,0,0,.45);opacity:0";
            document.documentElement.appendChild(caption);
        }
        const o = Number(caption.style.opacity || 0);
        const fadeIn = () => { caption.textContent = text; tween("cap", [0, 16], [1, 0], 320, showCaption); };
        if (o > 0.01) tween("cap", [o, 0], [0, -8], 180, showCaption, text ? fadeIn : null);
        else if (text) fadeIn();
    };

    // ---- End card ----
    window.__endCard = (icon) => {
        const el = document.createElement("div");
        const pixel = getComputedStyle(document.body).getPropertyValue("--font-vt323") || "monospace";
        el.style.cssText = "position:fixed;inset:0;z-index:2147483645;display:flex;flex-direction:column;" +
            "align-items:center;justify-content:center;background:#0E0C09;opacity:0;pointer-events:none";
        el.innerHTML = `<img src="${icon}" style="width:168px;height:168px;image-rendering:pixelated">
            <div class="demo-logo" style="font-size:148px;line-height:1;color:#F2C86A;margin-top:18px">preamar</div>
            <div style="font:500 40px ${sans};color:#fff;margin-top:10px">Got free time? Spend it well.</div>
            <div style="font:400 28px ${sans};color:#9A8A6A;margin-top:34px">Open source · github.com/BenLubetzky/preamar</div>`;
        el.querySelector(".demo-logo").style.fontFamily = pixel;
        document.documentElement.appendChild(el);
        const cursor = document.getElementById("demo-cursor");
        tween(el, [0], [1], 650, ([o]) => { el.style.opacity = o; if (cursor) cursor.style.opacity = 1 - o; });
    };
})();
"""
