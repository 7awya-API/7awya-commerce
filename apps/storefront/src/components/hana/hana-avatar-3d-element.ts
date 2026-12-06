// @ts-nocheck
/* HΛNΛ AI • standalone live 3D companion • WebGL 1 • no external runtime dependencies */
(() => {
  const TAG = "hana-avatar-3d";
  if (typeof window === "undefined" || !window.customElements || customElements.get(TAG)) return;

  const VS =
    "attribute vec3 p;attribute vec3 n;uniform mat4 proj,view,model;varying vec3 N;varying vec3 W;void main(){vec4 w=model*vec4(p,1.0);W=w.xyz;N=normalize(mat3(model)*n);gl_Position=proj*view*w;}";
  const FS =
    "precision mediump float;uniform vec4 color;uniform float glow;varying vec3 N;varying vec3 W;void main(){vec3 l=normalize(vec3(-0.45,0.72,1.0));vec3 v=normalize(vec3(0.0,0.0,4.0)-W);float d=max(dot(normalize(N),l),0.0);float s=pow(max(dot(normalize(N),normalize(l+v)),0.0),26.0);float r=pow(1.0-max(dot(normalize(N),v),0.0),2.0);gl_FragColor=vec4(color.rgb*(0.5+0.5*d)+vec3(0.76,0.9,1.0)*s*0.42+color.rgb*r*glow*0.35,color.a);}";
  const I = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const mul = (a, b) => {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) {
        let v = 0;
        for (let k = 0; k < 4; k++) v += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = v;
      }
    return o;
  };
  const T = (x, y, z) => {
    const m = I();
    m[12] = x;
    m[13] = y;
    m[14] = z;
    return m;
  };
  const S = (x, y, z) => {
    const m = I();
    m[0] = x;
    m[5] = y;
    m[10] = z;
    return m;
  };
  const RX = (a) => {
    const m = I(),
      c = Math.cos(a),
      s = Math.sin(a);
    m[5] = c;
    m[6] = s;
    m[9] = -s;
    m[10] = c;
    return m;
  };
  const RY = (a) => {
    const m = I(),
      c = Math.cos(a),
      s = Math.sin(a);
    m[0] = c;
    m[2] = -s;
    m[8] = s;
    m[10] = c;
    return m;
  };
  const M = (p, s, r = [0, 0, 0]) => mul(mul(mul(mul(T(...p), RY(r[1])), RX(r[0])), S(...s)), I());
  const perspective = (f, a, n, z) => {
    const q = 1 / Math.tan(f / 2),
      d = 1 / (n - z);
    return new Float32Array([
      q / a,
      0,
      0,
      0,
      0,
      q,
      0,
      0,
      0,
      0,
      (z + n) * d,
      -1,
      0,
      0,
      2 * z * n * d,
      0,
    ]);
  };

  function meshSphere(rows = 18, cols = 24) {
    const p = [],
      n = [];
    const at = (r, c) => {
      const t = (r / rows) * Math.PI,
        h = (c / cols) * Math.PI * 2,
        x = Math.sin(t) * Math.cos(h),
        y = Math.cos(t),
        z = Math.sin(t) * Math.sin(h);
      return [x, y, z];
    };
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const a = at(r, c),
          b = at(r + 1, c),
          d = at(r, c + 1),
          e = at(r + 1, c + 1);
        [a, b, d, b, e, d].forEach((v) => {
          p.push(...v);
          n.push(...v);
        });
      }
    return { p: new Float32Array(p), n: new Float32Array(n) };
  }
  function meshTorus(R = 0.8, r = 0.035, seg = 36, sides = 8) {
    const p = [],
      n = [],
      at = (u, v) => [
        (R + r * Math.cos(v)) * Math.cos(u),
        (R + r * Math.cos(v)) * Math.sin(u),
        r * Math.sin(v),
      ],
      norm = (u, v) => [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)];
    for (let i = 0; i < seg; i++)
      for (let j = 0; j < sides; j++) {
        const u = (i / seg) * Math.PI * 2,
          U = ((i + 1) / seg) * Math.PI * 2,
          v = (j / sides) * Math.PI * 2,
          V = ((j + 1) / sides) * Math.PI * 2,
          verts = [
            [at(u, v), norm(u, v)],
            [at(U, v), norm(U, v)],
            [at(u, V), norm(u, V)],
            [at(U, v), norm(U, v)],
            [at(U, V), norm(U, V)],
            [at(u, V), norm(u, V)],
          ];
        verts.forEach(([a, b]) => {
          p.push(...a);
          n.push(...b);
        });
      }
    return { p: new Float32Array(p), n: new Float32Array(n) };
  }
  function meshCone(steps = 14) {
    const p = [],
      n = [];
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2,
        b = ((i + 1) / steps) * Math.PI * 2,
        A = [Math.cos(a), -0.5, Math.sin(a)],
        B = [Math.cos(b), -0.5, Math.sin(b)],
        top = [0, 0.5, 0],
        na = [Math.cos(a) * 0.72, 0.55, Math.sin(a) * 0.72],
        nb = [Math.cos(b) * 0.72, 0.55, Math.sin(b) * 0.72];
      [
        [A, na],
        [top, [0, 1, 0]],
        [B, nb],
        [
          [0, -0.5, 0],
          [0, -1, 0],
        ],
        [B, [0, -1, 0]],
        [A, [0, -1, 0]],
      ].forEach(([x, y]) => {
        p.push(...x);
        n.push(...y);
      });
    }
    return { p: new Float32Array(p), n: new Float32Array(n) };
  }
  const compile = (gl, type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s) || "shader failure");
    return s;
  };
  const createProgram = (gl) => {
    const x = gl.createProgram();
    gl.attachShader(x, compile(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(x, compile(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(x);
    if (!gl.getProgramParameter(x, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(x) || "link failure");
    const a = (k) => gl.getAttribLocation(x, k),
      u = (k) => gl.getUniformLocation(x, k);
    return {
      x,
      p: a("p"),
      n: a("n"),
      proj: u("proj"),
      view: u("view"),
      model: u("model"),
      color: u("color"),
      glow: u("glow"),
    };
  };

  class HanaAvatar3D extends HTMLElement {
    static get observedAttributes() {
      return ["state", "static"];
    }
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML =
        "<style>:host{display:block;position:relative;width:100%;height:100%;min-width:36px;min-height:36px;opacity:0;transition:opacity .3s ease;contain:layout paint style}:host([data-ready]){opacity:1}.stage{position:absolute;inset:0;overflow:hidden;border-radius:50%;background:radial-gradient(circle at 50% 42%,rgba(72,150,255,.22),rgba(17,55,125,.1) 48%,transparent 72%)}canvas{display:block;width:100%;height:100%;touch-action:pan-y}.glint{position:absolute;inset:8%;border:1px solid rgba(130,204,255,.18);border-radius:50%;pointer-events:none;box-shadow:inset 0 0 24px rgba(72,160,255,.08),0 0 28px rgba(72,160,255,.08)}@media(prefers-reduced-motion:reduce){:host{transition:none}}</style><div class='stage'><canvas role='img' aria-label='HΛNΛ AI live interactive 3D character'></canvas><i class='glint'></i></div>";
      this.canvas = this.shadowRoot.querySelector("canvas");
      this.state = this.getAttribute("state") || "idle";
      this.buffers = {};
      this.raf = 0;
      this.visible = true;
      this.pointer = [0, 0];
      this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.staticMode = this.hasAttribute("static");
      this.onPointer = (e) => {
        const r = this.getBoundingClientRect();
        if (r.width && r.height) {
          this.pointer = [
            Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)),
            Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)),
          ];
          if (this.reduced || this.staticMode) this.draw(0);
        }
      };
      this.onLeave = () => {
        this.pointer = [0, 0];
        if (this.reduced || this.staticMode) this.draw(0);
      };
      this.onVisibility = () => this.schedule();
    }
    connectedCallback() {
      if (this.started) return;
      this.started = true;
      this.setAttribute("role", "img");
      this.setAttribute(
        "aria-label",
        this.getAttribute("aria-label") || "HΛNΛ AI live interactive 3D assistant",
      );
      this.addEventListener("pointermove", this.onPointer, { passive: true });
      this.addEventListener("pointerleave", this.onLeave, { passive: true });
      document.addEventListener("visibilitychange", this.onVisibility);
      try {
        this.gl = this.canvas.getContext("webgl", {
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
          depth: true,
        });
        if (!this.gl) return;
        this.program = createProgram(this.gl);
        this.buffers.sphere = this.makeBuffer(meshSphere());
        this.buffers.ring = this.makeBuffer(meshTorus());
        this.buffers.cone = this.makeBuffer(meshCone());
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.enable(this.gl.BLEND);
        this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);
        if ("ResizeObserver" in window) {
          this.resizeObserver = new ResizeObserver(() => this.resize());
          this.resizeObserver.observe(this);
        }
        if ("IntersectionObserver" in window) {
          this.intersectionObserver = new IntersectionObserver(
            (entries) => {
              this.visible = !!entries[0]?.isIntersecting;
              this.schedule();
            },
            { rootMargin: "72px" },
          );
          this.intersectionObserver.observe(this);
        }
        this.resize();
        this.setAttribute("data-ready", "");
        this.schedule();
      } catch (error) {
        this.removeAttribute("data-ready");
        this.dispatchEvent(
          new CustomEvent("hana3d-error", { detail: String(error?.message || error) }),
        );
      }
    }
    disconnectedCallback() {
      this.stop();
      this.resizeObserver?.disconnect();
      this.intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", this.onVisibility);
      this.removeEventListener("pointermove", this.onPointer);
      this.removeEventListener("pointerleave", this.onLeave);
      Object.values(this.buffers).forEach((b) => {
        this.gl?.deleteBuffer(b.p);
        this.gl?.deleteBuffer(b.n);
      });
      this.started = false;
    }
    attributeChangedCallback(name, _old, value) {
      if (name === "state") {
        this.state = ["idle", "think", "listen", "speak"].includes(value) ? value : "idle";
        if (this.gl && (this.reduced || this.staticMode)) this.draw(0);
      }
      if (name === "static") {
        this.staticMode = this.hasAttribute("static");
        if (this.gl) {
          if (this.staticMode) {
            this.stop();
            this.draw(0);
          } else this.schedule();
        }
      }
    }
    makeBuffer(data) {
      const gl = this.gl,
        p = gl.createBuffer(),
        n = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, p);
      gl.bufferData(gl.ARRAY_BUFFER, data.p, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, n);
      gl.bufferData(gl.ARRAY_BUFFER, data.n, gl.STATIC_DRAW);
      return { p, n, count: data.p.length / 3 };
    }
    resize() {
      if (!this.gl) return;
      const r = this.getBoundingClientRect(),
        d = Math.min(window.devicePixelRatio || 1, 1.5),
        w = Math.max(1, Math.round(r.width * d)),
        h = Math.max(1, Math.round(r.height * d));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
        this.gl.viewport(0, 0, w, h);
      }
      if (this.reduced || this.staticMode) this.draw(0);
      else this.schedule();
    }
    schedule() {
      if (!this.gl || !this.visible || document.visibilityState === "hidden") return;
      if (this.reduced || this.staticMode) {
        this.draw(0);
        return;
      }
      if (!this.raf)
        this.raf = requestAnimationFrame((t) => {
          this.raf = 0;
          this.draw(t);
          this.schedule();
        });
    }
    stop() {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    draw(ms) {
      const gl = this.gl,
        p = this.program;
      if (!gl || !p || !this.canvas.width || !this.canvas.height) return;
      const motion = !this.reduced && !this.staticMode,
        t = motion ? ms * 0.001 : 0,
        think = this.state === "think",
        listen = this.state === "listen",
        speak = this.state === "speak",
        blink = motion && t % 5.2 > 4.92 && t % 5.2 < 5.08,
        gx = this.pointer[0] * 0.12,
        gy = this.pointer[1] * 0.09,
        fy = motion ? Math.sin(t * 1.1) * 0.035 : 0,
        rot = [gy + (think ? 0.08 : 0), gx + (motion ? Math.sin(t * 0.4) * 0.09 : 0), 0];
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(p.x);
      gl.uniformMatrix4fv(
        p.proj,
        false,
        perspective(Math.PI / 4, this.canvas.width / this.canvas.height, 0.1, 30),
      );
      gl.uniformMatrix4fv(p.view, false, T(0, 0, -4.15));
      const draw = (shape, pos, size, color, glow = 0.2, rotation = [0, 0, 0]) => {
        const b = this.buffers[shape];
        if (!b) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, b.p);
        gl.enableVertexAttribArray(p.p);
        gl.vertexAttribPointer(p.p, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.n);
        gl.enableVertexAttribArray(p.n);
        gl.vertexAttribPointer(p.n, 3, gl.FLOAT, false, 0, 0);
        gl.uniformMatrix4fv(p.model, false, M(pos, size, rotation));
        gl.uniform4fv(p.color, color);
        gl.uniform1f(p.glow, glow);
        gl.drawArrays(gl.TRIANGLES, 0, b.count);
      };
      draw("ring", [0, fy, -0.3], [1.12, 0.86, 0.92], [0.18, 0.62, 1, 0.52], 1, [
        0.92,
        t * 0.1,
        0.08,
      ]);
      draw("ring", [0, fy, -0.34], [1.18, 0.9, 0.96], [0.64, 0.48, 1, 0.24], 0.7, [
        0.92,
        -t * 0.07,
        -0.04,
      ]);
      draw("sphere", [0, fy, 0], [0.82, 0.88, 0.64], [0.88, 0.93, 1, 1], 0.32, rot);
      draw("sphere", [0, fy - 0.01, 0.53], [0.68, 0.34, 0.16], [0.035, 0.075, 0.17, 1], 0.72, rot);
      draw("sphere", [0, fy + 0.2, 0.625], [0.48, 0.035, 0.025], [0.38, 0.68, 1, 0.22], 1, rot);
      const ey = fy + (listen ? 0.045 : 0.035),
        eh = blink ? 0.016 : listen ? 0.155 : 0.125,
        ew = listen ? 0.105 : 0.098;
      draw("sphere", [-0.255, ey, 0.675], [ew, eh, 0.045], [0.57, 0.86, 1, 1], 1, rot);
      draw("sphere", [0.255, ey, 0.675], [ew, eh, 0.045], [0.57, 0.86, 1, 1], 1, rot);
      draw(
        "sphere",
        [-0.255 + gx * 0.1, ey, 0.715],
        [0.027, 0.043, 0.018],
        [0.98, 1, 1, 1],
        0.7,
        rot,
      );
      draw(
        "sphere",
        [0.255 + gx * 0.1, ey, 0.715],
        [0.027, 0.043, 0.018],
        [0.98, 1, 1, 1],
        0.7,
        rot,
      );
      const mouth = speak ? 0.045 + Math.abs(Math.sin(t * 8.5)) * 0.09 : think ? 0.028 : 0.022;
      draw(
        "sphere",
        [0, fy - 0.245, 0.683],
        [0.12, mouth, 0.035],
        speak ? [0.95, 0.5, 0.82, 1] : [0.45, 0.77, 1, 1],
        0.78,
        rot,
      );
      draw(
        "sphere",
        [-0.435, fy - 0.16, 0.49],
        [0.09, 0.045, 0.026],
        [1, 0.53, 0.72, 0.42],
        0.1,
        rot,
      );
      draw(
        "sphere",
        [0.435, fy - 0.16, 0.49],
        [0.09, 0.045, 0.026],
        [1, 0.53, 0.72, 0.42],
        0.1,
        rot,
      );
      draw(
        "ring",
        [0, fy + 0.755, 0.025],
        [0.59, 0.24, 0.76],
        [0.72, 0.56, 0.2, 0.96],
        0.7,
        [0.12, 0, 0],
      );
      const crown = [
        [-0.43, 0.79, 0.16],
        [-0.22, 0.81, 0.27],
        [0, 0.82, 0.36],
        [0.22, 0.81, 0.27],
        [0.43, 0.79, 0.16],
      ];
      crown.forEach(([x, y, h], i) => {
        draw(
          "cone",
          [x, fy + y + h * 0.3, 0.06],
          [0.1, h, 0.1],
          i === 2 ? [1, 0.84, 0.42, 1] : [0.78, 0.86, 1, 1],
          0.9,
          [0, 0, (i - 2) * -0.12],
        );
        draw(
          "sphere",
          [x, fy + y + h * 0.78, 0.065],
          [0.045, 0.05, 0.04],
          i === 2 ? [1, 0.9, 0.58, 1] : [0.82, 0.92, 1, 1],
          1,
        );
      });
      draw("sphere", [0, fy + 1.23, 0.08], [0.075, 0.09, 0.07], [1, 0.85, 0.97, 1], 1);
      draw(
        "ring",
        [-0.81, fy - 0.04, 0.02],
        [0.145, 0.145, 0.32],
        [0.78, 0.6, 0.24, 0.96],
        0.75,
        [0.26, 0, 0],
      );
      draw(
        "ring",
        [0.81, fy - 0.04, 0.02],
        [0.145, 0.145, 0.32],
        [0.78, 0.6, 0.24, 0.96],
        0.75,
        [0.26, 0, 0],
      );
      if (think)
        for (let i = 0; i < 3; i++) {
          const phase = motion ? t * 3 + i * 1.2 : i * 1.2;
          draw(
            "sphere",
            [(i - 1) * 0.18, fy + 1.35 + Math.sin(phase) * 0.035, 0.02],
            [0.045, 0.045, 0.045],
            [0.48, 0.82, 1, 1],
            1,
          );
        }
      if (listen)
        draw("ring", [0, fy, -0.22], [1.29, 1.02, 0.9], [0.3, 0.82, 1, 0.3], 1, [
          0.96,
          t * 0.08,
          0,
        ]);
    }
  }
  customElements.define(TAG, HanaAvatar3D);
})();
