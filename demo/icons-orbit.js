(() => {
  // Shared control finish aligned with <motion-orbit-cards>.
  function moseSurface(root) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      :host,*,*::before,*::after{letter-spacing:0!important}
      :where(.panel,.card,article.ticket,.player,.sheet,.ticket,.paper-card,.album,.widget):not(button):not(svg) {
        border-radius:clamp(14px,5cqw,26px);
        outline:1px solid #7073851c;outline-offset:-1px;
        box-shadow:0 12px 26px -16px #19223940,0 2px 5px #1f263609,inset 0 1px 1px #ffffff33
      }
      button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
      button:focus-visible{outline:2px solid #639bfa;outline-offset:3px}
      @media(prefers-reduced-motion:no-preference){
        button:enabled:active{scale:.955}
      }
    `);
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    return root;
  }

  const tag = 'model-icons-orbit';
  if (customElements.get(tag)) return;

  const tau = 2 * Math.PI;

  // 14 flagship @cch-hq/model-icons brands across all 4 variants (color, mono, square-bg, circle-bg)
  // and all 4 Orbit Cards archetypes (.c0 light hero, .c1 yellow header, .c2 dark adaptive, .c3 status pills).
  const CARDS = [
    { slug: 'openai', name: 'OpenAI', variant: 'mono', archetype: 0, meta: 'mono', badge: '♥' },
    { slug: 'claude', name: 'Claude', variant: 'square-bg', archetype: 1, meta: 'square-bg', rows: ['4 SVG variants', 'Zero ID clash'] },
    { slug: 'qwen', name: 'Qwen', variant: 'square-bg', archetype: 2, meta: 'square-bg', tag: 'WCAG AA' },
    { slug: 'deepseek', name: 'DeepSeek', variant: 'color', archetype: 3, pills: ['color', '✓ 4.3:1'] },
    { slug: 'gemini', name: 'Gemini', variant: 'circle-bg', archetype: 0, meta: 'circle-bg', badge: '♥' },
    { slug: 'mistral', name: 'Mistral', variant: 'color', archetype: 1, meta: 'color', rows: ['Auto dark-mode', 'Tree-shakeable'] },
    { slug: 'grok', name: 'Grok', variant: 'circle-bg', archetype: 2, meta: 'circle-bg', tag: 'AUTO BG' },
    { slug: 'meta', name: 'Meta', variant: 'color', archetype: 3, pills: ['color', '✓ 5.4:1'] },
    { slug: 'kimi', name: 'Kimi', variant: 'square-bg', archetype: 0, meta: 'square-bg', badge: '♥' },
    { slug: 'zhipu', name: 'Zhipu', variant: 'circle-bg', archetype: 1, meta: 'circle-bg', rows: ['Registry-backed', '282+ icons'] },
    { slug: 'anthropic', name: 'Anthropic', variant: 'square-bg', archetype: 2, meta: 'square-bg', tag: 'AUTO BG' },
    { slug: 'doubao', name: 'Doubao', variant: 'color', archetype: 3, pills: ['color', '✓ 7.0:1'] },
    { slug: 'minimax', name: 'MiniMax', variant: 'color', archetype: 0, meta: 'color', badge: '♥' },
    { slug: 'cursor', name: 'Cursor', variant: 'color', archetype: 1, meta: 'color', rows: ['React + Core', 'MIT License'] },
  ];

  const REVEAL_SHOWCASE = [
    { slug: 'claude', variant: 'color', label: 'color' },
    { slug: 'openai', variant: 'mono', label: 'mono' },
    { slug: 'qwen', variant: 'square-bg', label: 'square-bg' },
    { slug: 'gemini', variant: 'circle-bg', label: 'circle-bg' },
  ];

  class ModelIconsOrbit extends HTMLElement {
    static get observedAttributes() {
      return ['heading', 'accent', 'speed', 'svg-base', 'static-entrance'];
    }

    constructor() {
      super();
      const root = moseSurface(this.attachShadow({ mode: 'open' }));

      const keyboard = () => this.removeAttribute('data-mk-pointer');
      this.addEventListener('pointerdown', () => this.setAttribute('data-mk-pointer', ''), true);
      this.addEventListener(
        'keydown',
        (event) => {
          if (/^(Tab|Arrow|Home|End|Page)/.test(event.key)) keyboard();
        },
        true
      );
      this.addEventListener('blur', keyboard);

      root.innerHTML = `<style>
        :host{
          --tone-1:#2b6fdd;
          --tone-2:#4572ed;
          --tone-3:#6075fd;
          --tone-4:#3869b8;
          --tone-5:#eaff6d;
          --tone-6:#181823;
          --tone-7:#ff3463;
          display:block;
          width:min(576px,100%);
          container-type:inline-size;
          font-family:"Inter Tight",-apple-system,BlinkMacSystemFont,"Segoe UI","Liberation Sans",sans-serif;
          font-optical-sizing:auto;
          font-kerning:normal;
          font-variant-numeric:tabular-nums;
          -webkit-font-smoothing:antialiased;
          -webkit-tap-highlight-color:transparent;
          text-rendering:optimizeLegibility;
        }
        :host([data-mk-pointer]) :is(:focus,:focus-within){outline:none!important}
        *{box-sizing:border-box}
        button{
          width:100%;
          aspect-ratio:4/3;
          display:grid;
          place-items:center;
          position:relative;
          overflow:hidden;
          isolation:isolate;
          border:0;
          padding:0;
          border-radius:5.4cqw;
          background:radial-gradient(circle closest-side at center,var(--tone-1),var(--tone-2) 50%,var(--tone-3));
          color:white;
          cursor:grab;
          touch-action:none;
          font:inherit;
          user-select:none;
          box-shadow:inset 0 1px #fff4,0 12px 32px #181d781c;
        }
        button:active{cursor:grabbing}
        button:focus-visible{outline:2px solid var(--tone-4);outline-offset:4px}

        h2{
          position:absolute;
          inset:auto 14%;
          font-size:10.1cqw;
          line-height:.96;
          font-weight:400;
          letter-spacing:0;
          margin:0;
          text-align:center;
          transition:.46s cubic-bezier(.12,.87,.16,1.18);
          overflow-wrap:anywhere;
          pointer-events:auto;
          cursor:pointer;
          text-shadow:0 0.5cqw 2cqw #12236436;
        }
        h2 span{display:block;color:var(--tone-5)}

        .orbit{
          position:absolute;
          inset:0;
          pointer-events:none;
          transition:transform .53s cubic-bezier(.24,.87,.26,1);
        }
        .planet{
          position:absolute;
          width:15.4%;
          aspect-ratio:1/1.05;
          left:50%;
          top:50%;
          will-change:transform;
          cursor:grab;
        }
        .planet:active{cursor:grabbing}

        article{
          height:100%;
          border-radius:1.95cqw;
          background:#ffffff;
          color:var(--tone-6);
          text-align:left;
          font-weight:590;
          letter-spacing:0;
          overflow:hidden;
          padding:1.05cqw;
          box-shadow:0 1.1cqw 1.8cqw #1422494a,inset 0 0 0 1px #ffffff80;
          animation:entrance .58s cubic-bezier(.24,.91,.22,1.22) both;
        }
        :host([static-entrance]) article{animation:none!important}

        /* Archetype c0: Bright Hero Tile + Name + Heart (top-anchored so unclipped around full 360 deg) */
        .c0{
          display:flex;
          flex-direction:column;
          padding:.55cqw;
          gap:.45cqw;
        }
        .c0 .foot{
          display:flex;
          align-items:center;
          justify-content:space-between;
          padding:.25cqw .45cqw .05cqw;
          font-size:1.56cqw;
          line-height:1.1;
          font-weight:600;
        }
        .c0 .foot b{color:var(--tone-7);font-weight:600}
        .c0 .stage{
          flex:1;
          border-radius:1.4cqw;
          background:linear-gradient(160deg,#f5f7fd 0%,#eaeffc 100%);
          display:grid;
          place-items:center;
          padding:.9cqw;
          min-height:0;
        }
        .c0 .stage img{
          width:6.6cqw;
          height:6.6cqw;
          object-fit:contain;
          display:block;
          filter:drop-shadow(0 .3cqw .6cqw #1422491f);
        }

        /* Archetype c1: Warm Yellow Header + Icon & Spec Rows */
        .c1{
          display:flex;
          flex-direction:column;
          padding:1.0cqw;
        }
        .c1 header{
          background:#ffd438;
          color:#181823;
          font-size:1.58cqw;
          font-weight:600;
          padding:.72cqw .95cqw;
          margin:-1.0cqw -1.0cqw .75cqw;
          display:flex;
          align-items:center;
          justify-content:space-between;
        }
        .c1 header em{font-style:normal;opacity:.75;font-size:1.15cqw}
        .c1 .mid{
          display:flex;
          align-items:center;
          gap:.85cqw;
          margin-bottom:.6cqw;
        }
        .c1 .mid .tile{
          width:5.1cqw;
          height:5.1cqw;
          border-radius:1.05cqw;
          background:#f4f6fc;
          display:grid;
          place-items:center;
          flex:none;
          box-shadow:inset 0 0 0 1px #18182310;
        }
        .c1 .mid img{
          width:3.8cqw;
          height:3.8cqw;
          object-fit:contain;
          display:block;
        }
        .c1 .mid .var{
          font-size:1.15cqw;
          color:#4c5269;
          font-weight:500;
          line-height:1.2;
        }
        .c1 small{
          display:flex;
          align-items:center;
          font-size:1.06cqw;
          line-height:1.55;
          color:#2b3042;
          font-weight:500;
          white-space:nowrap;
        }
        .c1 small::before{
          content:'✓';
          display:inline-grid;
          place-items:center;
          width:1.55cqw;
          height:1.55cqw;
          line-height:1;
          margin-right:.45cqw;
          border-radius:.4cqw;
          background:#2e48ff;
          color:#fff;
          font-size:.92cqw;
          flex:none;
        }

        /* Archetype c2: Dark Surface WCAG Adaptive Card */
        .c2{
          color:#ffffff;
          background:#252423;
          box-shadow:0 1.1cqw 1.8cqw #10162f60,inset 0 0 0 1px #ffffff24;
          display:flex;
          flex-direction:column;
          padding:1.05cqw;
        }
        .c2 .top{
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:.55cqw;
        }
        .c2 .top img{
          width:5.4cqw;
          height:5.4cqw;
          object-fit:contain;
          display:block;
          border-radius:1.1cqw;
          filter:drop-shadow(0 .3cqw .7cqw #0000004d);
        }
        .c2 .badge{
          font-size:.98cqw;
          font-weight:600;
          color:#87bcff;
          background:#87bcff1f;
          border:1px solid #87bcff42;
          border-radius:.7cqw;
          padding:.28cqw .55cqw;
          white-space:nowrap;
        }
        .c2 strong{
          display:block;
          padding:.75cqw 0 .15cqw;
          font-size:1.65cqw;
          font-weight:600;
          color:#ffffff;
        }
        .c2 .sub{
          color:#c4c7d5;
          font-size:1.15cqw;
          font-weight:450;
        }
        .c2 .bars{
          margin-top:auto;
          padding-top:.45cqw;
          display:flex;
          justify-content:space-between;
          align-items:center;
          font-size:1.02cqw;
          color:#9da3b8;
        }
        .c2 .dot{
          display:inline-block;
          width:.75cqw;
          height:.75cqw;
          border-radius:50%;
          background:#4ade80;
          margin-right:.38cqw;
        }

        /* Archetype c3: Icon + Variant / Contrast Status Pills */
        .c3{
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:flex-start;
          gap:.55cqw;
          padding:1.0cqw .95cqw;
        }
        .c3 .head{
          display:flex;
          align-items:center;
          gap:.7cqw;
          width:100%;
          padding:.45cqw .6cqw;
          border-radius:1.1cqw;
          background:#f4f6fc;
        }
        .c3 .head img{
          width:4.3cqw;
          height:4.3cqw;
          object-fit:contain;
          display:block;
          flex:none;
        }
        .c3 .head strong{
          font-size:1.52cqw;
          font-weight:600;
          color:#181823;
          padding:0;
        }
        .c3 .pills{
          display:flex;
          flex-direction:column;
          gap:.45cqw;
          width:100%;
          align-items:center;
        }
        .c3 u{
          display:block;
          width:100%;
          text-align:center;
          padding:.5cqw .75cqw;
          border-radius:.85cqw;
          text-decoration:none;
          font-size:1.15cqw;
          font-weight:600;
        }
        .c3 u:first-child{background:#e2efff;color:#046af4}
        .c3 u:last-child{background:#d5f8e6;color:#159256}

        /* Click circular reveal panel */
        .reveal{
          position:absolute;
          inset:0;
          display:grid;
          place-items:center;
          background:#f7f7f5;
          clip-path:circle(0% at 50% 50%);
          transition:clip-path .57s cubic-bezier(.52,.01,.24,1);
          pointer-events:none;
          color:#181823;
        }
        .reveal::before{
          content:'';
          position:absolute;
          inset:12% auto;
          height:76%;
          aspect-ratio:1;
          border-radius:50%;
          background:repeating-conic-gradient(#bbc7e2 0 .65deg,transparent .65deg 6deg);
          mask:radial-gradient(transparent 66%,black 66.5%);
        }
        .reveal-core{
          position:relative;
          display:flex;
          flex-direction:column;
          align-items:center;
          gap:2.2cqw;
          transform:scale(.22) rotate(36deg);
          transition:transform .61s cubic-bezier(.18,.89,.28,1.25);
        }
        .reveal-grid{
          display:grid;
          grid-template-columns:repeat(2,1fr);
          gap:2.2cqw;
        }
        .reveal-tile{
          width:12cqw;
          padding:1.6cqw 1.2cqw;
          border-radius:2.2cqw;
          background:#ffffff;
          box-shadow:0 1.2cqw 2.4cqw #1d327422,inset 0 0 0 1px #18182314;
          display:flex;
          flex-direction:column;
          align-items:center;
          gap:.8cqw;
        }
        .reveal-tile img{
          width:6.4cqw;
          height:6.4cqw;
          object-fit:contain;
          display:block;
        }
        .reveal-tile span{
          font-size:1.65cqw;
          font-weight:600;
          color:#475068;
        }
        .reveal-caption{
          font-size:2.05cqw;
          font-weight:600;
          color:#2b6fdd;
          background:#e7efff;
          padding:.7cqw 1.9cqw;
          border-radius:999px;
        }

        [aria-pressed=true] .orbit{transform:rotate(-26deg) scale(1.85)}
        [aria-pressed=true] .reveal{clip-path:circle(80% at 50% 50%)}
        [aria-pressed=true] .reveal-core{transform:scale(1) rotate(0deg)}
        [aria-pressed=true] h2{transform:scale(.75)}
        [aria-pressed=true]{cursor:pointer}

        @keyframes entrance{from{opacity:0;transform:scale(.4) translateY(-44%) rotate(19deg)}}
        @media(hover:hover) and (prefers-reduced-motion:no-preference){
          button:not(:disabled):hover{filter:brightness(1.03)}
          button:not(:disabled):active{filter:brightness(.95)}
        }
        @media(prefers-reduced-motion:reduce){
          *,*::before,*::after{
            animation:none!important;
            transition:none!important;
          }
        }
      </style>
      <button type="button" aria-label="Toggle @cch-hq/model-icons variant showcase; drag or use Left and Right Arrow keys to rotate icons" aria-pressed="false">
        <div aria-hidden="true" class="orbit"></div>
        <h2>Model Icons<span>in motion.</span></h2>
        <div class="reveal" aria-hidden="true">
          <div class="reveal-core">
            <div class="reveal-grid"></div>
            <div class="reveal-caption">282+ icons · 4 variants · WCAG AA</div>
          </div>
        </div>
      </button>`;

      this.button = root.querySelector('button');
      this.orbitEl = root.querySelector('.orbit');
      this.revealGrid = root.querySelector('.reveal-grid');
      this.reduced = matchMedia('(prefers-reduced-motion:reduce)');
      this.angle = 0;
      this.speed = 0;
      this.inertia = 0;
      this.visible = true;
      this.revealed = false;
      this.planets = [];
      this._images = [];

      this._buildCards();

      this.observer = new IntersectionObserver((entries) => {
        this.visible = entries[0].isIntersecting;
        this.start();
      });
      this._onVisibilityChange = () => this.start();

      const theta = (e) => {
        const rect = this.button.getBoundingClientRect();
        return Math.atan2(
          (e.clientY - rect.top) / rect.height - 0.5,
          (e.clientX - rect.left) / rect.width - 0.5
        );
      };

      this.button.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        this.moved = false;
        if (this.revealed) return;
        this.drag = { id: e.pointerId, t: e.timeStamp, x: e.clientX, y: e.clientY, angle: theta(e) };
        this.inertia = 0;
        this.button.setPointerCapture(e.pointerId);
      };
      this.button.onpointermove = (e) => {
        const drag = this.drag;
        if (!drag || e.pointerId !== drag.id) return;
        if (!this.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
        this.moved = true;
        const a = theta(e);
        const delta = a - drag.angle;
        const difference = Math.atan2(Math.sin(delta), Math.cos(delta));
        this.angle += difference;
        this.inertia = Math.min(5, Math.max(-5, (difference * 1000) / Math.max(7, e.timeStamp - drag.t)));
        drag.angle = a;
        drag.t = e.timeStamp;
        this.draw();
      };
      this.button.onlostpointercapture = (e) => {
        if (this.drag?.id !== e.pointerId) return;
        if (e.timeStamp - this.drag.t > 115 || this.reduced.matches) this.inertia = 0;
        this.drag = null;
        if (this.moved) this.report();
        this.start();
      };
      this.button.onkeydown = (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || this.revealed) return;
        e.preventDefault();
        this.angle += ((e.key === 'ArrowRight' ? 1 : -1) * tau) / 14;
        this.draw();
        this.report();
      };
      this.button.onclick = (e) => {
        if (this.moved && e.detail) return;
        this.revealed = !this.revealed;
        this.button.setAttribute('aria-pressed', String(this.revealed));
        this.start();
        this.emit('reveal-change', { revealed: this.revealed });
      };
    }

    _svgBase() {
      return (this.getAttribute('svg-base') || '../svg').replace(/\/+$/, '');
    }

    _buildCards() {
      const base = this._svgBase();
      this.orbitEl.textContent = '';
      this.revealGrid.textContent = '';
      this._images = [];

      this.planets = CARDS.map((card, i) => {
        const p = document.createElement('div');
        p.className = 'planet';
        const src = `${base}/${card.variant}/${card.slug}.svg`;
        let inner = '';
        if (card.archetype === 0) {
          inner = `<div class="foot"><span>${card.name}</span><b>${card.badge}</b></div><div class="stage"><img src="${src}" alt=""></div>`;
        } else if (card.archetype === 1) {
          inner = `<header><span>${card.name}</span><em>${card.meta}</em></header><div class="mid"><div class="tile"><img src="${src}" alt=""></div><div class="var">${card.slug}</div></div><small>${card.rows[0]}</small><small>${card.rows[1]}</small>`;
        } else if (card.archetype === 2) {
          inner = `<div class="top"><img src="${src}" alt=""><span class="badge">${card.tag}</span></div><strong>${card.name}</strong><div class="sub">${card.meta}</div><div class="bars"><span><i class="dot"></i>dark</span><span>≥ 3:1</span></div>`;
        } else {
          inner = `<div class="head"><img src="${src}" alt=""><strong>${card.name}</strong></div><div class="pills"><u>${card.pills[0]}</u><u>${card.pills[1]}</u></div>`;
        }
        p.innerHTML = `<article class="c${card.archetype}" style="animation-delay:${i * 24}ms">${inner}</article>`;
        const img = p.querySelector('img');
        if (img) this._images.push(img);
        this.orbitEl.append(p);
        return p;
      });

      for (const item of REVEAL_SHOWCASE) {
        const tile = document.createElement('div');
        tile.className = 'reveal-tile';
        const src = `${base}/${item.variant}/${item.slug}.svg`;
        tile.innerHTML = `<img src="${src}" alt=""><span>${item.label}</span>`;
        const img = tile.querySelector('img');
        if (img) this._images.push(img);
        this.revealGrid.append(tile);
      }
    }

    async getIconsReady() {
      await Promise.all(
        this._images.map(async (img) => {
          if (!img.complete) {
            await new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            });
          }
          if (typeof img.decode === 'function') {
            try {
              await img.decode();
            } catch {
              // ignore decode rejection on already-rendered SVG
            }
          }
        })
      );
      return this._images.every((img) => img.complete && img.naturalWidth > 0);
    }

    setAngle(radians) {
      this.angle = Number(radians) || 0;
      this.draw();
    }

    connectedCallback() {
      this.attributeChangedCallback();
      this.observer.observe(this);
      document.addEventListener('visibilitychange', this._onVisibilityChange);
      this.reduced.onchange = () => this.start();
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.frame);
      this.observer.disconnect();
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
      this.reduced.onchange = null;
      this.drag = null;
    }

    attributeChangedCallback(name) {
      if (name === 'svg-base') {
        this._buildCards();
      }
      const title = this.shadowRoot.querySelector('h2');
      title.firstChild.nodeValue = this.getAttribute('heading') || 'Model Icons';
      title.lastChild.textContent = this.getAttribute('accent') || 'in motion.';
      const rawSpeed = this.getAttribute('speed');
      const speed = rawSpeed === null ? -12 : Number(rawSpeed);
      this.speed = (Math.max(-60, Math.min(60, Number.isFinite(speed) ? speed : 0)) * tau) / 360;
      this.start();
    }

    emit(name, detail) {
      this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
    }

    report() {
      this.emit('orbit-turn', { angle: (((this.angle * 360) / tau) % 360 + 360) % 360 });
    }

    draw() {
      this.planets.forEach((p, i) => {
        const a = this.angle + (tau * i) / 14 + 0.04;
        const x = (47.4 + 0.75 * Math.sin(i * 4)) * Math.cos(a);
        const y = (34.8 + 0.75 * Math.cos(i * 2)) * Math.sin(a);
        // Orient every card's primary content radially inward so icons & headers stay unclipped around all 360 deg.
        const r = a - Math.PI / 2 + Math.sin(i * 4) * 0.055;
        const scale = 0.95 + 0.05 * Math.cos(i * 6.92);
        p.style.transform = `translate(-50%,-50%) translate(${x}cqw,${y}cqw) rotate(${r}rad) scale(${scale})`;
      });
    }

    start() {
      cancelAnimationFrame(this.frame);
      this.draw();
      if (!this.isConnected || this.revealed || this.reduced.matches || !this.visible || document.hidden) {
        return;
      }
      let last = performance.now();
      const tick = (t) => {
        const dt = Math.min(0.06, (t - last) / 1000);
        last = t;
        if (this.drag) return;
        this.angle = (this.angle + (this.speed + this.inertia) * dt) % tau;
        this.inertia *= Math.exp(-3 * dt);
        this.draw();
        if (this.speed || Math.abs(this.inertia) > 0.01) {
          this.frame = requestAnimationFrame(tick);
        }
      };
      this.frame = requestAnimationFrame(tick);
    }
  }

  customElements.define(tag, ModelIconsOrbit);
})();
