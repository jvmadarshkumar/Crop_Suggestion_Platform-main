import { Icon } from './Icon';
import styles from './Disclaimer.module.css';

export function Disclaimer() {
  return (
    <aside className={styles.disclaimer} aria-label="Important information">
      <span className={styles.icon}><Icon name="info" /></span>
      <div>
        <strong className={styles.lead}>Please read before making decisions.</strong>
        <p>
          These estimates are informational, depend on available data, and are not
          guaranteed outcomes. Verify local conditions and official market information
          before making decisions.
        </p>
      </div>
    </aside>
  );
}

