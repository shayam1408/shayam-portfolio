import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initContractBench, type SoundKind } from './contract-bench';

gsap.registerPlugin(ScrollTrigger);

let audioEnabled = false;
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let activeLenis: Lenis | null = null;

function getAudioEngine(): { ctx: AudioContext; master: GainNode } | null {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.45, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    } else if (!masterGain) {
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.45, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return { ctx: audioCtx, master: masterGain };
  } catch {
    return null;
  }
}

function scheduleTone(
  ctx: AudioContext,
  master: GainNode,
  freqStart: number,
  freqEnd: number,
  startOffset: number,
  releaseSec = 0.12
): void {
  const start = ctx.currentTime + startOffset;
  const attackEnd = start + 0.008;
  const end = attackEnd + releaseSec;

  const osc = ctx.createOscillator();
  const env = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freqStart, start);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, end);
  }

  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(1.0, attackEnd);
  env.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(env);
  env.connect(master);
  osc.start(start);
  osc.stop(end + 0.01);
}

function playEnableChime(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const engine = getAudioEngine();
  if (!engine) return;
  const { ctx, master } = engine;

  const trigger = () => {
    scheduleTone(ctx, master, 587.33, 587.33, 0, 0.132);
    scheduleTone(ctx, master, 880, 880, 0.14, 0.132);
  };

  if (ctx.state === 'suspended') {
    void ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

function playSound(kind: SoundKind): void {
  if (!audioEnabled) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const engine = getAudioEngine();
  if (!engine) return;
  const { ctx, master } = engine;

  const trigger = () => {
    if (kind === 'theme') {
      scheduleTone(ctx, master, 520, 740, 0, 0.12);
      return;
    }

    if (kind === 'copy') {
      scheduleTone(ctx, master, 660, 660, 0, 0.08);
      scheduleTone(ctx, master, 987.77, 987.77, 0.06, 0.12);
      return;
    }

    if (kind === 'dispatch') {
      scheduleTone(ctx, master, 440, 660, 0, 0.12);
      return;
    }

    if (kind === 'resolve') {
      scheduleTone(ctx, master, 784, 987.77, 0, 0.12);
      return;
    }

    if (kind === 'fallback') {
      scheduleTone(ctx, master, 330, 220, 0, 0.12);
      return;
    }

    scheduleTone(ctx, master, 587.33, 440, 0, 0.12);
  };

  if (ctx.state === 'suspended') {
    void ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

function initAudioToggle(): () => void {
  const toggleBtn = document.querySelector<HTMLButtonElement>('[data-sound-toggle]');
  if (!toggleBtn) return () => {};

  try {
    audioEnabled = localStorage.getItem('shayam-sound') === 'on';
  } catch {
    audioEnabled = false;
  }

  const updateUI = () => {
    toggleBtn.setAttribute('aria-pressed', String(audioEnabled));
    const label = toggleBtn.querySelector<HTMLElement>('[data-sound-label]');
    if (label) label.textContent = audioEnabled ? 'Audio: On' : 'Audio: Off';
    toggleBtn.classList.toggle('is-active', audioEnabled);
  };

  updateUI();

  const toggle = () => {
    audioEnabled = !audioEnabled;
    try {
      localStorage.setItem('shayam-sound', audioEnabled ? 'on' : 'off');
    } catch {
      // Ignore storage errors
    }
    updateUI();
    if (audioEnabled) {
      playEnableChime();
    }
  };

  toggleBtn.addEventListener('click', toggle);
  return toggle;
}

function initThemeToggle(): () => void {
  const toggleBtn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  const metaTheme = document.querySelector<HTMLMetaElement>('meta[data-theme-color]');

  const getTheme = () =>
    document.documentElement.dataset.theme === 'graphite' ? 'graphite' : 'paper';

  const applyTheme = (theme: 'paper' | 'graphite', announceSound: boolean) => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('shayam-theme', theme);
    } catch {
      // Ignore storage errors
    }
    if (metaTheme) {
      metaTheme.content = theme === 'graphite' ? '#14161B' : '#F5F3EE';
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(theme === 'graphite'));
      toggleBtn.classList.toggle('is-active', theme === 'graphite');
      const label = toggleBtn.querySelector<HTMLElement>('[data-theme-label]');
      if (label) label.textContent = theme === 'graphite' ? 'Graphite' : 'Paper';
    }
    if (announceSound) playSound('theme');
  };

  applyTheme(getTheme(), false);

  const toggle = () => {
    const next = getTheme() === 'graphite' ? 'paper' : 'graphite';
    applyTheme(next, true);
  };

  toggleBtn?.addEventListener('click', toggle);
  return toggle;
}

function initScrollAndReveals(): () => void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');

  if (reduced) {
    gsap.set(reveals, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
    return () => {};
  }

  const lenis = new Lenis({
    autoRaf: false,
    duration: 1.05,
    smoothWheel: true,
    syncTouch: false,
  });

  lenis.on('scroll', ScrollTrigger.update);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const vh = window.innerHeight;
  const deferred: HTMLElement[] = [];

  reveals.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.92) {
      gsap.set(el, { opacity: 1, y: 0 });
    } else {
      deferred.push(el);
    }
  });

  const triggers: ScrollTrigger[] = [];
  deferred.forEach((el) => {
    const tween = gsap.fromTo(
      el,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'expo.out',
        clearProps: 'transform,willChange',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
    if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
  });

  const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
  if (progressBar) {
    const progTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        progressBar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
      },
    });
    triggers.push(progTrigger);
  }

  activeLenis = lenis;
  (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

  document.fonts.ready.then(() => ScrollTrigger.refresh());

  return () => {
    triggers.forEach((t) => t.kill());
    gsap.ticker.remove(tick);
    lenis.destroy();
    activeLenis = null;
  };
}

function setPageInert(inert: boolean): void {
  const mainEl = document.querySelector<HTMLElement>('main');
  const footerEl = document.querySelector<HTMLElement>('footer');
  if (mainEl) mainEl.inert = inert;
  if (footerEl) footerEl.inert = inert;
  document.body.style.overflow = inert ? 'hidden' : '';

  const lenis = activeLenis ?? (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) {
    if (inert) lenis.stop();
    else lenis.start();
  }
}

function bindModalWheelScroll(container: HTMLElement | null, scrollTarget: HTMLElement | null): void {
  if (!container || !scrollTarget) return;
  container.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      e.stopPropagation();
      if (scrollTarget.scrollHeight > scrollTarget.clientHeight) {
        scrollTarget.scrollTop += e.deltaY;
        e.preventDefault();
      }
    },
    { passive: false }
  );
}

function initMobileDrawer(): (open: boolean) => void {
  const openBtn = document.querySelector<HTMLButtonElement>('[data-nav-open]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-nav-close]');
  const drawer = document.querySelector<HTMLElement>('[data-nav-drawer]');

  if (!openBtn || !closeBtn || !drawer) return () => {};

  const setOpen = (open: boolean) => {
    drawer.hidden = !open;
    drawer.classList.toggle('is-open', open);
    openBtn.setAttribute('aria-expanded', String(open));
    setPageInert(open);

    if (open) {
      closeBtn.focus();
    } else if (document.activeElement && drawer.contains(document.activeElement)) {
      openBtn.focus();
    }
  };

  openBtn.addEventListener('click', () => {
    playSound('click');
    setOpen(true);
  });

  closeBtn.addEventListener('click', () => {
    playSound('click');
    setOpen(false);
  });

  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'Tab') {
      const focusable = Array.from(
        drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  return setOpen;
}

function initMagneticButtons(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const els = document.querySelectorAll<HTMLElement>('[data-magnetic]');
  els.forEach((el) => {
    const state = { x: 0, y: 0 };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const maxX = Math.min(12, r.width * 0.14);
      const maxY = Math.min(8, r.height * 0.18);
      const dx = Math.max(-maxX, Math.min(maxX, (e.clientX - (r.left + r.width / 2)) * 0.24));
      const dy = Math.max(-maxY, Math.min(maxY, (e.clientY - (r.top + r.height / 2)) * 0.24));
      gsap.to(state, {
        x: dx,
        y: dy,
        duration: 0.35,
        ease: 'power3.out',
        onUpdate: () => gsap.set(el, { x: state.x, y: state.y }),
      });
    });

    el.addEventListener('pointerleave', () => {
      gsap.to(state, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: 'expo.out',
        onUpdate: () => gsap.set(el, { x: state.x, y: state.y }),
        onComplete: () => {
          gsap.set(el, { clearProps: 'transform' });
        },
      });
    });
  });
}

function initCopyEmail(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-copy-email]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail;
      if (!email) return;
      const status = btn.querySelector<HTMLElement>('[data-copy-status]');
      try {
        await navigator.clipboard.writeText(email);
        playSound('copy');
        if (status) status.textContent = 'Copied to clipboard';
        btn.classList.add('is-copied');
        setTimeout(() => {
          if (status) status.textContent = 'Copy Email';
          btn.classList.remove('is-copied');
        }, 2200);
      } catch {
        if (status) status.textContent = email;
      }
    });
  });
}

function triggerResumePrint(): void {
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/about') {
    window.print();
  } else {
    window.location.href = '/about/?print=1';
  }
}

function initPrintButtons(): void {
  const btns = document.querySelectorAll<HTMLButtonElement>('[data-print-resume]');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      playSound('click');
      triggerResumePrint();
    });
  });

  const params = new URLSearchParams(window.location.search);
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/about' && params.get('print') === '1') {
    const runPrint = () => {
      window.requestAnimationFrame(() => {
        window.print();
        try {
          window.history.replaceState({}, '', '/about/');
        } catch {
          // Ignore history errors
        }
      });
    };
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(runPrint);
    } else {
      window.setTimeout(runPrint, 150);
    }
  }
}

function initArchitectureDiagrams(): void {
  const diagrams = document.querySelectorAll<HTMLElement>('[data-arch-diagram]');
  diagrams.forEach((diagram) => {
    const svgNodes = Array.from(diagram.querySelectorAll<SVGGElement>('[data-arch-node]'));
    const pillBtns = Array.from(diagram.querySelectorAll<HTMLButtonElement>('[data-arch-btn]'));

    const labelEl = diagram.querySelector<HTMLElement>('[data-readout-label]');
    const sysEl = diagram.querySelector<HTMLElement>('[data-readout-system]');
    const constraintEl = diagram.querySelector<HTMLElement>('[data-readout-constraint]');
    const choiceEl = diagram.querySelector<HTMLElement>('[data-readout-choice]');
    const tradeoffEl = diagram.querySelector<HTMLElement>('[data-readout-tradeoff]');

    const selectNode = (nodeId: string, sound: boolean) => {
      const sourceBtn = pillBtns.find((b) => b.dataset.archBtn === nodeId);
      if (!sourceBtn) return;

      svgNodes.forEach((node) => {
        const active = node.dataset.archNode === nodeId;
        node.classList.toggle('is-selected', active);
        node.setAttribute('aria-pressed', String(active));
      });

      pillBtns.forEach((btn) => {
        const active = btn.dataset.archBtn === nodeId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (labelEl) labelEl.textContent = sourceBtn.dataset.nodeLabel ?? '';
      if (sysEl) sysEl.textContent = sourceBtn.dataset.nodeSystem ?? '';
      if (constraintEl) constraintEl.textContent = sourceBtn.dataset.nodeConstraint ?? '';
      if (choiceEl) choiceEl.textContent = sourceBtn.dataset.nodeChoice ?? '';
      if (tradeoffEl) tradeoffEl.textContent = sourceBtn.dataset.nodeTradeoff ?? '';

      if (sound) playSound('click');
    };

    pillBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.archBtn) selectNode(btn.dataset.archBtn, true);
      });
    });

    svgNodes.forEach((node) => {
      node.addEventListener('click', () => {
        if (node.dataset.archNode) selectNode(node.dataset.archNode, true);
      });
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (node.dataset.archNode) selectNode(node.dataset.archNode, true);
        }
      });
    });
  });
}

function initEndpointPings(): void {
  const badges = Array.from(document.querySelectorAll<HTMLElement>('[data-ping-url]'));
  if (!badges.length) return;

  badges.forEach(async (badge) => {
    const url = badge.dataset.pingUrl;
    const hostKind = badge.dataset.pingHost ?? 'render';
    const textEl = badge.querySelector<HTMLElement>('[data-ping-text]');
    if (!url || !textEl) return;

    const controller = new AbortController();
    const timeoutMs = hostKind === 'render' ? 2800 : 3500;
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      await fetch(url, {
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      badge.dataset.pingState = 'online';
      textEl.textContent = 'Online';
    } catch {
      window.clearTimeout(timer);
      badge.dataset.pingState = 'waking';
      textEl.textContent = hostKind === 'render' ? 'Waking Render' : 'Edge Check';
    }
  });
}

function initProjectsAudienceFilter(): void {
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-audience-filter]'));
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-project-audience]'));
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.audienceFilter ?? 'all';
      playSound('click');
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      cards.forEach((card) => {
        const match = target === 'all' || card.dataset.projectAudience === target;
        card.hidden = !match;
      });
      ScrollTrigger.refresh();
    });
  });
}

function initSkillsFilterSound(): void {
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-skill-filter]'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => playSound('click'));
  });
}

function initNavClickSounds(): void {
  document.querySelectorAll<HTMLAnchorElement>('.site-nav__link, .mobile-drawer__link').forEach((link) => {
    link.addEventListener('click', () => playSound('click'));
  });
}

interface AskTopic {
  id: string;
  chip: string;
  keywords: string[];
  title: string;
  answer: string;
  link: { label: string; href: string };
}

function initAskDrawer(setMobileDrawer: (open: boolean) => void): () => void {
  const drawer = document.querySelector<HTMLElement>('[data-ask-drawer]');
  const openBtns = Array.from(document.querySelectorAll<HTMLElement>('[data-ask-open]'));
  const closeBtns = Array.from(document.querySelectorAll<HTMLElement>('[data-ask-close]'));
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ask-chip]'));
  const form = document.querySelector<HTMLFormElement>('[data-ask-form]');
  const input = document.querySelector<HTMLInputElement>('[data-ask-input]');
  const thread = document.querySelector<HTMLElement>('[data-ask-thread]');
  const dataEl = document.querySelector<HTMLScriptElement>('#ask-topics-data');

  if (!drawer || !thread || !dataEl) return () => {};

  let topics: AskTopic[] = [];
  try {
    topics = JSON.parse(dataEl.textContent || '[]') as AskTopic[];
  } catch {
    topics = [];
  }

  let lastTrigger: HTMLElement | null = null;

  const setOpen = (open: boolean, trigger?: HTMLElement | null) => {
    if (open) setMobileDrawer(false);
    drawer.hidden = !open;
    openBtns.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    setPageInert(open);
    if (open) activeLenis?.stop();
    else activeLenis?.start();

    if (open) {
      lastTrigger = trigger ?? (document.activeElement as HTMLElement | null);
      input?.focus();
    } else if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  bindModalWheelScroll(drawer, thread);

  const appendExchange = (question: string, topic: AskTopic | null) => {
    const userMsg = document.createElement('article');
    userMsg.className = 'ask-msg ask-msg--user';
    const userP = document.createElement('p');
    userP.className = 't-body-sm';
    userP.textContent = question;
    userMsg.appendChild(userP);
    thread.appendChild(userMsg);

    const ansMsg = document.createElement('article');
    ansMsg.className = 'ask-msg ask-msg--answer';

    const titleEl = document.createElement('p');
    titleEl.className = 't-mono ask-msg__title';
    titleEl.textContent = topic ? topic.title : 'Portfolio Overview';

    const bodyEl = document.createElement('p');
    bodyEl.className = 't-body-sm';
    bodyEl.textContent = topic
      ? topic.answer
      : 'Shayam Satish Shetty builds Node.js, Express, and SQLite systems (DOSHE, Snake-3d-app with a 120ms AI fallback) and fast Astro edge platforms (Navami Veg Restaurant). Try asking about 120ms AI, DOSHE, Navami Veg, Infotact, or SMVITM.';

    const linkEl = document.createElement('a');
    linkEl.className = 'u-link ask-msg__link';
    linkEl.href = topic ? topic.link.href : '/projects/';
    const linkLabel = document.createElement('span');
    linkLabel.textContent = topic ? topic.link.label : 'Inspect Featured Projects';
    const linkArrow = document.createElement('span');
    linkArrow.setAttribute('aria-hidden', 'true');
    linkArrow.textContent = '→';
    linkEl.append(linkLabel, linkArrow);

    ansMsg.append(titleEl, bodyEl, linkEl);
    thread.appendChild(ansMsg);
    thread.scrollTop = thread.scrollHeight;
  };

  const matchTopic = (query: string): AskTopic | null => {
    const q = query.toLowerCase();
    let best: AskTopic | null = null;
    let bestScore = 0;

    for (const topic of topics) {
      let score = 0;
      for (const kw of topic.keywords) {
        if (q.includes(kw.toLowerCase())) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        best = topic;
      }
    }
    return bestScore > 0 ? best : null;
  };

  openBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      playSound('click');
      setOpen(true, btn);
    });
  });

  closeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      playSound('click');
      setOpen(false);
    });
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const topic = topics.find((t) => t.id === chip.dataset.askChip) ?? null;
      if (!topic) return;
      playSound('resolve');
      appendExchange(topic.chip, topic);
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input) return;
    const query = input.value.trim();
    if (!query) return;
    const matched = matchTopic(query);
    playSound(matched ? 'resolve' : 'click');
    appendExchange(query, matched);
    input.value = '';
  });

  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
    }
  });

  return () => setOpen(true, null);
}

function initCommandPalette(handlers: {
  toggleTheme: () => void;
  toggleAudio: () => void;
  openAsk: () => void;
  setMobileDrawer: (open: boolean) => void;
}): void {
  const palette = document.querySelector<HTMLElement>('[data-cmd-palette]');
  const openBtns = Array.from(document.querySelectorAll<HTMLElement>('[data-cmd-open]'));
  const closeBtns = Array.from(document.querySelectorAll<HTMLElement>('[data-cmd-close]'));
  const input = document.querySelector<HTMLInputElement>('[data-cmd-input]');
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-cmd-item]'));
  const emptyEl = document.querySelector<HTMLElement>('[data-cmd-empty]');

  if (!palette || !input) return;

  const listEl = palette.querySelector<HTMLElement>('[data-cmd-list]');
  bindModalWheelScroll(palette, listEl);
  let activeIndex = 0;
  let lastTrigger: HTMLElement | null = null;

  const getVisibleItems = () => items.filter((item) => !item.hidden);

  const highlightIndex = (nextIdx: number) => {
    const visible = getVisibleItems();
    items.forEach((item) => {
      item.classList.remove('is-focused');
      item.setAttribute('aria-selected', 'false');
    });
    if (!visible.length) {
      activeIndex = -1;
      return;
    }
    activeIndex = ((nextIdx % visible.length) + visible.length) % visible.length;
    const target = visible[activeIndex];
    target.classList.add('is-focused');
    target.setAttribute('aria-selected', 'true');
    if (activeIndex === 0 && listEl) {
      listEl.scrollTop = 0;
    } else {
      target.scrollIntoView({ block: 'nearest' });
    }
  };

  const filterItems = (query: string) => {
    const q = query.trim().toLowerCase();
    let count = 0;
    items.forEach((item) => {
      const haystack = `${item.dataset.cmdKeywords ?? ''} ${item.textContent ?? ''}`.toLowerCase();
      const match = !q || haystack.includes(q);
      item.hidden = !match;
      if (match) count += 1;
    });
    if (emptyEl) emptyEl.hidden = count > 0;
    highlightIndex(0);
  };

  const setOpen = (open: boolean, trigger?: HTMLElement | null) => {
    if (open) handlers.setMobileDrawer(false);
    palette.hidden = !open;
    setPageInert(open);
    if (open) activeLenis?.stop();
    else activeLenis?.start();

    if (open) {
      lastTrigger = trigger ?? (document.activeElement as HTMLElement | null);
      input.value = '';
      filterItems('');
      input.focus();
    } else if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const runAction = async (btn: HTMLButtonElement) => {
    if (btn.dataset.cmdNav) {
      playSound('click');
      setOpen(false);
      window.location.href = btn.dataset.cmdNav;
      return;
    }
    if (btn.dataset.cmdUrl) {
      playSound('click');
      setOpen(false);
      window.open(btn.dataset.cmdUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (btn.dataset.cmdCopy) {
      const value = btn.dataset.cmdCopy;
      const hint = btn.querySelector<HTMLElement>('[data-cmd-copy-hint]');
      try {
        await navigator.clipboard.writeText(value);
        playSound('copy');
        if (hint) {
          hint.textContent = 'Copied!';
          setTimeout(() => {
            hint.textContent = 'Clipboard';
          }, 1800);
        }
      } catch {
        if (hint) hint.textContent = value;
      }
      return;
    }
    if (btn.dataset.cmdFn === 'toggle-theme') {
      handlers.toggleTheme();
      setOpen(false);
      return;
    }
    if (btn.dataset.cmdFn === 'toggle-audio') {
      handlers.toggleAudio();
      setOpen(false);
      return;
    }
    if (btn.dataset.cmdFn === 'open-ask') {
      setOpen(false);
      handlers.openAsk();
      return;
    }
    if (btn.dataset.cmdFn === 'print-resume') {
      playSound('click');
      setOpen(false);
      triggerResumePrint();
    }
  };

  openBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      playSound('click');
      setOpen(true, btn);
    });
  });

  closeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      playSound('click');
      setOpen(false);
    });
  });

  items.forEach((item) => {
    const btn = item.querySelector<HTMLButtonElement>('.cmd-palette__action');
    btn?.addEventListener('click', () => {
      void runAction(btn);
    });
  });

  input.addEventListener('input', () => filterItems(input.value));

  palette.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      highlightIndex(activeIndex + 1);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      highlightIndex(activeIndex - 1);
      return;
    }
    if (e.key === 'Enter') {
      const visible = getVisibleItems();
      const target = visible[activeIndex]?.querySelector<HTMLButtonElement>('.cmd-palette__action');
      if (target) {
        e.preventDefault();
        void runAction(target);
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      playSound('click');
      setOpen(palette.hidden);
    }
  });
}

function initContactBriefComposer(): void {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;

  const nameInput = form.querySelector<HTMLInputElement>('#contact-name');
  const emailInput = form.querySelector<HTMLInputElement>('#contact-email');
  const topicSelect = form.querySelector<HTMLSelectElement>('#contact-topic');
  const msgInput = form.querySelector<HTMLTextAreaElement>('#contact-message');
  const feedbackEl = form.querySelector<HTMLElement>('[data-form-feedback]');
  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');

  const setError = (field: HTMLElement | null, errId: string, msg: string) => {
    const errEl = form.querySelector<HTMLElement>(`#${errId}`);
    if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (errEl) {
      errEl.textContent = msg;
      errEl.hidden = !msg;
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!nameInput || !emailInput || !topicSelect || !msgInput) return;

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const topic = topicSelect.value;
    const message = msgInput.value.trim();

    let valid = true;
    if (name.length < 2) {
      setError(nameInput, 'err-name', 'Please enter your name (at least 2 characters).');
      valid = false;
    } else {
      setError(nameInput, 'err-name', '');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(emailInput, 'err-email', 'Please enter a valid email address.');
      valid = false;
    } else {
      setError(emailInput, 'err-email', '');
    }

    if (message.length < 10) {
      setError(msgInput, 'err-message', 'Please include a short note (at least 10 characters).');
      valid = false;
    } else {
      setError(msgInput, 'err-message', '');
    }

    if (!valid) {
      playSound('fallback');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-disabled', 'true');
    }

    const subject = encodeURIComponent(`[Portfolio Inquiry — ${topic}] from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nReply-To: ${email}\nTopic: ${topic}\n\n${message}`
    );
    const mailtoUrl = `mailto:shayamshett290@gmail.com?subject=${subject}&body=${body}`;

    playSound('resolve');
    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.innerHTML = `Brief validated and formatted for static delivery. <a class="u-link" href="${mailtoUrl}">Open in your mail client</a> or email <strong>shayamshett290@gmail.com</strong> directly.`;
    }

    window.location.href = mailtoUrl;

    setTimeout(() => {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-disabled');
      }
    }, 1000);
  });
}

function boot() {
  const toggleAudio = initAudioToggle();
  const toggleTheme = initThemeToggle();
  initScrollAndReveals();
  const setMobileDrawer = initMobileDrawer();
  initMagneticButtons();
  initCopyEmail();
  initPrintButtons();
  initContractBench(playSound);
  initArchitectureDiagrams();
  initEndpointPings();
  initProjectsAudienceFilter();
  initSkillsFilterSound();
  initNavClickSounds();
  const openAsk = initAskDrawer(setMobileDrawer);
  initCommandPalette({
    toggleTheme,
    toggleAudio,
    openAsk,
    setMobileDrawer,
  });
  initContactBriefComposer();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
