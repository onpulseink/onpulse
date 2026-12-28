{
  // ---------- Edit these ----------
  // public Robinhood Chain nodes, read only; the second is used when the first fails
  const RPC = ['https://rpc.mainnet.chain.robinhood.com', 'https://robinhood-rpc.publicnode.com'];
  const KINDS = [
    ['Coil', 'Two tubes wound around the same ring.'],
    ['Drift', 'Five drops that keep merging and pulling apart.'],
    ['Reef', 'A thin sheet folded through a ball, with holes right through it.'],
    ['Halo', 'Three rings on separate axes around a small core.'],
    ['Bloom', 'Six deep folds wrapped around a sphere.'],
    ['Prism', 'A twisted square column with ridged sides.'],
  ];
  // --------------------------------
  const $ = (i) => document.getElementById(i),
    TAU = Math.PI * 2,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    mix = (a, b, k) => a + (b - a) * k,
    ease = (v, a, b) => {
      const k = clamp((v - a) / (b - a));
      return k * k * (3 - 2 * k);
    };

  function make(cv, src, names) {
    const g = cv.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!g) return null;
    const pr = g.createProgram();
    for (const [ty, s] of [
      [g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],
      [g.FRAGMENT_SHADER, src],
    ]) {
      const sh = g.createShader(ty);
      g.shaderSource(sh, s.trim());
      g.compileShader(sh);
      if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) {
        console.error(g.getShaderInfoLog(sh));
        return null;
      }
      g.attachShader(pr, sh);
    }
    g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) {
      console.error(g.getProgramInfoLog(pr));
      return null;
    }
    g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0);
    g.bindAttribLocation(pr, 0, 'a');
    g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
    const u = {};
    for (const n of names) u[n] = g.getUniformLocation(pr, n);
    return { g, u, cv };
  }
  const bg = make($('bg'), $('ink-shader').textContent, ['R', 'T', 'P', 'F', 'M', 'L', 'I', 'O']);
  const art = make($('art'), $('sculpture-shader').textContent, [
    'R',
    'C',
    'S',
    'T',
    'P',
    'F',
    'G',
    'Q',
    'A',
    'B',
    'D',
    'W',
    'N',
  ]);

  const upright = matchMedia('(max-width:760px) and (max-aspect-ratio:13/10)');
  let W,
    H,
    wide,
    small,
    q = 0.8,
    target = 0,
    along = 0,
    roll = 0,
    past = 0,
    p = 0,
    t = 0,
    last = 0,
    start = 0,
    yaw = 0.5,
    pitch = 0.3,
    vy = 0,
    vp = 0,
    mx = 0,
    my = 0,
    sx = 0,
    sy = 0,
    flash = 0,
    hit = 0,
    kind = 0,
    no = 1,
    slow = 0,
    fast = 0,
    held = null;
  const w = [1, 0, 0, 0, 0, 0],
    par = [0.5, 0.5],
    P = [0, 0],
    Q = [0, 0],
    balls = new Float32Array(20),
    drops = new Float32Array(16);
  function fit() {
    W = $('bg').clientWidth;
    H = $('bg').clientHeight;
    wide = !upright.matches;
    small = !wide && H < 640;
    const d = Math.min(devicePixelRatio || 1, 2);
    if (bg) {
      bg.cv.width = Math.ceil(W * 0.5);
      bg.cv.height = Math.ceil(H * 0.5);
    }
    if (art) {
      art.cv.width = Math.ceil(W * d * q);
      art.cv.height = Math.ceil(H * d * q);
    }
    onScroll();
  }
  // target: the opening dive. along: the walk through all 480 forms.
  const span = () => Math.max(1, $('tour').offsetHeight - $('room').offsetHeight);
  function onScroll() {
    if (turn >= 0) return;
    const top = $('tour').offsetTop;
    target = clamp(scrollY / Math.max(1, top));
    along = clamp((scrollY - top) / span());
    const n = 1 + Math.round(along * 479);
    if (n !== no) show(n);
    past = Math.max(0, scrollY - top - span());
    const c = document.body.classList;
    c.toggle('end', past > 60);
    c.toggle('solid', past > H * 0.9);
  }

  // critically damped spring: no overshoot, no sudden change of speed
  function spring(s, to, dt, o) {
    if (still) {
      s[0] = to;
      s[1] = 0;
      return to;
    }
    const d = s[0] - to,
      c = (s[1] + o * d) * dt,
      e = Math.exp(-o * dt);
    s[0] = to + (d + c) * e;
    s[1] = (s[1] - o * c) * e;
    return s[0];
  }
  // mouse wheel inertia; touch and keyboard keep the browser's own scrolling

  // live activity: the latest Robinhood Chain block sets the strength of the ripple
  let seen = 0,
    usual = 0;
  const recent = [],
    fmt = (n) => n.toLocaleString('en-US'),
    SCAN = 'https://robinhoodchain.blockscout.com/block/';
  const ask = (id, n) => ({
    jsonrpc: '2.0',
    id,
    method: 'eth_getBlockByNumber',
    params: [n, false],
  });
  let node = 0;
  async function rpc(body) {
    try {
      return await send(body);
    } catch {
      node = (node + 1) % RPC.length;
      return send(body);
    }
  }
  async function send(body) {
    const a = await fetch(RPC[node], {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined,
    });
    if (!a.ok) throw Error(a.status);
    return a.json();
  }
  const tidy = (b) => ({
    n: parseInt(b.number, 16),
    gas: parseInt(b.gasUsed, 16),
    tx: b.transactions.length,
  });
  function chart() {
    const top = Math.max(...recent.map((b) => b.gas), 1),
      box = $('bars');
    while (box.children.length < recent.length) {
      const a = document.createElement('a');
      a.target = '_blank';
      a.rel = 'noopener';
      a.append(document.createElement('i'));
      box.append(a);
    }
    recent.forEach((b, i) => {
      const a = box.children[i],
        t = `Block ${fmt(b.n)}: ${fmt(b.gas)} gas, ${b.tx} transactions`;
      a.href = SCAN + b.n;
      a.title = t;
      a.setAttribute('aria-label', t);
      a.firstChild.style.height = (b.gas / top) * 100 + '%';
    });
    const b = recent[recent.length - 1],
      d = Math.round((b.gas / Math.max(1, usual) - 1) * 100);
    $('s1').textContent = fmt(b.n);
    $('s2').textContent = fmt(b.tx);
    $('s3').textContent = fmt(b.gas);
    $('s4').textContent =
      d === 0 ? 'About the same' : `${Math.abs(d)}% ${d > 0 ? 'more' : 'less'} gas`;
    $('stats').hidden = false;
    $('off').hidden = true;
  }
  async function pulse() {
    if (!document.hidden)
      try {
        const b = tidy((await rpc(ask(1, 'latest'))).result);
        if (!recent.length)
          try {
            // fill the chart once, with blocks about four seconds apart (40 blocks)
            const old = await rpc(
              Array.from({ length: 23 }, (_, i) =>
                ask(i, '0x' + (b.n - 40 * (23 - i)).toString(16)),
              ),
            );
            recent.push(
              ...old
                .filter((x) => x.result)
                .map((x) => tidy(x.result))
                .sort((x, y) => x.n - y.n),
            );
            if (recent.length) usual = recent.reduce((x, y) => x + y.gas, 0) / recent.length;
          } catch {}
        if (b.n > seen) {
          usual = usual || b.gas;
          const force = clamp((0.3 * b.gas) / Math.max(1, usual), 0.08, 0.8);
          seen = b.n;
          if (!still) hit = Math.max(hit, force);
          recent.push(b);
          if (recent.length > 24) recent.shift();
          chart();
          usual = mix(usual, b.gas, 0.15);
          $('block').textContent = fmt(b.n);
          const l = $('live');
          l.href = SCAN + b.n;
          l.hidden = false;
          l.classList.remove('tick');
          void l.offsetWidth;
          l.classList.add('tick');
        }
      } catch {
        $('live').hidden = true;
        if (!recent.length)
          $('off').textContent = "The Robinhood Chain node isn't answering right now. The page keeps trying.";
      }
    setTimeout(pulse, 4000);
  }
  // one still of each family, drawn by the same shader as the large sculpture
  function stills() {
    KINDS.forEach(([name, text], k) => {
      const b = document.createElement('button'),
        c = document.createElement('canvas'),
        h = document.createElement('b'),
        d = document.createElement('span');
      c.width = 600;
      c.height = 480;
      h.textContent = name;
      d.textContent = `${k * 80 + 1} to ${k * 80 + 80}. ${text}`;
      b.append(c, h, d);
      b.onclick = () => go(k * 80 + 41);
      $('fam').append(b);
      if (!art) return;
      const { g, u, cv } = art;
      cv.width = 600;
      cv.height = 480;
      const f = k * 80 + 40,
        a = 0.5 + k * 0.6,
        q = 0.42,
        ca = Math.cos(a),
        sa = Math.sin(a),
        cb = Math.cos(q),
        sb = Math.sin(q),
        B = [],
        D = [];
      for (let i = 0; i < 5; i++) {
        const e = i * 1.257;
        B.push(Math.sin(e * 2 + 1) * 0.6, Math.cos(e * 3) * 0.6, Math.sin(e * 5) * 0.6, 0.42);
      }
      for (let i = 0; i < 4; i++) D.push(9, 9, 9, 0.01);
      g.viewport(0, 0, 600, 480);
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT);
      g.uniform2f(u.R, 600, 480);
      g.uniform2f(u.C, 300, 240);
      g.uniform1f(u.S, 152);
      g.uniform1f(u.T, 1.4);
      g.uniform1f(u.P, 0.25);
      g.uniform1f(u.F, 0);
      g.uniform1f(u.G, 1);
      g.uniform2f(u.N, 1, 1);
      g.uniformMatrix3fv(u.Q, false, [ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca]);
      g.uniform4f(u.A, 0.5 + 0.5 * Math.sin(f * 0.085), 0.5 + 0.5 * Math.sin(f * 0.057 + 1), 0, 0);
      g.uniform4fv(u.B, B);
      g.uniform4fv(u.D, D);
      g.uniform1fv(
        u.W,
        KINDS.map((_, i) => (i === k ? 1 : 0)),
      );
      g.drawArrays(g.TRIANGLES, 0, 3);
      c.getContext('2d').drawImage(cv, 0, 0);
    });
  }
  // opening: a drop falls on white, its ink fills the page and the drop itself opens into the sculpture
  let intro = still ? 9 : 0,
    hurry = 1,
    landed = false;
  for (const ev of ['wheel', 'pointerdown', 'keydown', 'touchstart'])
    addEventListener(ev, () => (hurry = 2.5), { passive: true, once: true });
  function introStep(dt) {
    if (intro >= 9) return;
    const was = intro;
    intro += dt * hurry;
    if (was < 0.95 && intro >= 0.95) splash();
    if (!landed && intro >= 1.65) {
      landed = true;
      document.documentElement.classList.remove('intro');
    }
    if (intro >= 3.4) intro = 9;
  }
  // past the last section the page turns over: violet ink floods up and the start comes back
  // its sound: a water drop, then ink spreading. Browsers may hold it back until the visitor has touched the page
  let ctx = null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!still && AC)
    try {
      ctx = new AC();
      ctx.resume().catch(() => {});
      for (const ev of ['pointerdown', 'keydown', 'touchend'])
        addEventListener(
          ev,
          () => {
            if (ctx && intro < 0.95) ctx.resume().catch(() => {});
          },
          { passive: true },
        );
    } catch {
      ctx = null;
    }
  function splash() {
    if (!ctx) return;
    const c = ctx;
    ctx = null;
    if (c.state !== 'running' || document.hidden) {
      c.close();
      return;
    }
    const a = c.currentTime + 0.01,
      out = c.createGain(),
      n = c.sampleRate,
      wet = c.createConvolver(),
      ir = c.createBuffer(2, n * 2, n);
    out.gain.value = 0.5;
    out.connect(c.destination);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k);
      for (let i = 0; i < d.length; i++)
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    }
    wet.buffer = ir;
    const wg = c.createGain();
    wg.gain.value = 0.3;
    wet.connect(wg).connect(out);
    const env = (v, at, up, down) => {
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(v, at + up);
      g.gain.exponentialRampToValueAtTime(0.0001, at + up + down);
      g.connect(out);
      g.connect(wet);
      return g;
    };
    const tone = (f0, f1, slide, v, at, up, down) => {
      const o = c.createOscillator();
      o.frequency.setValueAtTime(f0, at);
      o.frequency.exponentialRampToValueAtTime(f1, at + slide);
      o.connect(env(v, at, up, down));
      o.start(at);
      o.stop(at + up + down + 0.05);
    };
    tone(380, 1250, 0.09, 0.55, a, 0.004, 0.16);
    tone(620, 1700, 0.06, 0.2, a + 0.13, 0.004, 0.1);
    tone(150, 58, 0.25, 0.6, a, 0.006, 0.4);
    const b = c.createBufferSource(),
      q = c.createBiquadFilter(),
      buf = c.createBuffer(1, n * 2, n),
      d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    b.buffer = buf;
    b.loop = true;
    q.type = 'lowpass';
    q.frequency.setValueAtTime(180, a);
    q.frequency.exponentialRampToValueAtTime(900, a + 0.9);
    q.frequency.exponentialRampToValueAtTime(140, a + 2.4);
    b.connect(q).connect(env(1, a + 0.05, 0.85, 1.6));
    b.start(a);
    b.stop(a + 2.7);
    [220, 277.2, 329.6, 440].forEach((f, i) =>
      tone(f, f * 1.001, 1, 0.12, a + 0.35 + i * 0.16, 0.35, 1.8),
    );
    setTimeout(() => c.close(), 5500);
  }
  let turn = -1,
    wash = 0,
    from = 0,
    over = 0,
    downAt = 0;
  const bottom = () => document.documentElement.scrollHeight - innerHeight;
  function again() {
    if (turn >= 0) return;
    gliding = false;
    over = 0;
    if (still) {
      scrollTo(0, 0);
      return;
    }
    turn = 0;
    from = Math.min(past, H * 0.98);
    document.body.classList.add('turning');
  }
  function turnStep(dt) {
    if (turn < 0) return;
    turn += dt / 1.8;
    target = along = 0;
    wash = ease(turn, 0, 0.95);
    past = from * (1 - ease(turn, 0.12, 1));
    if (turn >= 1) {
      turn = -1;
      wash = 0;
      past = 0;
      p = 0;
      P[0] = P[1] = 0;
      scrollTo({ top: 0, behavior: 'instant' });
      document.body.classList.remove('turning', 'end', 'solid');
      $('top').classList.remove('fresh');
      void $('top').offsetWidth;
      $('top').classList.add('fresh');
    }
  }
  // ask for a deliberate extra scroll at the bottom, not leftover momentum
  function push(d) {
    const now = performance.now();
    if (scrollY < bottom() - 3) {
      downAt = 0;
      over = 0;
      return;
    }
    if (!downAt) downAt = now;
    if (d <= 0) {
      over = 0;
      return;
    }
    if (now - downAt > 450) over += d;
    if (over > 180) again();
  }
  const hero = $('top');
  let shown = 1,
    violet = false,
    shot = null,
    box = [0, 0, 1];
  let gliding = false,
    at = 0,
    goal = 0;
  function glideStep(dt) {
    if (!gliding) return;
    at += (goal - at) * (1 - Math.exp(-dt * 7.5));
    if (Math.abs(goal - at) < 0.4) {
      at = goal;
      gliding = false;
    }
    scrollTo({ top: at, behavior: 'instant' });
  }
  if (!still)
    addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        e.preventDefault();
        if (turn >= 0) return;
        push(e.deltaY);
        if (turn >= 0) return;
        if (!gliding) {
          at = goal = scrollY;
          gliding = true;
        }
        goal = clamp(
          goal + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? H : 1),
          0,
          document.documentElement.scrollHeight - H,
        );
      },
      { passive: false },
    );
  for (const ev of ['pointerdown', 'keydown', 'touchstart'])
    addEventListener(ev, () => (gliding = false), { passive: true, capture: true });

  function draw(now) {
    requestAnimationFrame(draw);
    const raw = (now - last) / 1000,
      dt = Math.min(raw, 0.05);
    last = now;
    introStep(Math.min(raw, intro ? 0.12 : 0.05));
    // adapt resolution so motion stays smooth
    if (raw < 0.25) {
      if (raw > 0.026) {
        slow++;
        fast = 0;
      } else {
        fast++;
        slow = Math.max(0, slow - 1);
      }
      const low = Math.min(0.8, 0.85 / Math.min(devicePixelRatio || 1, 2));
      if (slow > 14 && q > low) {
        q = Math.max(low, q * 0.82);
        slow = 0;
        fit();
      } else if (fast > 400 && q < 0.8) {
        q = Math.min(0.8, q * 1.12);
        fast = 0;
        fit();
      }
    }
    if (!still) t += dt;
    const k = (r) => (still ? 1 : 1 - Math.exp(-dt * r));
    glideStep(dt);
    turnStep(dt);
    p = spring(P, target, dt, 8);
    roll = spring(Q, along, dt, 6.5);
    flash += (Math.min(1, hit + Math.min(0.6, Math.abs(Q[1]) * 1.6)) - flash) * k(6);
    sx += (mx - sx) * k(4);
    sy += (my - sy) * k(4);
    hit *= still ? 0 : Math.exp(-dt * 1.8);
    // the form is a continuous function of the smoothed scroll, so neighbours melt into each other
    const f = roll * 479,
      melt = (x) => ease(x, -0.2, 0.2);
    for (let i = 0; i < 6; i++)
      w[i] = (i ? melt(f / 80 - i) : 1) - (i < 5 ? melt(f / 80 - i - 1) : 0);
    par[0] = 0.5 + 0.5 * Math.sin(f * 0.085);
    par[1] = 0.5 + 0.5 * Math.sin(f * 0.057 + 1);
    if (!held && !still) yaw += dt * 0.22;
    yaw += vy * dt;
    pitch = clamp(pitch + vp * dt, -1.2, 1.2);
    vy *= Math.exp(-dt * 2.6);
    vp *= Math.exp(-dt * 2.6);
    const night = ease(p, 0.42, 0.72),
      seen1 = turn >= 0 ? 0 : 1 - ease(scrollY / H, 0.04, 0.34);
    if (seen1 !== shown) {
      shown = seen1;
      hero.style.opacity = shown;
      hero.style.visibility = shown ? '' : 'hidden';
    }
    // white logo while the ink behind the header is violet
    const over = turn >= 0 ? wash > 0.72 : ease(p, 0.05, 0.9) < 0.72;
    if (over !== violet) document.body.classList.toggle('violet', (violet = over));
    // fall, wobble on landing, then unfold
    const I = intro,
      fall = clamp((I - 0.2) / 0.75),
      hitT = Math.max(0, I - 0.95),
      stretch =
        I > 8
          ? 1
          : I < 0.95
            ? 1 + 0.5 * fall * fall
            : 1 + 0.5 * Math.exp(-hitT * 4.5) * Math.cos(hitT * 13);
    const open = clamp((I - 1.12) / 1.35),
      morph = open * open * open * (open * (open * 6 - 15) + 10),
      un = clamp((I - 1.12) / 1.9),
      grow = ease(I, 2, 3.2),
      spin = -2.8 * Math.pow(1 - un, 3),
      pop = 1 + 1.9 * Math.pow(open - 1, 3) + 0.9 * Math.pow(open - 1, 2);
    const dive = Math.sin(ease(p, 0.05, 0.95) * Math.PI);
    const size =
      mix(
        wide
          ? Math.min(H * (H < 520 ? 0.17 : 0.27), W * 0.19)
          : Math.min(W * 0.31, H * (small ? 0.13 : 0.155)),
        wide ? Math.min(H * 0.245, W * 0.2) : Math.min(W * 0.33, H * 0.17),
        p,
      ) *
      (1 + dive * 0.55) *
      mix(0.62, 1, pop);
    const cx = W * mix(wide ? 0.64 : 0.5, 0.5, ease(p, 0.1, 0.8)) + sx * 18,
      cy =
        H *
          mix(
            wide ? (H < 520 ? 0.33 : 0.37) : small ? 0.245 : H < 740 ? 0.27 : 0.31,
            wide ? 0.4 : 0.3,
            p,
          ) +
        sy * 12 +
        Math.sin(t * 0.8) * 7 -
        past;
    if (bg) {
      const { g, u, cv } = bg;
      g.uniform1f(u.I, intro);
      g.uniform2f(u.O, (cx - W / 2) / Math.min(W, H), (H / 2 - cy) / Math.min(W, H));
      g.viewport(0, 0, cv.width, cv.height);
      g.uniform2f(u.R, cv.width, cv.height);
      g.uniform1f(u.T, t);
      g.uniform1f(u.P, turn >= 0 ? 1 : ease(p, 0.05, 0.9));
      g.uniform1f(u.L, wash);
      g.uniform1f(u.F, flash);
      g.uniform2f(u.M, sx, -sy);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }
    if (!art) return;
    const { g, u, cv } = art,
      s = cv.width / W;
    if (past > H) {
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT);
      return;
    }
    const a = yaw + spin + sx * 0.5 + p * 4 + roll * TAU * 3,
      b = pitch + sy * 0.35 + dive * 0.6 + Math.sin(roll * TAU * 3) * 0.45,
      ca = Math.cos(a),
      sa = Math.sin(a),
      cb = Math.cos(b),
      sb = Math.sin(b);
    for (let i = 0; i < 5; i++) {
      const f = i * 1.257,
        r = 0.38 + 0.3 * par[0];
      balls.set(
        [
          Math.sin(t * 0.7 + f * 2) * r,
          Math.cos(t * 0.55 + f * 3) * r * 1.15,
          Math.sin(t * 0.62 + f * 5) * r,
          0.36 + 0.1 * Math.sin(f * 7) + 0.12 * par[1],
        ],
        i * 4,
      );
    }
    for (let i = 0; i < 4; i++) {
      const f = (i * TAU) / 4,
        r = 1.38 + 0.12 * Math.sin(t * 0.9 + i * 2) - (i % 2) * 0.28 * (1 - flash) + flash * 0.2;
      drops.set(
        [
          Math.cos(t * (0.45 + i * 0.07) + f) * r,
          Math.sin(t * 0.6 + i * 1.9) * 0.62,
          Math.sin(t * (0.45 + i * 0.07) + f) * r * 0.85,
          (0.055 + ((0.03 * i) % 0.075) + flash * 0.07) * grow - (1 - grow) * 0.06,
        ],
        i * 4,
      );
    }
    box = [cx, cy, size];
    g.viewport(0, 0, cv.width, cv.height);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.uniform2f(u.R, cv.width, cv.height);
    g.uniform2f(
      u.C,
      cx * s,
      (H -
        cy +
        (1 - fall * fall) * (cy + size) -
        Math.exp(-hitT * 4) * Math.sin(hitT * 9) * size * 0.16) *
        s,
    );
    g.uniform1f(u.S, size * s);
    g.uniform1f(u.T, t);
    g.uniform1f(u.P, night);
    g.uniform1f(u.F, flash + dive * 0.5);
    g.uniform1f(u.G, 1);
    g.uniform2f(u.N, morph, stretch);
    g.uniformMatrix3fv(u.Q, false, [ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca]);
    g.uniform4f(u.A, par[0], par[1], 0, 0);
    g.uniform4fv(u.B, balls);
    g.uniform4fv(u.D, drops);
    g.uniform1fv(u.W, w);
    g.drawArrays(g.TRIANGLES, 0, 3);
    if (shot) {
      // same moment, drawn again as a square
      const d = 1400;
      cv.width = cv.height = d;
      g.viewport(0, 0, d, d);
      g.uniform2f(u.R, d, d);
      g.uniform2f(u.C, d / 2, d / 2);
      g.uniform1f(u.S, d / 3.5);
      g.drawArrays(g.TRIANGLES, 0, 3);
      if (bg) {
        const { g, u, cv } = bg;
        cv.width = cv.height = d;
        g.viewport(0, 0, d, d);
        g.uniform2f(u.R, d, d);
        g.uniform2f(u.O, 0, 0);
        g.drawArrays(g.TRIANGLES, 0, 3);
      }
      shot(d);
      shot = null;
      fit();
    }
  }

  const tabs = KINDS.map(([n], i) => {
    const b = document.createElement('button');
    b.textContent = n;
    b.onclick = () => go(i * 80 + 41);
    $('kinds').append(b);
    return b;
  });
  function go(n) {
    if (turn >= 0) return;
    gliding = false;
    show(n);
    scrollTo({
      top: Math.round($('tour').offsetTop + ((n - 1) / 479) * span()),
      behavior: 'instant',
    });
  }
  function show(n) {
    no = n;
    const k = Math.floor((n - 1) / 80);
    if (k !== kind && !still) {
      const h = $('name');
      h.classList.remove('swap');
      void h.offsetWidth;
      h.classList.add('swap');
    }
    kind = k;

    $('name').textContent = `${KINDS[k][0]} ${String(n).padStart(3, '0')}`;
    $('note').textContent = KINDS[k][1];
    const r = $('no');
    r.value = n;
    r.style.setProperty('--v', ((n - 1) / 479) * 100 + '%');
    r.setAttribute('aria-valuetext', $('name').textContent);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  }
  $('no').oninput = (e) => go(+e.target.value);
  $('any').onclick = () => {
    let n;
    do n = 1 + Math.floor(Math.random() * 480);
    while (Math.floor((n - 1) / 80) === kind);
    go(n);
  };
  // in-page navigation without changing the address
  function travel(y) {
    if (turn >= 0) return;
    if (still) {
      scrollTo({ top: y, behavior: 'instant' });
      return;
    }
    at = scrollY;
    goal = y;
    gliding = true;
  }
  $('home').onclick = () => travel(0);
  $('enter').onclick = () => travel($('tour').offsetTop);
  document
    .querySelectorAll('[data-to]')
    .forEach((b) => (b.onclick = () => travel($(b.dataset.to).offsetTop)));
  const say = (b, t) => {
    const o = b.dataset.say || (b.dataset.say = b.textContent);
    b.style.minWidth = b.offsetWidth + 'px';
    b.textContent = t;
    clearTimeout(b.wait);
    b.wait = setTimeout(() => (b.textContent = o), 1800);
  };
  $('copy').onclick = async () => {
    const u = location.href.split(/[?#]/)[0] + '?form=' + no;
    try {
      await navigator.clipboard.writeText(u);
      say($('copy'), 'Copied');
    } catch {
      prompt('Copy this link', u);
    }
  };
  if (!art) $('save').hidden = true;
  $('save').onclick = () => {
    shot = (d) => {
      const o = document.createElement('canvas'),
        x = o.getContext('2d');
      o.width = o.height = d;
      x.fillStyle = '#150f26';
      x.fillRect(0, 0, d, d);
      for (const e of [bg, art]) if (e) x.drawImage(e.cv, 0, 0, d, d);
      const file = `onpulse-${String(no).padStart(3, '0')}.png`;
      o.toBlob((b) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = file;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        say($('save'), 'Saved');
      });
    };
  };
  // menu for phones and tablets
  const menu = (o) => {
    $('sheet').hidden = !o;
    $('menu').setAttribute('aria-expanded', o);
  };
  $('menu').onclick = () => menu($('sheet').hidden);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#menu')) menu(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('sheet').hidden) {
      menu(false);
      $('menu').focus();
    }
  });
  addEventListener(
    'scroll',
    () => {
      if (!$('sheet').hidden) menu(false);
    },
    { passive: true },
  );
  // phones may drop the graphics context while the tab is away
  for (const e of [bg, art])
    if (e) {
      e.cv.addEventListener('webglcontextlost', (x) => x.preventDefault());
      e.cv.addEventListener('webglcontextrestored', () => location.reload());
    }
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  let ty = 0;
  addEventListener(
    'touchstart',
    (e) => {
      ty = e.touches[0].clientY;
      downAt = scrollY >= bottom() - 3 ? 1 : 0;
    },
    { passive: true },
  );
  addEventListener(
    'touchmove',
    (e) => {
      if (downAt === 1 && ty - e.touches[0].clientY > 70) again();
    },
    { passive: true },
  );
  addEventListener('keydown', (e) => {
    if (
      ['ArrowDown', 'PageDown', ' ', 'End'].includes(e.key) &&
      !e.repeat &&
      e.target === document.body &&
      scrollY >= bottom() - 3
    )
      again();
  });
  $('again').onclick = again;
  const room = $('room');
  room.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,input,label')) return;
    held = { x: e.clientX, y: e.clientY, far: 0 };
    room.classList.add('drag');
  });
  addEventListener('pointermove', (e) => {
    mx = e.clientX / W - 0.5;
    my = e.clientY / H - 0.5;
    if (!held) return;
    const dx = e.clientX - held.x,
      dy = e.clientY - held.y;
    held.far += Math.abs(dx) + Math.abs(dy);
    yaw += dx * 0.006;
    pitch = clamp(pitch + dy * 0.006, -1.2, 1.2);
    vy = mix(vy, dx * 0.2, 0.35);
    vp = mix(vp, dy * 0.2, 0.35);
    held.x = e.clientX;
    held.y = e.clientY;
  });
  const drop = (e) => {
    held = null;
    room.classList.remove('drag');
    if (e.pointerType !== 'mouse') mx = my = 0;
  };
  addEventListener('pointerup', (e) => {
    if (held && held.far < 6 && !still) hit = 1;
    drop(e);
  });
  addEventListener('pointercancel', drop);
  addEventListener('keydown', (e) => {
    if (target < 0.9 || past > 60 || e.target.id === 'no' || e.altKey || e.ctrlKey || e.metaKey)
      return;
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) go(((no - 1 + d + 480) % 480) + 1);
  });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => {
    // keep the same number when the window changes size
    const n = no,
      inside = target >= 1 && past <= 0,
      w0 = W,
      h0 = H;
    if (inside) {
      W = $('bg').clientWidth;
      H = $('bg').clientHeight;
      if (W !== w0 || H !== h0) go(n);
    }
    fit();
  });
  // a refresh always starts at the top; a shared ?form= link still opens its sculpture the first time
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (performance.getEntriesByType('navigation')[0]?.type === 'reload' && location.search)
    history.replaceState(null, '', location.pathname);
  scrollTo({ top: 0, behavior: 'instant' });
  addEventListener('pageshow', (e) => {
    if (e.persisted) scrollTo({ top: 0, behavior: 'instant' });
  });
  clearTimeout(window.introWait); // the opening waits if the tab is still in the background
  show(1);
  stills();
  fit();
  const first = +new URLSearchParams(location.search).get('form');
  if (Number.isInteger(first) && first > 0 && first < 481) {
    go(first);
  }
  {
    const h = document.querySelector('#top h1'),
      line = h.textContent;
    let i = 0;
    h.setAttribute('aria-label', line);
    h.textContent = '';
    line.split(' ').forEach((word, j) => {
      if (j) h.append(' ');
      const s = document.createElement('span');
      s.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const c = document.createElement('i');
        c.textContent = ch;
        c.style.setProperty('--i', i++);
        s.append(c);
      }
      h.append(s);
    });
  }
  P[0] = target;
  Q[0] = along;
  requestAnimationFrame(draw);
  pulse();
}
