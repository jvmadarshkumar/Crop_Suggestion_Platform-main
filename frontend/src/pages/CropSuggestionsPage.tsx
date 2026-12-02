import { ProfileAnalysisView } from '../components/analysis/ProfileAnalysisView';
import { PageHeader } from '../components/layout/PageHeader';
import { LinkButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Icon } from '../components/ui/Icon';
import { StateMessage } from '../components/ui/StateMessage';
import { useSavedAnalysis } from '../lib/useSavedAnalysis';
import styles from './pages.module.css';

export function CropSuggestionsPage() {
  const { data, error, hasNoProfile, loading, retry } = useSavedAnalysis();
  const profile = data?.profile;

  return (
    <div className={styles.stack}>
      <PageHeader
        icon="sprout"
        title="Crop suggestions"
        description="See which crops match your farm and what recorded mandi prices can tell you."
      />

      {loading ? (
        <StateMessage kind="loading" title="Loading your suggestions" />
      ) : error ? (
        <StateMessage
          kind="error"
          title="Your suggestions could not be loaded"
          detail={error}
          onRetry={retry}
        />
      ) : hasNoProfile || !data ? (
        <StateMessage
          kind="empty"
          title="Start with your farm profile"
          detail="Tell us where you farm and what you grow so we can find crops that suit your land and season."
        >
          <LinkButton to="/#farm-profile">
            Set up farm profile <Icon name="arrow" />
          </LinkButton>
        </StateMessage>
      ) : (
        <>
          <p className="visually-hidden" role="status">
            Your saved crop suggestions and selling insights are ready.
          </p>
          {profile ? (
            <Card
              title="Saved farm profile"
              aside={<LinkButton variant="secondary" size="sm" to="/#farm-profile">Edit profile</LinkButton>}
            >
              <ul className={styles.profileChips} aria-label="Saved farm details">
                <li><Icon name="pin" /> {profile.district}, {profile.state}</li>
                <li>{profile.soilType.toLowerCase().replaceAll('_', ' ')} soil</li>
                <li>{profile.season.toLowerCase().replaceAll('_', ' ')} season</li>
                <li>{profile.landArea.toLocaleString('en-IN')} {profile.landAreaUnit.toLowerCase()}{profile.landArea === 1 ? '' : 's'}</li>
                {profile.irrigationType ? <li>{profile.irrigationType.toLowerCase().replaceAll('_', ' ')} irrigation</li> : null}
                {profile.currentCrop ? <li>Current crop · {profile.currentCrop}</li> : null}
              </ul>
            </Card>
          ) : null}
          <Card title="Your farm analysis">
            <ProfileAnalysisView analysis={data.analysis} />
          </Card>
        </>
      )}
    </div>
  );
}

