import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import fieldPhoto from '../../assets/harvest-field.webp';
import { Icon } from '../ui/Icon';
import styles from './DashboardHero.module.css';

export function DashboardHero() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let frame: number | null = null;

    const updateParallax = () => {
      frame = null;
      const offset = Math.min(16, Math.max(0, -hero.getBoundingClientRect().top * 0.12));
      hero.style.setProperty('--hero-shift', offset + 'px');
    };

    function scheduleParallax() {
      if (frame === null) frame = window.requestAnimationFrame(updateParallax);
    }

    const stopParallax = () => {
      window.removeEventListener('scroll', scheduleParallax);
      window.removeEventListener('resize', scheduleParallax);
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      hero.style.removeProperty('--hero-shift');
    };

    function syncMotionPreference() {
      stopParallax();
      if (motion.matches) {
        window.addEventListener('scroll', scheduleParallax, { passive: true });
        window.addEventListener('resize', scheduleParallax);
        scheduleParallax();
      }
    }

    syncMotionPreference();
    motion.addEventListener('change', syncMotionPreference);
    return () => {
      motion.removeEventListener('change', syncMotionPreference);
      stopParallax();
    };
  }, []);

  return (
    <section className={styles.hero} ref={heroRef} aria-labelledby="dashboard-title">
      <img
        className={styles.photo}
        src={fieldPhoto}
        alt=""
        width={1672}
        height={941}
        fetchPriority="high"
      />
      <div className={styles.content}>
        <h1 id="dashboard-title">Plan your next <em>harvest.</em></h1>
        <p>Find crops that suit your farm and compare prices across mandis.</p>
        <div className={styles.actions}>
          <Link to="/#farm-profile" className={styles.primary}>
            Set up farm profile <Icon name="down" />
          </Link>
          <Link to="/mandi-prices" className={styles.secondary}>
            Explore mandi prices <Icon name="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}

