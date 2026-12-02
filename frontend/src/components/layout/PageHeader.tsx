import type { ReactNode } from 'react';

import { Icon, type IconName } from '../ui/Icon';
import styles from './PageHeader.module.css';

type PageHeaderProps = {
  icon: IconName;
  title: string;
  description: string;
  aside?: ReactNode;
};

export function PageHeader({ icon, title, description, aside }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <span className={styles.icon}><Icon name={icon} /></span>
      <div className={styles.copy}>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {aside ? <div className={styles.aside}>{aside}</div> : null}
    </header>
  );
}

