import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import Stars from './components/Stars';
import FloatingShapes from './components/FloatingShapes';

/* ─── Scroll-driven state ─── */
function useSmooth() {
  const [scrollY, setScrollY] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    const h = () => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => setScrollY(window.scrollY));
    };
    window.addEventListener('scroll', h, { passive: true });
    h();
    return () => {
      window.removeEventListener('scroll', h);
      cancelAnimationFrame(raf.current);
    };
  }, []);
  return scrollY;
}

/* ─── Reveal-on-scroll wrapper ─── */
function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`transition-all duration-[1200ms] ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ─── Mountain SVG layers ─── */
function MountainLayer({ color, offset, height = 200, flip = false }: { color: string; offset: number; height?: number; flip?: boolean }) {
  const points = useMemo(() => {
    const pts: string[] = [];
    const segments = 12;
    for (let i = 0; i <= segments; i++) {
      const x = (i / segments) * 1440;
      const peak = Math.sin(i * 0.9 + (flip ? 2 : 0)) * height * 0.6 + height * 0.4;
      const jitter = Math.sin(i * 3.7) * height * 0.15;
      pts.push(`${x},${height - peak - jitter}`);
    }
    return `0,${height} ${pts.join(' ')} 1440,${height}`;
  }, [height, flip]);

  return (
    <svg
      viewBox={`0 0 1440 ${height}`}
      className="absolute bottom-0 left-0 w-full"
      preserveAspectRatio="none"
      style={{ transform: `translateY(${offset}px)`, height: `${height}px` }}
    >
      <polygon points={points} fill={color} />
    </svg>
  );
}

/* ─── Bubbles component ─── */
function Bubbles({ count = 30, scrollOffset = 0 }: { count?: number; scrollOffset?: number }) {
  const bubbles = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 20 + 5,
      speed: (Math.random() * 0.3 + 0.1) * (i % 2 === 0 ? 1 : -1),
      delay: Math.random() * 6,
      duration: Math.random() * 8 + 6,
    })),
    [count]
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {bubbles.map((b, i) => (
        <div
          key={i}
          className="absolute rounded-full bubble-rise"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: b.size,
            height: b.size,
            border: '1px solid rgba(255,255,255,0.3)',
            background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2), transparent)',
            transform: `translateY(${scrollOffset * b.speed}px)`,
            animationDelay: `${b.delay}s`,
            animationDuration: `${b.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ─── Aurora ribbons ─── */
function Aurora({ scrollOffset = 0 }: { scrollOffset?: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-70">
      {[0, 1, 2, 3].map(i => (
        <div
          key={i}
          className="absolute aurora-wave"
          style={{
            top: `${15 + i * 12}%`,
            left: '-10%',
            right: '-10%',
            height: '180px',
            background: [
              'linear-gradient(90deg, transparent, rgba(34,211,153,0.4), rgba(59,130,246,0.3), transparent)',
              'linear-gradient(90deg, transparent, rgba(139,92,246,0.35), rgba(236,72,153,0.3), transparent)',
              'linear-gradient(90deg, transparent, rgba(16,185,129,0.3), rgba(34,211,153,0.4), transparent)',
              'linear-gradient(90deg, transparent, rgba(59,130,246,0.3), rgba(139,92,246,0.35), transparent)',
            ][i],
            filter: 'blur(40px)',
            transform: `translateY(${scrollOffset * (0.05 + i * 0.03)}px) scaleY(${1 + Math.sin(i) * 0.3})`,
            animationDelay: `${i * 1.5}s`,
            animationDuration: `${8 + i * 2}s`,
            borderRadius: '50%',
          }}
        />
      ))}
    </div>
  );
}

/* ─── Particle field ─── */
function Particles({ count = 40, scrollOffset = 0 }: { count?: number; scrollOffset?: number }) {
  const particles = useMemo(() =>
    Array.from({ length: count }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      speed: Math.random() * 0.4 - 0.2,
      glow: Math.random() > 0.7,
      delay: Math.random() * 4,
    })),
    [count]
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full star-twinkle"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: p.glow ? '#fbbf24' : 'rgba(255,255,255,0.7)',
            boxShadow: p.glow ? '0 0 8px 2px rgba(251,191,36,0.5)' : 'none',
            transform: `translateY(${scrollOffset * p.speed}px)`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ─── Scroll progress indicator ─── */
function ScrollProgress({ progress }: { progress: number }) {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1">
      <div
        className="h-full bg-gradient-to-r from-violet-500 via-pink-500 to-amber-400 transition-all duration-150 ease-out"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}

/* ─── Floating nav dots ─── */
const sections = ['Cosmos', 'Mountains', 'Ocean', 'Aurora', 'Geometric', 'Journey'];
function NavDots({ active }: { active: number }) {
  const scrollTo = useCallback((idx: number) => {
    const el = document.getElementById(`section-${idx}`);
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);
  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3">
      {sections.map((label, i) => (
        <button
          key={i}
          onClick={() => scrollTo(i)}
          className="group relative flex items-center justify-end"
          aria-label={label}
        >
          <span className="absolute right-8 px-2 py-1 rounded bg-black/60 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap backdrop-blur-sm">
            {label}
          </span>
          <div
            className={`w-3 h-3 rounded-full border-2 transition-all duration-300 ${
              active === i
                ? 'bg-white border-white scale-125 shadow-lg shadow-white/30'
                : 'bg-transparent border-white/40 hover:border-white/80'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   MAIN APP
   ════════════════════════════════════════════════════════ */
export default function App() {
  const scrollY = useSmooth();
  const [vh, setVh] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    setVh(window.innerHeight);
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Determine active section
  useEffect(() => {
    const sectionEls = sections.map((_, i) => document.getElementById(`section-${i}`));
    const mid = window.innerHeight / 2;
    let closest = 0;
    let closestDist = Infinity;
    sectionEls.forEach((el, i) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dist = Math.abs(rect.top + rect.height / 2 - mid);
      if (dist < closestDist) { closestDist = dist; closest = i; }
    });
    setActiveSection(closest);
  }, [scrollY]);

  const totalHeight = vh ? document.documentElement.scrollHeight - vh : 1;
  const scrollProgress = totalHeight > 0 ? scrollY / totalHeight : 0;

  return (
    <div className="relative bg-black text-white overflow-x-hidden font-space">
      <ScrollProgress progress={scrollProgress} />
      <NavDots active={activeSection} />

      {/* ═══ SECTION 0: COSMOS HERO ═══ */}
      <section id="section-0" className="relative h-[120vh] flex items-center justify-center overflow-hidden">
        {/* Deep background stars - slowest */}
        <div style={{ transform: `translateY(${scrollY * 0.1}px)` }}>
          <Stars count={150} />
        </div>

        {/* Mid-layer nebula glow */}
        <div
          className="absolute inset-0"
          style={{ transform: `translateY(${scrollY * 0.2}px)` }}
        >
          <div className="absolute top-[20%] left-[15%] w-[500px] h-[500px] rounded-full bg-violet-600/20 blur-[120px]" />
          <div className="absolute top-[30%] right-[10%] w-[400px] h-[400px] rounded-full bg-blue-500/15 blur-[100px]" />
          <div className="absolute bottom-[20%] left-[40%] w-[350px] h-[350px] rounded-full bg-pink-500/15 blur-[100px]" />
        </div>

        {/* Near stars - faster */}
        <div style={{ transform: `translateY(${scrollY * 0.35}px)` }}>
          <Stars count={50} />
        </div>

        {/* Moon */}
        <div
          className="absolute"
          style={{
            top: '15%',
            right: '18%',
            transform: `translateY(${scrollY * 0.15}px)`,
          }}
        >
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-gray-100 to-gray-300 shadow-[0_0_60px_20px_rgba(255,255,255,0.15)]">
            <div className="absolute top-4 left-5 w-6 h-6 rounded-full bg-gray-200/50" />
            <div className="absolute top-10 right-4 w-4 h-4 rounded-full bg-gray-300/40" />
            <div className="absolute bottom-5 left-8 w-3 h-3 rounded-full bg-gray-200/30" />
          </div>
        </div>

        {/* Shooting star */}
        <div
          className="absolute top-[25%] left-[5%] shooting-star"
          style={{ transform: `translateY(${scrollY * 0.3}px)` }}
        >
          <div className="w-1 h-1 bg-white rounded-full shadow-[0_0_6px_2px_rgba(255,255,255,0.8)]" />
        </div>

        {/* Hero text - foreground, moves fastest */}
        <div
          className="relative z-10 text-center px-6 max-w-4xl"
          style={{ transform: `translateY(${scrollY * 0.5}px)`, opacity: Math.max(0, 1 - scrollY / (vh * 0.6)) }}
        >
          <Reveal>
            <p className="text-violet-300 text-sm tracking-[0.3em] uppercase mb-4 font-medium">Welcome to the</p>
          </Reveal>
          <Reveal delay={200}>
            <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-6 bg-gradient-to-r from-white via-violet-200 to-blue-200 bg-clip-text text-transparent font-display leading-tight">
              Parallax Odyssey
            </h1>
          </Reveal>
          <Reveal delay={400}>
            <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto leading-relaxed">
              Scroll down to explore a journey through layered worlds — where every element dances at its own pace.
            </p>
          </Reveal>
          <Reveal delay={600}>
            <div className="mt-10 flex justify-center">
              <div className="scroll-indicator flex flex-col items-center gap-2 text-white/40">
                <span className="text-xs tracking-widest uppercase">Scroll</span>
                <div className="w-6 h-10 rounded-full border-2 border-white/30 flex justify-center pt-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-white/60 scroll-dot" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Mountain silhouettes at bottom */}
        <div style={{ transform: `translateY(${scrollY * 0.05}px)` }}>
          <MountainLayer color="rgba(15,10,40,0.9)" offset={0} height={250} />
        </div>
        <div style={{ transform: `translateY(${scrollY * 0.12}px)` }}>
          <MountainLayer color="rgba(10,5,30,0.95)" offset={30} height={200} flip />
        </div>
        <div>
          <MountainLayer color="#000" offset={60} height={150} />
        </div>
      </section>

      {/* ═══ SECTION 1: MOUNTAINS ═══ */}
      <section id="section-1" className="relative min-h-[110vh] overflow-hidden bg-gradient-to-b from-black via-[#0a1628] to-[#0d1f3c]">
        {/* Far mountains */}
        <div
          className="absolute inset-0"
          style={{ transform: `translateY(${(scrollY - vh) * 0.08}px)` }}
        >
          <svg viewBox="0 0 1440 600" className="absolute bottom-0 w-full" preserveAspectRatio="none" style={{ height: '500px' }}>
            <polygon points="0,600 0,350 200,200 400,320 550,150 750,280 900,100 1100,250 1300,180 1440,300 1440,600" fill="#0f2847" />
          </svg>
        </div>

        {/* Mid mountains */}
        <div
          className="absolute inset-0"
          style={{ transform: `translateY(${(scrollY - vh) * 0.15}px)` }}
        >
          <svg viewBox="0 0 1440 500" className="absolute bottom-0 w-full" preserveAspectRatio="none" style={{ height: '420px' }}>
            <polygon points="0,500 0,400 150,280 350,350 500,200 700,330 850,180 1050,300 1250,220 1440,350 1440,500" fill="#132f52" />
          </svg>
        </div>

        {/* Near mountains */}
        <div
          className="absolute inset-0"
          style={{ transform: `translateY(${(scrollY - vh) * 0.25}px)` }}
        >
          <svg viewBox="0 0 1440 400" className="absolute bottom-0 w-full" preserveAspectRatio="none" style={{ height: '350px' }}>
            <polygon points="0,400 0,350 180,250 300,300 450,180 600,280 780,150 950,270 1150,200 1300,280 1440,220 1440,400" fill="#1a3a60" />
          </svg>
        </div>

        {/* Fog layers */}
        <div
          className="absolute bottom-[15%] left-0 right-0 h-32 bg-gradient-to-t from-[#1a3a60]/50 to-transparent blur-xl"
          style={{ transform: `translateY(${(scrollY - vh) * 0.18}px)` }}
        />

        {/* Stars behind mountains */}
        <div style={{ transform: `translateY(${(scrollY - vh) * 0.05}px)` }}>
          <Particles count={60} scrollOffset={0} />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[110vh] px-6">
          <Reveal>
            <p className="text-blue-300/60 text-sm tracking-[0.25em] uppercase mb-3">Chapter One</p>
          </Reveal>
          <Reveal delay={200}>
            <h2 className="text-5xl md:text-7xl font-bold text-center mb-6 font-display">
              <span className="bg-gradient-to-r from-blue-200 via-cyan-200 to-teal-200 bg-clip-text text-transparent">
                Above the Clouds
              </span>
            </h2>
          </Reveal>
          <Reveal delay={400}>
            <p className="text-white/50 text-center max-w-lg text-lg leading-relaxed">
              Where silence speaks louder than thunder, and the peaks hold ancient stories carved by wind and time.
            </p>
          </Reveal>

          {/* Floating facts */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full">
            {[
              { icon: '🏔️', label: 'Elevation', value: '8,849m', sub: 'Peak altitude' },
              { icon: '❄️', label: 'Temperature', value: '-36°C', sub: 'Summit average' },
              { icon: '🌬️', label: 'Wind Speed', value: '280 km/h', sub: 'Jet stream' },
            ].map((item, i) => (
              <Reveal key={i} delay={600 + i * 200}>
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-center hover:bg-white/10 transition-all duration-500 hover:scale-105 hover:border-white/20">
                  <span className="text-3xl">{item.icon}</span>
                  <p className="text-white/40 text-xs tracking-widest uppercase mt-3">{item.label}</p>
                  <p className="text-3xl font-bold mt-1 bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">{item.value}</p>
                  <p className="text-white/30 text-sm mt-1">{item.sub}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 2: OCEAN DEPTHS ═══ */}
      <section id="section-2" className="relative min-h-[120vh] overflow-hidden bg-gradient-to-b from-[#0d1f3c] via-[#0a2a4a] to-[#041526]">
        {/* Light rays from surface */}
        <div
          className="absolute inset-0"
          style={{ transform: `translateY(${(scrollY - vh * 2) * 0.1}px)` }}
        >
          {[0, 1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="absolute top-0 opacity-[0.07] light-ray"
              style={{
                left: `${15 + i * 18}%`,
                width: '120px',
                height: '100%',
                background: 'linear-gradient(180deg, rgba(56,189,248,0.8), transparent 70%)',
                transform: `rotate(${-8 + i * 4}deg) scaleX(${0.5 + i * 0.2})`,
                filter: 'blur(20px)',
                animationDelay: `${i * 0.8}s`,
              }}
            />
          ))}
        </div>

        {/* Bubbles */}
        <Bubbles count={35} scrollOffset={scrollY - vh * 2} />

        {/* Deep sea particles */}
        <div style={{ transform: `translateY(${(scrollY - vh * 2) * -0.08}px)` }}>
          <Particles count={30} scrollOffset={scrollY - vh * 2} />
        </div>

        {/* Seaweed */}
        <div className="absolute bottom-0 left-0 right-0 h-48" style={{ transform: `translateY(${(scrollY - vh * 2) * 0.05}px)` }}>
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className="absolute bottom-0 seaweed-sway"
              style={{
                left: `${5 + i * 12}%`,
                width: '4px',
                height: `${60 + Math.random() * 80}px`,
                background: 'linear-gradient(to top, #064e3b, #065f46, transparent)',
                borderRadius: '2px',
                transformOrigin: 'bottom',
                animationDelay: `${i * 0.5}s`,
                animationDuration: `${3 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[120vh] px-6">
          <Reveal>
            <p className="text-cyan-400/50 text-sm tracking-[0.25em] uppercase mb-3">Chapter Two</p>
          </Reveal>
          <Reveal delay={200}>
            <h2 className="text-5xl md:text-7xl font-bold text-center mb-6 font-display">
              <span className="bg-gradient-to-r from-cyan-300 via-teal-200 to-emerald-300 bg-clip-text text-transparent">
                Beneath the Waves
              </span>
            </h2>
          </Reveal>
          <Reveal delay={400}>
            <p className="text-white/50 text-center max-w-lg text-lg leading-relaxed">
              Descend into an alien world of bioluminescence and pressure, where creatures dance in eternal twilight.
            </p>
          </Reveal>

          {/* Depth meter */}
          <Reveal delay={600}>
            <div className="mt-16 flex items-center gap-8">
              <div className="relative h-64 w-1 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="absolute bottom-0 w-full bg-gradient-to-t from-cyan-400 to-teal-400 rounded-full transition-all duration-300"
                  style={{ height: `${Math.min(100, Math.max(0, ((scrollY - vh * 1.5) / vh) * 100))}%` }}
                />
              </div>
              <div className="space-y-8">
                {['Sunlight Zone', 'Twilight Zone', 'Midnight Zone', 'Abyss'].map((zone, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${i <= Math.floor(((scrollY - vh * 1.5) / vh) * 4) ? 'bg-cyan-400' : 'bg-white/20'} transition-colors duration-500`} />
                    <span className={`text-sm ${i <= Math.floor(((scrollY - vh * 1.5) / vh) * 4) ? 'text-cyan-300' : 'text-white/30'} transition-colors duration-500`}>
                      {zone}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Wave transition at bottom */}
        <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 1440 120" preserveAspectRatio="none" style={{ height: '120px' }}>
          <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,70 1440,80 L1440,120 L0,120 Z" fill="#050a18" />
        </svg>
      </section>

      {/* ═══ SECTION 3: AURORA ═══ */}
      <section id="section-3" className="relative min-h-[110vh] overflow-hidden bg-gradient-to-b from-[#050a18] via-[#0a0f20] to-[#080515]">
        {/* Stars behind aurora */}
        <div style={{ transform: `translateY(${(scrollY - vh * 3) * 0.05}px)` }}>
          <Stars count={120} />
        </div>

        {/* Aurora effect */}
        <Aurora scrollOffset={scrollY - vh * 3} />

        {/* Silhouette trees at bottom */}
        <div
          className="absolute bottom-0 left-0 right-0"
          style={{ transform: `translateY(${(scrollY - vh * 3) * 0.08}px)` }}
        >
          <svg viewBox="0 0 1440 200" className="w-full" preserveAspectRatio="none" style={{ height: '200px' }}>
            {/* Pine trees silhouette */}
            {Array.from({ length: 30 }, (_, i) => {
              const x = i * 50 + Math.sin(i * 2.3) * 15;
              const h = 60 + Math.random() * 100;
              const w = 15 + Math.random() * 15;
              return (
                <polygon
                  key={i}
                  points={`${x},200 ${x + w / 2},${200 - h} ${x + w},200`}
                  fill="#060810"
                />
              );
            })}
            <rect x="0" y="185" width="1440" height="15" fill="#060810" />
          </svg>
        </div>

        {/* Reflection on ground */}
        <div
          className="absolute bottom-0 left-0 right-0 h-16 opacity-30"
          style={{
            background: 'linear-gradient(to top, rgba(34,211,153,0.2), transparent)',
            transform: `translateY(${(scrollY - vh * 3) * 0.08}px)`,
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[110vh] px-6">
          <Reveal>
            <p className="text-emerald-400/50 text-sm tracking-[0.25em] uppercase mb-3">Chapter Three</p>
          </Reveal>
          <Reveal delay={200}>
            <h2 className="text-5xl md:text-7xl font-bold text-center mb-6 font-display">
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-violet-300 bg-clip-text text-transparent">
                Northern Lights
              </span>
            </h2>
          </Reveal>
          <Reveal delay={400}>
            <p className="text-white/50 text-center max-w-lg text-lg leading-relaxed">
              Solar winds paint the sky with ethereal curtains of light — nature's most spectacular light show.
            </p>
          </Reveal>

          <Reveal delay={600}>
            <div className="mt-16 max-w-2xl mx-auto bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                {[
                  { emoji: '🟢', name: 'Green', height: '100-300 km' },
                  { emoji: '🔴', name: 'Red', height: '300+ km' },
                  { emoji: '🟣', name: 'Violet', height: '< 100 km' },
                  { emoji: '🔵', name: 'Blue', height: '< 100 km' },
                ].map((c, i) => (
                  <div key={i} className="space-y-1">
                    <span className="text-2xl">{c.emoji}</span>
                    <p className="text-white/80 font-medium text-sm">{c.name}</p>
                    <p className="text-white/30 text-xs">{c.height}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ SECTION 4: GEOMETRIC ABSTRACT ═══ */}
      <section id="section-4" className="relative min-h-[110vh] overflow-hidden bg-gradient-to-b from-[#080515] via-[#120a20] to-[#0a0510]">
        {/* Floating geometric shapes */}
        <FloatingShapes count={20} scrollOffset={scrollY - vh * 4} />

        {/* Grid lines background */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
            transform: `translateY(${(scrollY - vh * 4) * 0.05}px)`,
          }}
        />

        {/* Large rotating ring */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            transform: `translate(-50%, -50%) rotate(${(scrollY - vh * 4) * 0.05}deg)`,
          }}
        >
          <div className="w-[500px] h-[500px] md:w-[700px] md:h-[700px] rounded-full border border-violet-500/10" />
        </div>
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            transform: `translate(-50%, -50%) rotate(${-(scrollY - vh * 4) * 0.08}deg)`,
          }}
        >
          <div className="w-[350px] h-[350px] md:w-[500px] md:h-[500px] rounded-full border border-pink-500/10" />
        </div>
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            transform: `translate(-50%, -50%) rotate(${(scrollY - vh * 4) * 0.12}deg)`,
          }}
        >
          <div className="w-[200px] h-[200px] md:w-[300px] md:h-[300px] rounded-full border border-indigo-400/15" />
        </div>

        {/* Glowing orbs */}
        <div
          className="absolute top-[20%] left-[20%] w-32 h-32 rounded-full bg-violet-600/20 blur-[60px]"
          style={{ transform: `translate(${(scrollY - vh * 4) * 0.1}px, ${(scrollY - vh * 4) * -0.05}px)` }}
        />
        <div
          className="absolute bottom-[30%] right-[15%] w-40 h-40 rounded-full bg-pink-600/15 blur-[80px]"
          style={{ transform: `translate(${(scrollY - vh * 4) * -0.08}px, ${(scrollY - vh * 4) * 0.06}px)` }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[110vh] px-6">
          <Reveal>
            <p className="text-violet-400/50 text-sm tracking-[0.25em] uppercase mb-3">Chapter Four</p>
          </Reveal>
          <Reveal delay={200}>
            <h2 className="text-5xl md:text-7xl font-bold text-center mb-6 font-display">
              <span className="bg-gradient-to-r from-violet-300 via-pink-300 to-amber-300 bg-clip-text text-transparent">
                Abstract Realms
              </span>
            </h2>
          </Reveal>
          <Reveal delay={400}>
            <p className="text-white/50 text-center max-w-lg text-lg leading-relaxed">
              Where geometry meets imagination. Lines and curves weave through dimensions unknown.
            </p>
          </Reveal>

          <Reveal delay={600}>
            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl">
              {[
                { shape: '◆', color: 'from-violet-400 to-indigo-400', label: 'Form' },
                { shape: '○', color: 'from-pink-400 to-rose-400', label: 'Flow' },
                { shape: '△', color: 'from-amber-400 to-orange-400', label: 'Force' },
                { shape: '□', color: 'from-emerald-400 to-teal-400', label: 'Frame' },
              ].map((item, i) => (
                <div
                  key={i}
                  className="group relative aspect-square flex flex-col items-center justify-center bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-700 hover:scale-110 hover:border-white/20 cursor-default"
                >
                  <span className={`text-4xl md:text-5xl bg-gradient-to-br ${item.color} bg-clip-text text-transparent font-light`}>
                    {item.shape}
                  </span>
                  <span className="text-white/40 text-xs tracking-widest uppercase mt-3">{item.label}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ SECTION 5: FINAL / JOURNEY ═══ */}
      <section id="section-5" className="relative min-h-[100vh] overflow-hidden bg-gradient-to-b from-[#0a0510] via-[#0f0520] to-black">
        {/* Background glow */}
        <div className="absolute inset-0">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-30"
            style={{
              background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, rgba(59,130,246,0.1) 40%, transparent 70%)',
              transform: `translate(-50%, -50%) scale(${1 + ((scrollY - vh * 5) / vh) * 0.3})`,
            }}
          />
        </div>

        <div style={{ transform: `translateY(${(scrollY - vh * 5) * 0.05}px)` }}>
          <Stars count={80} />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[100vh] px-6">
          <Reveal>
            <div className="w-20 h-20 mx-auto mb-8 rounded-full bg-gradient-to-br from-violet-500/20 to-pink-500/20 border border-white/10 flex items-center justify-center backdrop-blur-sm">
              <span className="text-3xl">✦</span>
            </div>
          </Reveal>
          <Reveal delay={200}>
            <h2 className="text-5xl md:text-7xl font-bold text-center mb-6 font-display">
              <span className="bg-gradient-to-r from-white via-violet-200 to-pink-200 bg-clip-text text-transparent">
                The Journey Continues
              </span>
            </h2>
          </Reveal>
          <Reveal delay={400}>
            <p className="text-white/50 text-center max-w-xl text-lg leading-relaxed mb-10">
              Every scroll revealed a new layer, a new world. The depth was always there — you just needed to look closer.
            </p>
          </Reveal>

          <Reveal delay={600}>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group relative px-8 py-4 rounded-full bg-white/5 border border-white/20 backdrop-blur-md hover:bg-white/10 hover:border-white/40 transition-all duration-500 hover:scale-105"
            >
              <span className="relative z-10 flex items-center gap-3 text-white/80 group-hover:text-white transition-colors">
                <svg className="w-4 h-4 rotate-180 group-hover:-translate-y-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
                Back to the Stars
              </span>
            </button>
          </Reveal>

          {/* Footer */}
          <Reveal delay={800}>
            <div className="mt-20 text-center">
              <p className="text-white/20 text-sm">
                Built with layers of depth — a parallax experience
              </p>
              <div className="mt-4 flex justify-center gap-1">
                {['bg-violet-500', 'bg-blue-500', 'bg-cyan-500', 'bg-emerald-500', 'bg-pink-500'].map((c, i) => (
                  <div key={i} className={`w-2 h-2 rounded-full ${c} opacity-40`} />
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
