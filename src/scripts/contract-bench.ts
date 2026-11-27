export type BenchSystem = 'snake' | 'doshe';
export type BenchCondition = 'nominal' | 'spike';
export type SoundKind = 'click' | 'theme' | 'copy' | 'dispatch' | 'resolve' | 'fallback';

interface BenchScenario {
  label: string;
  endpoint: string;
  budgetMs: number;
  simulatedMs: number;
  outcomeCode: string;
  outcomeType: 'ok' | 'fallback';
  branchLabel: string;
  payload: Record<string, unknown>;
}

const SCENARIOS: Record<BenchSystem, Record<BenchCondition, BenchScenario>> = {
  snake: {
    nominal: {
      label: 'Snake-3d-app · 120ms AI Coach',
      endpoint: 'POST /api/v1/coach/round',
      budgetMs: 120,
      simulatedMs: 48.4,
      outcomeCode: 'AI_COACH_200',
      outcomeType: 'ok',
      branchLabel: 'Upstream LLM Coach resolved inside 120ms budget',
      payload: {
        schemaVersion: '1.2.0',
        budgetMs: 120,
        elapsedMs: 48.4,
        source: 'ai-coach-gateway',
        fallbackEngaged: false,
        frameDrop: 0,
        coaching: 'Avoid corner trap on axis Z+1; maintain 3-tile perimeter clearance.',
      },
    },
    spike: {
      label: 'Snake-3d-app · 120ms AI Coach',
      endpoint: 'POST /api/v1/coach/round',
      budgetMs: 120,
      simulatedMs: 185.0,
      outcomeCode: 'FALLBACK_DETERMINISTIC_OK',
      outcomeType: 'fallback',
      branchLabel: 'Aborted at 120.0ms cutoff -> Local Heuristic resolved in 0.4ms',
      payload: {
        schemaVersion: '1.2.0',
        budgetMs: 120,
        abortedAtMs: 120.0,
        fallbackComputeMs: 0.4,
        source: 'local-heuristic-engine',
        fallbackEngaged: true,
        frameDrop: 0,
        coaching: 'Wall proximity alert: pivot -X immediately to preserve loop.',
      },
    },
  },
  doshe: {
    nominal: {
      label: 'DOSHE · Focus Gate & Urge Shield',
      endpoint: 'POST /api/sessions/gate',
      budgetMs: 120,
      simulatedMs: 14.2,
      outcomeCode: 'FOCUS_GATE_LOCKED',
      outcomeType: 'ok',
      branchLabel: 'Intent verified -> FocusTube & Top-3 SQLite session active',
      payload: {
        schemaVersion: '1.0.0',
        gateState: 'LOCKED_STUDY',
        elapsedMs: 14.2,
        top3Cap: 3,
        focusTube: 'recommendations-stripped',
        audioEngine: 'web-audio-brown-noise',
        sqliteSync: 'committed',
      },
    },
    spike: {
      label: 'DOSHE · Focus Gate & Urge Shield',
      endpoint: 'POST /api/sessions/urge-check',
      budgetMs: 120,
      simulatedMs: 2.1,
      outcomeCode: 'URGE_SHIELD_INTERCEPT',
      outcomeType: 'fallback',
      branchLabel: 'Context switch blocked -> Active Urge Shield held session intact',
      payload: {
        schemaVersion: '1.0.0',
        gateState: 'SHIELD_ENGAGED',
        interceptMs: 2.1,
        actionBlocked: 'unscheduled-tab-exit',
        top3Remaining: 2,
        streakPreserved: true,
        prompt: 'Return to declared objective or complete 5-min cooldown.',
      },
    },
  },
};

export function initContractBench(playTick?: (kind: SoundKind) => void): () => void {
  const root = document.querySelector<HTMLElement>('[data-contract-bench]');
  if (!root) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const systemTabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bench-system]'));
  const condTabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bench-condition]'));
  const dispatchBtn = root.querySelector<HTMLButtonElement>('[data-bench-dispatch]');

  const endpointEl = root.querySelector<HTMLElement>('[data-bench-endpoint]');
  const timerEl = root.querySelector<HTMLElement>('[data-bench-timer]');
  const statusEl = root.querySelector<HTMLElement>('[data-bench-status]');
  const branchEl = root.querySelector<HTMLElement>('[data-bench-branch]');
  const jsonEl = root.querySelector<HTMLElement>('[data-bench-json]');
  const pulseEl = root.querySelector<HTMLElement>('[data-bench-pulse]');
  const stageEl = root.querySelector<HTMLElement>('[data-bench-stage]');
  const crosshairEl = root.querySelector<HTMLElement>('[data-bench-crosshair]');

  let currentSystem: BenchSystem = 'snake';
  let currentCondition: BenchCondition = 'nominal';
  let rafId = 0;

  const renderState = (animatePulse: boolean) => {
    const scenario = SCENARIOS[currentSystem][currentCondition];

    systemTabs.forEach((btn) => {
      const active = btn.dataset.benchSystem === currentSystem;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    });

    condTabs.forEach((btn) => {
      const active = btn.dataset.benchCondition === currentCondition;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    });

    root.dataset.outcome = scenario.outcomeType;

    if (endpointEl) endpointEl.textContent = scenario.endpoint;
    if (branchEl) branchEl.textContent = scenario.branchLabel;
    if (jsonEl) jsonEl.textContent = JSON.stringify(scenario.payload, null, 2);

    if (statusEl) {
      statusEl.textContent = scenario.outcomeCode;
    }

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }

    const displayTarget =
      currentSystem === 'snake' && currentCondition === 'spike'
        ? 120.0
        : scenario.simulatedMs;

    if (reduced || !animatePulse) {
      if (timerEl) timerEl.textContent = `${displayTarget.toFixed(1)} ms`;
      if (pulseEl) {
        pulseEl.style.transform = 'translate3d(100%, 0, 0)';
        pulseEl.dataset.state = scenario.outcomeType;
      }
      if (animatePulse) {
        playTick?.(scenario.outcomeType === 'ok' ? 'resolve' : 'fallback');
      }
      return;
    }

    const start = performance.now();
    const traceDuration = 380;

    if (pulseEl) {
      pulseEl.dataset.state = 'running';
    }

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / traceDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = displayTarget * eased;

      if (timerEl) {
        timerEl.textContent = `${val.toFixed(1)} ms`;
      }
      if (pulseEl) {
        pulseEl.style.transform = `translate3d(${(eased * 100).toFixed(1)}%, 0, 0)`;
      }

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
        if (timerEl) timerEl.textContent = `${displayTarget.toFixed(1)} ms`;
        if (pulseEl) pulseEl.dataset.state = scenario.outcomeType;
        playTick?.(scenario.outcomeType === 'ok' ? 'resolve' : 'fallback');
      }
    };

    rafId = requestAnimationFrame(step);
  };

  const onSystemClick = (e: Event) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const next = btn.dataset.benchSystem as BenchSystem | undefined;
    if (!next || next === currentSystem) return;
    currentSystem = next;
    playTick?.('click');
    renderState(true);
  };

  const onConditionClick = (e: Event) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const next = btn.dataset.benchCondition as BenchCondition | undefined;
    if (!next || next === currentCondition) return;
    currentCondition = next;
    playTick?.(next === 'spike' ? 'fallback' : 'click');
    renderState(true);
  };

  const onDispatchClick = () => {
    playTick?.('dispatch');
    renderState(true);
  };

  systemTabs.forEach((btn) => btn.addEventListener('click', onSystemClick));
  condTabs.forEach((btn) => btn.addEventListener('click', onConditionClick));
  dispatchBtn?.addEventListener('click', onDispatchClick);

  const onPointerMove = (e: PointerEvent) => {
    if (!stageEl || !crosshairEl || reduced || !finePointer) return;
    const rect = stageEl.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    crosshairEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    crosshairEl.style.opacity = '1';
  };

  const onPointerLeave = () => {
    if (crosshairEl) crosshairEl.style.opacity = '0';
  };

  if (stageEl && finePointer && !reduced) {
    stageEl.addEventListener('pointermove', onPointerMove, { passive: true });
    stageEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
  }

  renderState(false);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    systemTabs.forEach((btn) => btn.removeEventListener('click', onSystemClick));
    condTabs.forEach((btn) => btn.removeEventListener('click', onConditionClick));
    dispatchBtn?.removeEventListener('click', onDispatchClick);
    stageEl?.removeEventListener('pointermove', onPointerMove);
    stageEl?.removeEventListener('pointerleave', onPointerLeave);
  };
}
