import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigationType } from 'react-router-dom';

import { LinkButton } from '../ui/Button';
import { Disclaimer } from '../ui/Disclaimer';
import { Icon } from '../ui/Icon';
import styles from './AppShell.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/mandi-prices', label: 'Mandi prices', icon: 'trend' },
  { to: '/crop-suggestions', label: 'Crop suggestions', icon: 'sprout' },
] as const;

export function AppShell({ children, signedIn }: { children: ReactNode; signedIn: boolean }) {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView();
      target?.focus({ preventScroll: true });
    } else if (navigationType !== 'POP') {
      window.scrollTo(0, 0);
      document.getElementById('main-content')?.focus({ preventScroll: true });
    }
  }, [pathname, hash, navigationType]);

  const accountLink = (
    <LinkButton to="/login" size="sm" block>
      <Icon name="account" />
      {signedIn ? 'Account' : 'Sign in'}
    </LinkButton>
  );

  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className={styles.sidebar}>
        <div className={styles.brandRow}>
          <Link to="/" className={styles.brand} aria-label="Krishi Mandi dashboard">
            <span className={styles.brandMark}><Icon name="sprout" /></span>
            <span>
              <strong className={styles.brandName}>Krishi Mandi</strong>
              <span className={styles.brandDetail}>Farm planning</span>
            </span>
          </Link>
          <div className={styles.mobileAccount}>{accountLink}</div>
        </div>

        <nav className={styles.nav} aria-label="Primary">
          {NAV_ITEMS.map(({ to, label, icon, ...options }) => (
            <NavLink
              key={to}
              to={to}
              {...options}
              className={({ isActive }) =>
                isActive ? styles.navLink + ' ' + styles.navLinkActive : styles.navLink
              }
            >
              <Icon name={icon} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className={styles.desktopAccount}>{accountLink}</div>
      </header>

      <div className={styles.workspace}>
        <main className={styles.main} id="main-content" tabIndex={-1}>
          <div className={styles.route} key={pathname}>{children}</div>
        </main>

        <footer className={styles.footer}>
          <Disclaimer />
          <Link to="/data-sources" className={styles.footerLink}>
            About the data <Icon name="arrow" />
          </Link>
        </footer>
      </div>
    </div>
  );
}

