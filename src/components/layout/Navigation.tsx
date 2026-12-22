'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Headphones, Home, LogIn, Menu, PenLine, TrendingUp, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthState } from '@/hooks/useAuthState';
import styles from './Navigation.module.css';

const navItems = [
  { name: 'Books', path: '/books' },
  { name: 'Comics', path: '/comics' },
  { name: 'Photobook', path: '/photobook' },
  { name: 'Archive', path: '/archive' },
];

const externalAppLinks = [
  { label: 'SSH Love 홈', href: 'https://sshlove.com', Icon: Home },
  { label: 'Audio', href: 'https://audio.sshlove.com', Icon: Headphones },
  { label: 'SSH Write', href: 'https://sshwrite.com', Icon: PenLine },
  { label: 'My Stock', href: 'https://mystock-mu.vercel.app/stocks', Icon: TrendingUp },
] as const;

const externalLinkButtonClass =
  'inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline text-body transition-colors hover:bg-surface-elevated hover:text-ink';

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = useAuthState();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSignOut = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setMobileMenuOpen(false);
    router.push('/');
    router.refresh();
  }, [router]);

  const authAction = isAuthenticated !== null && (
    isAuthenticated ? (
      <button type="button" onClick={handleSignOut} className={styles.textAction}>
        로그아웃
      </button>
    ) : (
      <Link
        href="/login"
        className={styles.symbol}
        aria-label="로그인"
        title="로그인"
      >
        <LogIn size={18} strokeWidth={2} />
      </Link>
    )
  );

  const isLoginPage = pathname === '/login';

  const isActive = (path: string) =>
    pathname === path || (path !== '/' && pathname?.startsWith(path));

  return (
    <nav aria-label="주 메뉴" className={styles.nav}>
      <div className={`${styles.inner} ${isLoginPage ? styles.bare : ''}`}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoMark} aria-hidden />
          mybooks
        </Link>

        {!isLoginPage && (
          <>
            <div className={styles.menu}>
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.path}
                  className={styles.menuLink}
                  aria-current={isActive(item.path) ? 'page' : undefined}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <div className={styles.tools}>
              {externalAppLinks.map(({ label, href, Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_self"
                  rel="noopener noreferrer"
                  className={styles.symbol}
                  aria-label={label}
                  title={label}
                >
                  <Icon size={18} strokeWidth={1.8} />
                </a>
              ))}
              {authAction}
            </div>

            <button
              type="button"
              className={styles.burger}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              onClick={() => setMobileMenuOpen((o) => !o)}
            >
              {mobileMenuOpen ? (
                <X className="size-6" strokeWidth={1.8} />
              ) : (
                <Menu className="size-6" strokeWidth={1.8} />
              )}
            </button>
          </>
        )}

        {!isLoginPage && mobileMenuOpen && (
          <>
            <button
              type="button"
              className={styles.backdrop}
              aria-label="메뉴 닫기"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div id="mobile-nav-menu" className={styles.panel}>
              <div className="flex flex-col gap-0.5 py-3">
                <div>
                  <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wide text-mute">
                    계정
                  </p>
                  <div className="px-3">
                    {isAuthenticated !== null &&
                      (isAuthenticated ? (
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="w-full rounded-sm px-3 py-3 text-left text-[15px] font-medium text-body transition-colors hover:bg-surface-elevated hover:text-ink"
                        >
                          로그아웃
                        </button>
                      ) : (
                        <Link
                          href="/login"
                          className="flex items-center gap-3 rounded-sm px-3 py-3 text-[15px] font-medium text-body transition-colors hover:bg-surface-elevated hover:text-ink"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline">
                            <LogIn size={18} strokeWidth={2} />
                          </span>
                          로그인
                        </Link>
                      ))}
                  </div>
                </div>
                <div className="mt-2 border-t border-hairline pb-1 pt-3">
                  <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wide text-mute">
                    외부 앱
                  </p>
                  <div className="flex flex-wrap items-center gap-2 px-3">
                    {externalAppLinks.map(({ label, href, Icon }) => (
                      <a
                        key={href}
                        href={href}
                        target="_self"
                        rel="noopener noreferrer"
                        className={externalLinkButtonClass}
                        aria-label={label}
                        title={label}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Icon size={16} strokeWidth={2} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
