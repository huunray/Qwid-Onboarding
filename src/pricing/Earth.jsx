/* ============================================================
   Earth: a WebGL2 globe drawn from NASA's public-domain
   Blue Marble (day) and Black Marble (night) maps.

   mode "real": photographic earth, night side lit by cities,
                sunrise along the limb (closing CTA horizon).
   mode "dots": holographic dot-matrix earth, with optional
                payment routes drawn on a 2D overlay.
   mode "halo": light dots and dotted meridian rings on a
                transparent sphere (hero backdrop).

   layout(w, h) returns { cx, cy, r } in CSS px, so the same
   component can show a whole globe or just an arc of one.
   ============================================================ */
import { useEffect, useRef } from "react";

const DAY = "assets/earth/earth-day.jpg";
const NIGHT = "assets/earth/earth-night.jpg";

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;      // device px
uniform vec2 uCenter;   // device px, top-left origin
uniform float uRadius;  // device px
uniform float uSpin;    // radians
uniform float uTilt;    // radians, + tips the north pole toward the viewer
uniform vec3 uSun;      // view space
uniform float uGlow;    // atmosphere falloff, device px
uniform int uMode;      // 0 real, 1 dots, 2 halo (transparent dots + meridian rings)
uniform float uDot;     // dot grid spacing, degrees
uniform sampler2D uDay;
uniform sampler2D uNight;
out vec4 o;

const float PI = 3.14159265;

vec3 rotX(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x, v.y*c - v.z*s, v.y*s + v.z*c); }
// the outermost texel columns carry resize bleed: stay just inside them
vec2 toUV(vec3 w){ float u = fract(atan(w.x, w.z) / (2.0*PI) + 0.5); return vec2(0.0008 + u * 0.9984, 0.5 - asin(clamp(w.y, -1.0, 1.0)) / PI); }
// sample across the 0/1 longitude seam without a mip-level jump
vec3 seamless(sampler2D s, vec2 uv){
  vec2 uv2 = vec2(fract(uv.x + 0.5), uv.y);
  vec2 dx = dFdx(uv), dy = dFdy(uv), dx2 = dFdx(uv2), dy2 = dFdy(uv2);
  if (dot(dx2, dx2) + dot(dy2, dy2) < dot(dx, dx) + dot(dy, dy)) { dx = dx2; dy = dy2; }
  return textureGrad(s, uv, dx, dy).rgb;
}
float landAt(vec2 uv){ vec3 d = textureLod(uDay, uv, 1.5).rgb; return smoothstep(0.08, 0.2, max(d.g - d.b * 0.35, d.r - 0.05)); }

void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = (frag - uCenter) / uRadius; p.y = -p.y;
  float d = length(p);
  float px = 1.0 / uRadius;
  vec3 sun = normalize(uSun);

  // ---- atmosphere halo outside the disk ----
  float out_ = max(d - 1.0, 0.0) * uRadius;
  float facing = clamp(dot(normalize(p), normalize(sun.xy + 1e-4)) * 0.5 + 0.5, 0.0, 1.0);
  float halo = exp(-out_ / uGlow);
  vec3 haloCol = uMode == 0
    ? mix(vec3(0.02, 0.22, 0.7), vec3(0.35, 0.78, 1.0), pow(facing, 3.0)) * (0.3 + 0.85 * pow(facing, 4.0))
    : vec3(0.0, 0.45, 1.0) * 0.55;
  vec4 col = uMode == 2 ? vec4(0.0) : vec4(haloCol * halo, halo * (uMode == 0 ? 0.35 + 0.65 * facing : 0.6));
  if (d >= 1.0 + px) { o = col; return; }

  // ---- surface ----
  float z = sqrt(max(1.0 - d*d, 0.0));
  vec3 n = vec3(p, z);
  vec3 w = rotX(n, -uTilt);
  float lon = atan(w.x, w.z) + uSpin;
  vec3 ws = vec3(sin(lon) * length(w.xz), w.y, cos(lon) * length(w.xz));
  vec2 uv = toUV(ws);
  float fres = pow(1.0 - z, 2.5);
  vec3 c;

  if (uMode == 0) {
    vec3 day = seamless(uDay, uv);
    vec3 night = seamless(uNight, uv);
    float l = dot(n, sun);
    float dayMix = smoothstep(-0.12, 0.35, l);
    float land = landAt(uv);
    // cool, slightly desaturated day side so it sits with the brand blues
    vec3 dayCol = mix(day, vec3(dot(day, vec3(0.3, 0.55, 0.15))) * vec3(0.55, 0.8, 1.15), 0.35);
    dayCol *= 0.25 + 1.1 * max(l, 0.0);
    // city lights: warm cores, cool surroundings
    float lum = dot(night, vec3(0.33));
    vec3 lights = vec3(1.0, 0.78, 0.45) * smoothstep(0.18, 0.7, lum) * 1.6 + night * vec3(0.25, 0.45, 1.0) * 0.9;
    c = mix(lights, dayCol, dayMix);
    // ocean glint
    vec3 h = normalize(sun + vec3(0.0, 0.0, 1.0));
    c += vec3(0.6, 0.85, 1.0) * pow(max(dot(n, h), 0.0), 60.0) * (1.0 - land) * dayMix * 0.8;
    // scattering at the limb, strongest toward the sun
    float limbLit = smoothstep(-0.35, 0.5, l);
    float thin = pow(1.0 - z, 5.0);
    c += mix(vec3(0.0, 0.18, 0.55), vec3(0.3, 0.7, 1.0), limbLit) * (fres * 0.35 + thin * 1.6) * (0.4 + 0.8 * limbLit);
    // light haze over the lit hemisphere
    c = mix(c, vec3(0.08, 0.3, 0.75), fres * 0.35 * limbLit);
  } else {
    // dot matrix: rows every uDot deg, dots spaced evenly along each row
    float dLat = uDot * PI / 180.0;
    float lat = asin(clamp(ws.y, -1.0, 1.0));
    float lonW = atan(ws.x, ws.z);
    float row = floor((lat + PI * 0.5) / dLat);
    float latC = (row + 0.5) * dLat - PI * 0.5;
    float nRow = max(floor(2.0 * PI * cos(latC) / dLat), 1.0);
    float cell = floor((lonW + PI) / (2.0 * PI) * nRow);
    float lonC = (cell + 0.5) / nRow * 2.0 * PI - PI;
    vec2 dv = vec2((lonW - lonC) * cos(lat), lat - latC);
    float r = length(dv) / dLat;
    float aa = fwidth(r) * 1.2;
    float dotMask = 1.0 - smoothstep(0.30 - aa, 0.30 + aa, r);
    vec2 uvC = vec2(fract(lonC / (2.0 * PI) + 0.5), 0.5 - latC / PI);
    float land = landAt(uvC) * step(-1.13, latC); // leave Antarctica out
    if (uMode == 2) {
      // light dots on a transparent sphere, dimmer toward the limb
      float shade = mix(0.3, 1.0, smoothstep(0.0, 0.75, z));
      float landDots = dotMask * land * shade;
      // dotted meridians every 20 deg: they bunch into rings near the limb
      float mStep = PI / 9.0;
      float mLon = floor(lonW / mStep + 0.5) * mStep;
      float mr = length(vec2((lonW - mLon) * cos(lat), lat - latC)) / dLat;
      float maa = fwidth(mr) * 1.2;
      float mer = (1.0 - smoothstep(0.24 - maa, 0.24 + maa, mr)) * (1.0 - smoothstep(1.15, 1.35, abs(lat)));
      float rim = smoothstep(0.95, 0.15, z);
      float a = max(landDots, mer * (0.18 + 0.7 * rim));
      vec3 c2 = mix(vec3(0.6, 0.84, 1.0), vec3(1.0), shade);
      float edge2 = clamp((1.0 - d) / px * 0.75, 0.0, 1.0);
      o = vec4(c2, a * edge2);
      return;
    }
    float light = 0.35 + 0.65 * smoothstep(-0.2, 0.9, dot(n, sun));
    vec3 body = mix(vec3(0.004, 0.02, 0.06), vec3(0.01, 0.07, 0.18), z);
    vec3 dotCol = mix(vec3(0.0, 0.45, 1.0), vec3(0.55, 0.88, 1.0), smoothstep(0.4, 1.0, light)) * light;
    c = body + dotCol * dotMask * land * 1.15 + vec3(0.0, 0.25, 0.7) * dotMask * (1.0 - land) * 0.08;
    // faint graticule every 30 deg
    float gLat = abs(fract(lat / (PI / 6.0)) - 0.5);
    float gLon = abs(fract(lonW / (PI / 6.0)) - 0.5);
    float gw = fwidth(lat / (PI / 6.0)) * 1.0;
    float grid = (1.0 - smoothstep(0.5 - gw, 0.5, gLat)) + (1.0 - smoothstep(0.5 - fwidth(lonW / (PI / 6.0)), 0.5, gLon));
    c += vec3(0.0, 0.35, 0.9) * min(grid, 1.0) * 0.06 * z;
    c += vec3(0.1, 0.55, 1.0) * fres * 0.9;
  }

  float edge = clamp((1.0 - d) / px * 0.75, 0.0, 1.0);
  o = vec4(mix(col.rgb, c, edge), mix(col.a, 1.0, edge));
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

function loadTexture(gl, url, onReady) {
  const tex = gl.createTexture();
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    onReady();
  };
  img.src = url;
  return tex;
}

/* ---- route geometry shared with the 2D overlay ---- */
const rad = (d) => (d * Math.PI) / 180;
function unit(lat, lon) {
  const la = rad(lat), lo = rad(lon);
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
}
function slerp(a, b, t) {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(dot);
  if (om < 1e-5) return a;
  const s = Math.sin(om), k1 = Math.sin((1 - t) * om) / s, k2 = Math.sin(t * om) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}
// world -> view, the inverse of the shader's mapping
function toView(v, spin, tilt) {
  const c = Math.cos(-spin), s = Math.sin(-spin);
  const x = v[0] * c + v[2] * s, z = -v[0] * s + v[2] * c, y = v[1];
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  return [x, y * ct - z * st, y * st + z * ct];
}

export default function Earth({
  mode = "real",
  layout,
  spinSpeed = 0.02,   // radians per second
  spin0 = 0,
  tilt = 0.3,
  sun = [0.6, 0.5, 0.65],
  glow = 30,
  dotDeg = 1.8,       // dot grid spacing for the dot modes
  routes = null,      // [{ from:[lat,lon], to:[lat,lon] }]
  cities = null,      // [[lat,lon], ...]
  draggable = false,
  className = ""
}) {
  const wrapRef = useRef(null);
  const glRef = useRef(null);
  const fxRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current, canvas = glRef.current, fx = fxRef.current;
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: false, antialias: false, alpha: true });
    if (!gl) { wrap.classList.add("is-fallback"); return; }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    const u = { res: U("uRes"), center: U("uCenter"), radius: U("uRadius"), spin: U("uSpin"), tilt: U("uTilt"), sun: U("uSun"), glow: U("uGlow"), mode: U("uMode"), dot: U("uDot"), day: U("uDay"), night: U("uNight") };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let pending = mode === "real" ? 2 : 1;
    const ready = () => { if (--pending === 0) { wrap.classList.add("is-ready"); frame(performance.now()); } };
    gl.activeTexture(gl.TEXTURE0);
    const tDay = loadTexture(gl, DAY, ready);
    let tNight = null;
    if (mode === "real") { gl.activeTexture(gl.TEXTURE1); tNight = loadTexture(gl, NIGHT, ready); }

    const ctx = fx ? fx.getContext("2d") : null;
    const routeVecs = (routes || []).map((r, i) => ({ a: unit(...r.from), b: unit(...r.to), off: i * 0.37, speed: 0.16 + (i % 3) * 0.04 }));
    const cityVecs = (cities || []).map((c) => unit(...c));

    let W = 0, H = 0, dpr = 1, L = { cx: 0, cy: 0, r: 1 };
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      for (const c of [canvas, fx]) if (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      L = layout(W, H);
      if (!running) frame(performance.now());
    };

    let spin = spin0, last = performance.now(), raf = 0, running = false, visible = true;
    let drag = null, vel = 0;

    function drawRoutes(t) {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const P = (v, h = 1) => {
        const n = toView(v, spin, tilt);
        return { x: L.cx + n[0] * L.r * h, y: L.cy - n[1] * L.r * h, front: n[2] > 0 || Math.hypot(n[0], n[1]) * h > 1.0 };
      };
      for (const r of routeVecs) {
        const dot = r.a[0] * r.b[0] + r.a[1] * r.b[1] + r.a[2] * r.b[2];
        const lift = 0.06 + Math.acos(Math.max(-1, Math.min(1, dot))) * 0.12;
        const N = 48, pts = [];
        for (let i = 0; i <= N; i++) { const s = i / N; pts.push(P(slerp(r.a, r.b, s), 1 + Math.sin(Math.PI * s) * lift)); }
        // the arc itself, faint
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = "rgba(0,146,255,0.32)";
        ctx.beginPath();
        let pen = false;
        for (const q of pts) { if (q.front) { pen ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); pen = true; } else pen = false; }
        ctx.stroke();
        // a payment travelling along it, with a tail
        const head = ((t / 1000) * r.speed + r.off) % 1.6;
        if (head <= 1.15) {
          const tail = 0.22;
          for (let i = 1; i <= N; i++) {
            const s = i / N;
            const k = (s - (head - tail)) / tail;
            if (k < 0 || s > head) continue;
            const q0 = pts[i - 1], q1 = pts[i];
            if (!q0.front || !q1.front) continue;
            ctx.strokeStyle = `rgba(120,210,255,${(k * 0.95).toFixed(3)})`;
            ctx.lineWidth = 1 + k * 1.8;
            ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y); ctx.stroke();
          }
          if (head <= 1) {
            const hq = P(slerp(r.a, r.b, head), 1 + Math.sin(Math.PI * head) * lift);
            if (hq.front) {
              const g = ctx.createRadialGradient(hq.x, hq.y, 0, hq.x, hq.y, 10);
              g.addColorStop(0, "rgba(220,245,255,1)"); g.addColorStop(0.35, "rgba(0,170,255,0.6)"); g.addColorStop(1, "rgba(0,146,255,0)");
              ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hq.x, hq.y, 10, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }
      // cities: a dot and a ring that breathes
      for (let i = 0; i < cityVecs.length; i++) {
        const n = toView(cityVecs[i], spin, tilt);
        if (n[2] < 0.05) continue;
        const x = L.cx + n[0] * L.r, y = L.cy - n[1] * L.r, a = Math.min(1, n[2] * 2.5);
        const ph = ((t / 1000) * 0.6 + i * 0.29) % 1;
        ctx.strokeStyle = `rgba(0,170,255,${((1 - ph) * 0.7 * a).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y, 3 + ph * 12, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = `rgba(210,240,255,${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!drag && !reduce) { spin += spinSpeed * dt + vel; vel *= 0.94; }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform2f(u.center, L.cx * dpr, L.cy * dpr);
      gl.uniform1f(u.radius, L.r * dpr);
      gl.uniform1f(u.spin, spin);
      gl.uniform1f(u.tilt, tilt);
      gl.uniform3f(u.sun, sun[0], sun[1], sun[2]);
      gl.uniform1f(u.glow, glow * dpr);
      gl.uniform1i(u.mode, mode === "real" ? 0 : mode === "halo" ? 2 : 1);
      gl.uniform1f(u.dot, dotDeg);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tDay); gl.uniform1i(u.day, 0);
      if (tNight) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tNight); gl.uniform1i(u.night, 1); }
      else gl.uniform1i(u.night, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      drawRoutes(reduce ? 4000 : now);
    }

    const loop = (now) => { frame(now); raf = requestAnimationFrame(loop); };
    const start = () => { if (running || reduce || pending > 0 || !visible) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }, { rootMargin: "100px" });
    io.observe(wrap);
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();
    const readyWatch = setInterval(() => { if (pending === 0) { clearInterval(readyWatch); start(); } }, 50);

    // drag to spin
    const down = (e) => { if (!draggable) return; drag = { x: e.clientX, spin }; vel = 0; wrap.setPointerCapture(e.pointerId); wrap.classList.add("is-dragging"); };
    const move = (e) => {
      if (!drag) return;
      const ns = drag.spin - ((e.clientX - drag.x) / L.r) * 1.1;
      vel = (ns - spin) * 0.25; spin = ns;
      if (!running) frame(performance.now());
    };
    const up = () => { drag = null; wrap.classList.remove("is-dragging"); };
    wrap.addEventListener("pointerdown", down);
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerup", up);
    wrap.addEventListener("pointercancel", up);

    return () => {
      stop(); io.disconnect(); ro.disconnect(); clearInterval(readyWatch);
      wrap.removeEventListener("pointerdown", down);
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerup", up);
      wrap.removeEventListener("pointercancel", up);
      gl.deleteTexture(tDay); if (tNight) gl.deleteTexture(tNight);
      gl.deleteBuffer(buf); gl.deleteProgram(prog);
    };
    // the globe is configured once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={wrapRef} className={"pp-earth pp-earth-" + mode + (draggable ? " is-draggable" : "") + " " + className} aria-hidden="true">
      <canvas ref={glRef} />
      {routes && <canvas ref={fxRef} className="pp-earth-fx" />}
    </div>
  );
}
