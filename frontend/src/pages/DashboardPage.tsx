import { Link } from 'react-router-dom';

import { DashboardHero } from '../components/dashboard/DashboardHero';
import { DataSourceStatus } from '../components/dashboard/DataSourceStatus';
import { FarmProfileForm } from '../components/farm-profile/FarmProfileForm';
import { Icon } from '../components/ui/Icon';
import styles from './DashboardPage.module.css';

const WORKSPACE_LINKS = [
  {
    to: '/mandi-prices',
    label: 'Mandi prices',
    description: 'Compare markets and review price history.',
    icon: 'trend',
  },
  {
    to: '/crop-suggestions',
    label: 'Crop suggestions',
    description: 'See crop matches and selling insights for your farm.',
    icon: 'sprout',
  },
] as const;

export function DashboardPage() {
  return (
    <div className={styles.dashboard}>
      <header className={styles.statusRow} aria-label="Market data">
        <DataSourceStatus />
      </header>

      <DashboardHero />

      <section className={styles.instructions} aria-labelledby="how-title">
        <h2 id="how-title">How it works</h2>
        <ol className={styles.steps}>
          {['Tell us about your farm', 'See matching crops', 'Compare mandi prices'].map((step, index) => (
            <li key={step}>
              <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      <div className={styles.workspace}>
        <section
          className={styles.profile}
          id="farm-profile"
          aria-labelledby="farm-profile-title"
          tabIndex={-1}
        >
          <header className={styles.profileHeader}>
            <span className={styles.profileIcon}><Icon name="field" /></span>
            <div>
              <h2 id="farm-profile-title">Your farm profile</h2>
              <p>Get crop recommendations based on your land and season.</p>
            </div>
          </header>
          <FarmProfileForm />
        </section>

        <aside className={styles.explore} aria-labelledby="explore-title">
          <h2 id="explore-title">Explore your farm tools</h2>
          <ul className={styles.tools}>
            {WORKSPACE_LINKS.map(({ to, label, description, icon }) => (
              <li key={to}>
                <Link to={to} className={styles.tool}>
                  <span className={styles.toolIcon}><Icon name={icon} /></span>
                  <span className={styles.toolText}>
                    <strong>{label}</strong>
                    <span>{description}</span>
                  </span>
                  <Icon name="chevron" className={styles.toolArrow} />
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.privacy}>
            <span className={styles.privacyIcon}><Icon name="shield" /></span>
            <span>Your name, phone number, and precise location aren’t required.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

