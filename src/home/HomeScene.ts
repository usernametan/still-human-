export type ParticleDensity = 'high' | 'medium';

interface WaterStreak {
  u: number;      // normalized horizontal position within waterfall
  v: number;      // normalized vertical progress [0..1]
  speed: number;
  length: number;
  width: number;
  alpha: number;
}

interface MistPuff {
  x: number;      // normalized image X
  y: number;      // normalized image Y
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  alpha: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  hue: number;
}

interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export class HomeScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgLoaded = false;
  private videoActive = false;

  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private density: ParticleDensity = 'high';

  private pointerX = 0.5;
  private pointerY = 0.5;
  private smoothPointerX = 0.5;
  private smoothPointerY = 0.5;

  private streaks: WaterStreak[] = [];
  private mists: MistPuff[] = [];
  private motes: DustMote[] = [];
  private leaves: LeafParticle[] = [];
  private ripples: WaterRipple[] = [];

  private rippleTimer = 0;
  private flexFlash = 0;

  constructor(canvas: HTMLCanvasElement, bgUrl: string) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;

    this.bgImage = new Image();
    this.bgImage.src = bgUrl;
    this.bgImage.onload = () => {
      this.bgLoaded = true;
    };

    this.initParticles();
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  }

  public setDensity(density: ParticleDensity): void {
    this.density = density;
    this.initParticles();
  }

  public setVideoActive(active: boolean): void {
    this.videoActive = active;
  }

  public setPointer(normX: number, normY: number): void {
    this.pointerX = Math.max(0, Math.min(1, normX));
    this.pointerY = Math.max(0, Math.min(1, normY));
  }

  public triggerInteraction(normX: number, normY: number): 'pool' | 'fighter' | 'jungle' {
    // Pool area on left/bottom-left
    if (normX < 0.52 && normY > 0.48 && normY < 0.85) {
      this.ripples.push({
        x: normX,
        y: normY,
        radius: 0.005,
        maxRadius: 0.08 + Math.random() * 0.03,
        alpha: 0.75,
      });
      return 'pool';
    }
    // Fighter area on right
    if (normX > 0.56 && normY > 0.25 && normY < 0.82) {
      this.flexFlash = 1.0;
      for (let i = 0; i < 8; i++) {
        this.motes.push({
          x: 0.65 + (Math.random() - 0.5) * 0.14,
          y: 0.48 + (Math.random() - 0.5) * 0.16,
          vx: (Math.random() - 0.5) * 0.04,
          vy: -0.02 - Math.random() * 0.04,
          size: 2 + Math.random() * 2.5,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.9,
        });
      }
      return 'fighter';
    }
    return 'jungle';
  }

  private initParticles(): void {
    const mult = this.density === 'high' ? 1 : 0.55;

    const streakCount = Math.round(36 * mult);
    this.streaks = Array.from({ length: streakCount }, () => ({
      u: Math.random(),
      v: Math.random(),
      speed: 0.48 + Math.random() * 0.45,
      length: 0.06 + Math.random() * 0.09,
      width: 1.5 + Math.random() * 3.5,
      alpha: 0.18 + Math.random() * 0.32,
    }));

    const mistCount = Math.round(22 * mult);
    this.mists = Array.from({ length: mistCount }, () => this.spawnMist(true));

    const moteCount = Math.round(40 * mult);
    this.motes = Array.from({ length: moteCount }, () => ({
      x: 0.25 + Math.random() * 0.72,
      y: Math.random() * 0.85,
      vx: -0.004 + Math.random() * 0.008,
      vy: -0.006 - Math.random() * 0.01,
      size: 1.2 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const leafCount = Math.round(9 * mult);
    this.leaves = Array.from({ length: leafCount }, () => this.spawnLeaf(true));

    this.ripples = [];
  }

  private spawnMist(randomLife = false): MistPuff {
    const maxLife = 1.6 + Math.random() * 1.4;
    return {
      x: 0.19 + Math.random() * 0.17,
      y: 0.51 + Math.random() * 0.06,
      vx: (Math.random() - 0.5) * 0.025,
      vy: -0.018 - Math.random() * 0.024,
      radius: 0.022 + Math.random() * 0.032,
      life: randomLife ? Math.random() * maxLife : 0,
      maxLife,
      alpha: 0.16 + Math.random() * 0.2,
    };
  }

  private spawnLeaf(randomY = false): LeafParticle {
    return {
      x: 0.05 + Math.random() * 0.9,
      y: randomY ? Math.random() * 0.9 : -0.05,
      vx: -0.015 + Math.random() * 0.03,
      vy: 0.025 + Math.random() * 0.03,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 2.4,
      size: 4 + Math.random() * 4.5,
      hue: 95 + Math.random() * 35,
    };
  }

  private handleResize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  public start(): void {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    window.removeEventListener('resize', this.handleResize);
  }

  private update(dt: number): void {
    this.elapsed += dt;
    this.smoothPointerX += (this.pointerX - this.smoothPointerX) * Math.min(1, dt * 4);
    this.smoothPointerY += (this.pointerY - this.smoothPointerY) * Math.min(1, dt * 4);

    if (this.flexFlash > 0) {
      this.flexFlash = Math.max(0, this.flexFlash - dt * 2.2);
    }

    // Waterfall streaks
    for (const s of this.streaks) {
      s.v += s.speed * dt;
      if (s.v > 1.05) {
        s.v = -s.length;
        s.u = Math.random();
      }
    }

    // Mist puffs
    for (let i = 0; i < this.mists.length; i++) {
      const m = this.mists[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.radius += 0.012 * dt;
      if (m.life >= m.maxLife) {
        this.mists[i] = this.spawnMist(false);
      }
    }

    // Dust motes
    for (const m of this.motes) {
      m.x += (m.vx + Math.sin(this.elapsed * 0.9 + m.phase) * 0.004) * dt;
      m.y += m.vy * dt;
      if (m.y < -0.02) {
        m.y = 0.88;
        m.x = 0.25 + Math.random() * 0.72;
      }
    }

    // Drifting leaves
    for (let i = 0; i < this.leaves.length; i++) {
      const l = this.leaves[i];
      l.x += (l.vx + Math.sin(this.elapsed * 1.4 + i) * 0.012) * dt;
      l.y += l.vy * dt;
      l.rot += l.vRot * dt;
      if (l.y > 1.05) {
        this.leaves[i] = this.spawnLeaf(false);
      }
    }

    // Automatic pool ripples
    this.rippleTimer += dt;
    if (this.rippleTimer > 0.85) {
      this.rippleTimer = 0;
      this.ripples.push({
        x: 0.16 + Math.random() * 0.24,
        y: 0.59 + Math.random() * 0.13,
        radius: 0.004,
        maxRadius: 0.05 + Math.random() * 0.04,
        alpha: 0.45,
      });
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += 0.032 * dt;
      r.alpha *= Math.pow(0.28, dt);
      if (r.radius >= r.maxRadius || r.alpha < 0.02) {
        this.ripples.splice(i, 1);
      }
    }
  }

  private getCoverRect(vw: number, vh: number): { x: number; y: number; w: number; h: number } {
    const imgAspect = this.bgLoaded ? this.bgImage.width / this.bgImage.height : 16 / 9;
    const viewAspect = vw / vh;

    // Slight zoom for subtle breathing + parallax without exposing edges
    const breath = 1.018 + Math.sin(this.elapsed * 0.7) * 0.004;
    let drawW: number;
    let drawH: number;

    if (viewAspect > imgAspect) {
      drawW = vw * breath;
      drawH = drawW / imgAspect;
    } else {
      drawH = vh * breath;
      drawW = drawH * imgAspect;
    }

    const parallaxX = (this.smoothPointerX - 0.5) * -14;
    const parallaxY = (this.smoothPointerY - 0.5) * -8;

    return {
      x: (vw - drawW) / 2 + parallaxX,
      y: (vh - drawH) / 2 + parallaxY,
      w: drawW,
      h: drawH,
    };
  }

  private render(): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, vw, vh);

    const rect = this.getCoverRect(vw, vh);

    if (!this.videoActive) {
      if (this.bgLoaded) {
        ctx.drawImage(this.bgImage, rect.x, rect.y, rect.w, rect.h);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, vh);
        grad.addColorStop(0, '#0f2018');
        grad.addColorStop(1, '#07100c');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, vw, vh);
      }

      // 1. Waterfall flowing streaks (mapped to waterfall region on left)
      ctx.save();
      for (const s of this.streaks) {
        // Waterfall widens slightly as it falls from (0.20..0.28) to (0.18..0.34)
        const topX = 0.205 + s.u * 0.085;
        const botX = 0.185 + s.u * 0.155;
        const v0 = Math.max(0, s.v);
        const v1 = Math.min(1, s.v + s.length);
        if (v1 <= v0) continue;

        const yNorm0 = 0.13 + v0 * 0.41;
        const yNorm1 = 0.13 + v1 * 0.41;
        const xNorm0 = topX + (botX - topX) * v0;
        const xNorm1 = topX + (botX - topX) * v1;

        const x0 = rect.x + xNorm0 * rect.w;
        const y0 = rect.y + yNorm0 * rect.h;
        const x1 = rect.x + xNorm1 * rect.w;
        const y1 = rect.y + yNorm1 * rect.h;

        const grad = ctx.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, `rgba(220, 250, 255, 0)`);
        grad.addColorStop(0.5, `rgba(230, 252, 255, ${s.alpha})`);
        grad.addColorStop(1, `rgba(255, 255, 255, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = s.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Pool water ripples
    ctx.save();
    for (const r of this.ripples) {
      const cx = rect.x + r.x * rect.w;
      const cy = rect.y + r.y * rect.h;
      const rx = r.radius * rect.w;
      const ry = rx * 0.34;
      ctx.strokeStyle = `rgba(190, 245, 255, ${r.alpha})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Waterfall base mist
    ctx.save();
    for (const m of this.mists) {
      const t = m.life / m.maxLife;
      const fade = Math.sin(t * Math.PI);
      const cx = rect.x + m.x * rect.w;
      const cy = rect.y + m.y * rect.h;
      const rad = m.radius * rect.w;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(235, 252, 255, ${m.alpha * fade})`);
      g.addColorStop(1, 'rgba(235, 252, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Volumetric sunbeams from top-right canopy
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const beamPulse = 0.08 + Math.sin(this.elapsed * 0.8) * 0.025;
    const beamGrad = ctx.createLinearGradient(
      rect.x + rect.w * 0.72,
      rect.y,
      rect.x + rect.w * 0.36,
      rect.y + rect.h * 0.68
    );
    beamGrad.addColorStop(0, `rgba(255, 232, 168, ${beamPulse * 1.4})`);
    beamGrad.addColorStop(0.55, `rgba(255, 218, 140, ${beamPulse * 0.7})`);
    beamGrad.addColorStop(1, 'rgba(255, 218, 140, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(rect.x + rect.w * 0.56, rect.y);
    ctx.lineTo(rect.x + rect.w * 0.80, rect.y);
    ctx.lineTo(rect.x + rect.w * 0.48, rect.y + rect.h * 0.72);
    ctx.lineTo(rect.x + rect.w * 0.25, rect.y + rect.h * 0.65);
    ctx.closePath();
    ctx.fill();

    // Optional fighter flex aura when tapped
    if (this.flexFlash > 0) {
      const fx = rect.x + rect.w * 0.67;
      const fy = rect.y + rect.h * 0.48;
      const fg = ctx.createRadialGradient(fx, fy, 10, fx, fy, rect.w * 0.14);
      fg.addColorStop(0, `rgba(255, 200, 95, ${this.flexFlash * 0.35})`);
      fg.addColorStop(1, 'rgba(255, 200, 95, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, rect.w * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5. Golden dust motes
    ctx.save();
    for (const m of this.motes) {
      const twinkle = 0.5 + 0.5 * Math.sin(this.elapsed * 2.4 + m.phase);
      const x = rect.x + m.x * rect.w;
      const y = rect.y + m.y * rect.h;
      ctx.fillStyle = `rgba(255, 236, 175, ${m.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(x, y, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Drifting jungle leaves
    ctx.save();
    for (const l of this.leaves) {
      const x = rect.x + l.x * rect.w;
      const y = rect.y + l.y * rect.h;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(l.rot);
      ctx.fillStyle = `hsla(${l.hue}, 55%, 36%, 0.75)`;
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size, l.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 7. Subtle bottom & top vignette for UI legibility
    const topVig = ctx.createLinearGradient(0, 0, 0, vh * 0.22);
    topVig.addColorStop(0, 'rgba(5, 10, 8, 0.58)');
    topVig.addColorStop(1, 'rgba(5, 10, 8, 0)');
    ctx.fillStyle = topVig;
    ctx.fillRect(0, 0, vw, vh * 0.22);

    const botVig = ctx.createLinearGradient(0, vh * 0.62, 0, vh);
    botVig.addColorStop(0, 'rgba(5, 10, 8, 0)');
    botVig.addColorStop(1, 'rgba(5, 10, 8, 0.72)');
    ctx.fillStyle = botVig;
    ctx.fillRect(0, vh * 0.62, vw, vh * 0.38);
  }
}
