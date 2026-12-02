import { PageHeader } from '../components/layout/PageHeader';
import { LinkButton } from '../components/ui/Button';
import styles from './pages.module.css';

export function NotFoundPage() {
  return (
    <div className={styles.stack}>
      <PageHeader icon="info" title="Page not found" description="This address doesn’t match a page in Krishi Mandi." />
      <div>
        <LinkButton to="/">Back to dashboard</LinkButton>
      </div>
    </div>
  );
}

