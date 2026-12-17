import { Button } from '@astryxdesign/core/Button';
import { Link } from '@astryxdesign/core/Link';
import { MobileNav } from '@astryxdesign/core/MobileNav';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface NavigationItem {
  href: string;
  label: string;
  isCurrent: boolean;
}

export interface MobileNavigationHandle {
  open(): void;
  close(): void;
}

export interface MobileNavigationProps {
  items: NavigationItem[];
  initialOpen?: boolean;
  renderTrigger?: boolean;
  onControllerReady?: (handle: MobileNavigationHandle) => void;
  onOpenStateChange?: (isOpen: boolean) => void;
}

let cachedMediumDurationMs: number | null = null;

function getMediumDurationMs(): number {
  if (cachedMediumDurationMs !== null) return cachedMediumDurationMs;
  const themeRoot = document.querySelector<HTMLElement>('[data-astryx-theme]');
  const durationToken = getComputedStyle(themeRoot ?? document.documentElement)
    .getPropertyValue('--duration-medium')
    .trim();
  const durationValue = Number.parseFloat(durationToken);
  const duration =
    durationToken.endsWith('s') && !durationToken.endsWith('ms')
      ? durationValue * 1000
      : durationValue;
  cachedMediumDurationMs = Number.isFinite(duration) ? duration : 300;
  return cachedMediumDurationMs;
}

export function MobileNavigation({
  items,
  initialOpen = false,
  renderTrigger = true,
  onControllerReady,
  onOpenStateChange,
}: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const openNavigation = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
    setIsClosing(false);
    setIsOpen(true);
  }, []);

  const closeNavigation = useCallback(() => {
    if (!isOpen || isClosing) return;
    setIsClosing(true);
    closeTimerRef.current = setTimeout(
      () => {
        setIsOpen(false);
        // Keep the completed fade applied during MobileNav's native close delay.
        // Removing it here would expose the library's slide-out transition.
        closeTimerRef.current = null;
      },
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : getMediumDurationMs(),
    );
  }, [isClosing, isOpen]);

  useEffect(() => {
    onOpenStateChange?.(isOpen);
  }, [isOpen, onOpenStateChange]);

  useEffect(() => {
    onControllerReady?.({
      open: openNavigation,
      close: closeNavigation,
    });
  }, [closeNavigation, onControllerReady, openNavigation]);

  useEffect(
    () => () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    },
    [],
  );

  const nav = (
    <MobileNav
      className={isClosing ? 'mobile-nav-exit' : 'mobile-nav-enter'}
      isOpen={isOpen}
      onOpenChange={(open) => (open ? openNavigation() : closeNavigation())}
      header="Navigation"
      side="end"
    >
      <nav aria-label="Mobile primary navigation">
        <ul className="mobile-nav-list">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                className="site-link mobile-nav-link"
                href={item.href}
                color="inherit"
                isStandalone
                aria-current={item.isCurrent ? 'page' : undefined}
                onClick={closeNavigation}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </MobileNav>
  );

  if (!renderTrigger) return nav;

  return (
    <section className="mobile-navigation" aria-label="Mobile navigation">
      <Button
        className="mobile-menu-toggle"
        label={isOpen ? 'Close navigation' : 'Open navigation'}
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 6h16" />
            <path d="M4 12h16" />
            <path d="M4 18h16" />
          </svg>
        }
        variant="ghost"
        onClick={openNavigation}
        isIconOnly
      />
      {nav}
    </section>
  );
}
