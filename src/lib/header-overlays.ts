import type { Root } from 'react-dom/client';
import type {
  MobileNavigationHandle,
  NavigationItem,
} from '@/components/MobileNavigation';
import type { SearchPaletteHandle } from '@/components/SearchPalette';

type ThemeMode = 'system' | 'light' | 'dark';

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const reducedMotionQuery = window.matchMedia(
  '(prefers-reduced-motion: reduce)',
);
const isMode = (value: string | null): value is ThemeMode =>
  value === 'system' || value === 'light' || value === 'dark';

let preference: ThemeMode = 'system';
let themeTransitionTimer: number | undefined;
let cachedThemeTransitionMs: number | null = null;

let searchRoot: Root | null = null;
let searchHandle: SearchPaletteHandle | null = null;
let searchMountPromise: Promise<void> | null = null;
let searchPreloaded = false;

let mobileNavRoot: Root | null = null;
let mobileNavHandle: MobileNavigationHandle | null = null;
let mobileNavMountPromise: Promise<void> | null = null;
let mobileNavPreloaded = false;

let initialized = false;

function resolvedTheme(): 'light' | 'dark' {
  if (preference !== 'system') return preference;
  return systemTheme.matches ? 'dark' : 'light';
}

function getThemeTransitionDuration(themeRoot: HTMLElement): number {
  if (cachedThemeTransitionMs !== null) return cachedThemeTransitionMs;
  const durationToken = getComputedStyle(themeRoot)
    .getPropertyValue('--duration-medium-max')
    .trim();
  const durationValue = Number.parseFloat(durationToken);
  const duration =
    durationToken.endsWith('s') && !durationToken.endsWith('ms')
      ? durationValue * 1000
      : durationValue;
  cachedThemeTransitionMs = Number.isFinite(duration) ? duration : 400;
  return cachedThemeTransitionMs;
}

function applyThemeMode() {
  if (preference === 'system')
    document.documentElement.removeAttribute('data-theme');
  else document.documentElement.dataset.theme = preference;

  const targetTheme = resolvedTheme() === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${targetTheme} mode`;
  const toggle = document.querySelector<HTMLButtonElement>(
    '[data-theme-toggle]',
  );
  if (!toggle) return;

  toggle.dataset.targetTheme = targetTheme;
  toggle.setAttribute('aria-label', label);
  toggle.title = label;

  toggle.querySelectorAll<SVGElement>('[data-theme-icon]').forEach((icon) => {
    icon.dataset.active = String(icon.dataset.themeIcon === targetTheme);
  });
}

function applyThemeModeWithTransition() {
  const themeRoot = document.querySelector<HTMLElement>('[data-astryx-theme]');
  if (!themeRoot || reducedMotionQuery.matches) {
    applyThemeMode();
    return;
  }

  const root = document.documentElement;
  const duration = getThemeTransitionDuration(themeRoot);
  root.classList.add('theme-transition');
  window.requestAnimationFrame(() => {
    applyThemeMode();
  });

  if (themeTransitionTimer) window.clearTimeout(themeTransitionTimer);
  themeTransitionTimer = window.setTimeout(() => {
    root.classList.remove('theme-transition');
    themeTransitionTimer = undefined;
  }, duration);
}

function preloadSearchModules() {
  if (searchPreloaded) return;
  searchPreloaded = true;
  void import('react');
  void import('react-dom/client');
  void import('@/components/SearchPalette');
}

async function openSearchPalette() {
  if (searchHandle) {
    searchHandle.open();
    return;
  }

  if (searchMountPromise) {
    await searchMountPromise;
    (searchHandle as SearchPaletteHandle | null)?.open();
    return;
  }

  const mountNode = document.querySelector<HTMLElement>('[data-search-mount]');
  if (!mountNode) return;

  searchMountPromise = Promise.all([
    import('react'),
    import('react-dom/client'),
    import('@/components/SearchPalette'),
  ])
    .then(([React, { createRoot }, { SearchPalette }]) => {
      if (!mountNode.isConnected) return;
      searchRoot = createRoot(mountNode);
      searchRoot.render(
        React.createElement(SearchPalette, {
          initialOpen: true,
          renderTrigger: false,
          onControllerReady: (handle) => {
            searchHandle = handle;
          },
        }),
      );
    })
    .finally(() => {
      searchMountPromise = null;
    });

  await searchMountPromise;
}

function readNavigationItems(): NavigationItem[] {
  return Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.desktop-navigation a'),
    (anchor) => ({
      href: anchor.getAttribute('href') ?? '/',
      label:
        anchor.querySelector('.nav-label')?.textContent?.trim() ??
        anchor.textContent?.trim() ??
        '',
      isCurrent: anchor.getAttribute('aria-current') === 'page',
    }),
  );
}

function preloadMobileNavModules() {
  if (mobileNavPreloaded) return;
  mobileNavPreloaded = true;
  void import('react');
  void import('react-dom/client');
  void import('@/components/MobileNavigation');
}

async function openMobileNavigation() {
  if (mobileNavHandle) {
    mobileNavHandle.open();
    return;
  }

  if (mobileNavMountPromise) {
    await mobileNavMountPromise;
    (mobileNavHandle as MobileNavigationHandle | null)?.open();
    return;
  }

  const mountNode = document.querySelector<HTMLElement>(
    '[data-mobile-nav-mount]',
  );
  if (!mountNode) return;

  const trigger = document.querySelector<HTMLButtonElement>(
    '[data-mobile-nav-trigger]',
  );
  const items = readNavigationItems();

  mobileNavMountPromise = Promise.all([
    import('react'),
    import('react-dom/client'),
    import('@/components/MobileNavigation'),
  ])
    .then(([React, { createRoot }, { MobileNavigation }]) => {
      if (!mountNode.isConnected) return;
      mobileNavRoot = createRoot(mountNode);
      mobileNavRoot.render(
        React.createElement(MobileNavigation, {
          items,
          initialOpen: true,
          renderTrigger: false,
          onControllerReady: (handle) => {
            mobileNavHandle = handle;
          },
          onOpenStateChange: (isOpen) => {
            if (!trigger) return;
            trigger.setAttribute('aria-expanded', String(isOpen));
            trigger.setAttribute(
              'aria-label',
              isOpen ? 'Close navigation' : 'Open navigation',
            );
          },
        }),
      );
    })
    .finally(() => {
      mobileNavMountPromise = null;
    });

  await mobileNavMountPromise;
}

function unmountOverlays() {
  if (searchRoot) {
    searchRoot.unmount();
    searchRoot = null;
  }
  searchHandle = null;
  searchMountPromise = null;

  if (mobileNavRoot) {
    mobileNavRoot.unmount();
    mobileNavRoot = null;
  }
  mobileNavHandle = null;
  mobileNavMountPromise = null;
}

function bindHeaderControls() {
  try {
    const storedMode = window.localStorage.getItem('theme-mode');
    if (isMode(storedMode)) preference = storedMode;
  } catch {
    // Storage may be unavailable in privacy-restricted browsing contexts.
  }
  applyThemeMode();

  const toggle = document.querySelector<HTMLButtonElement>(
    '[data-theme-toggle]',
  );
  if (toggle && toggle.dataset.themeBound !== 'true') {
    toggle.dataset.themeBound = 'true';
    toggle.addEventListener('click', () => {
      const targetTheme = toggle.dataset.targetTheme ?? null;
      if (targetTheme !== 'light' && targetTheme !== 'dark') return;
      preference = targetTheme;
      applyThemeModeWithTransition();
      try {
        window.localStorage.setItem('theme-mode', preference);
      } catch {
        // The visible preference still applies for the current page.
      }
    });
  }

  const searchTrigger = document.querySelector<HTMLButtonElement>(
    '[data-search-trigger]',
  );
  if (searchTrigger && searchTrigger.dataset.searchBound !== 'true') {
    searchTrigger.dataset.searchBound = 'true';
    searchTrigger.addEventListener('pointerenter', preloadSearchModules, {
      passive: true,
    });
    searchTrigger.addEventListener('focus', preloadSearchModules, {
      passive: true,
    });
    searchTrigger.addEventListener('click', () => {
      void openSearchPalette();
    });
  }

  const mobileNavTrigger = document.querySelector<HTMLButtonElement>(
    '[data-mobile-nav-trigger]',
  );
  if (mobileNavTrigger && mobileNavTrigger.dataset.mobileNavBound !== 'true') {
    mobileNavTrigger.dataset.mobileNavBound = 'true';
    mobileNavTrigger.addEventListener('pointerenter', preloadMobileNavModules, {
      passive: true,
    });
    mobileNavTrigger.addEventListener('touchstart', preloadMobileNavModules, {
      passive: true,
    });
    mobileNavTrigger.addEventListener('focus', preloadMobileNavModules, {
      passive: true,
    });
    mobileNavTrigger.addEventListener('click', () => {
      void openMobileNavigation();
    });
  }
}

export function initializeHeaderControls() {
  if (!initialized) {
    initialized = true;

    systemTheme.addEventListener('change', () => {
      if (preference === 'system') applyThemeMode();
    });

    window.addEventListener('keydown', (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        void openSearchPalette();
      }
    });

    document.addEventListener('astro:before-swap', (event) => {
      unmountOverlays();
      if (preference === 'system')
        event.newDocument.documentElement.removeAttribute('data-theme');
      else event.newDocument.documentElement.dataset.theme = preference;
    });

    document.addEventListener('astro:page-load', bindHeaderControls);
  }

  bindHeaderControls();
}
