import { scoreLabel } from '../../lib/analysisPresentation';
import type { CropSuitabilityDto } from '../../lib/farmProfileApi';
import { StateMessage } from '../ui/StateMessage';
import { StatusBadge } from '../ui/StatusBadge';
import styles from './ProfileAnalysisView.module.css';

export type CropSuggestionListProps = {
  /** The ranked suggestions and the method behind them. */
  suggestions: CropSuitabilityDto;
};

/**
 * The ranked crop suggestions (PRD FR-06).
 *
 * Every suggestion shows why it was made, which inputs matched, and which
 * details were missing. A crop that was left out is listed with its reason,
 * so an empty shortlist is never a mystery.
 */
export function CropSuggestionList({ suggestions }: CropSuggestionListProps) {
  if (suggestions.suggestions.length === 0) {
    return (
      <div className={styles.section}>
        <StateMessage
          kind="empty"
          title="No crop in the rule set matched this profile"
          detail="That is not a verdict on your farm. The reasons each crop was left out are listed below."
        />
        {suggestions.notRecommended.length > 0 ? (
          <ul className={styles.excluded}>
            {suggestions.notRecommended.map((item) => (
              <li key={item.crop.slug}>
                <strong>{item.crop.name}</strong>: {item.reason}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  }

  return (
    <div className={styles.section}>
      <ol className={styles.list}>
        {suggestions.suggestions.map((suggestion) => (
          <li key={suggestion.crop.slug} className={styles.item}>
            <div className={styles.itemHeader}>
              <span className={styles.rank} aria-label={'Rank ' + suggestion.rank}>#{suggestion.rank}</span>
              <h4 className={styles.name}>{suggestion.crop.name}</h4>
            </div>
            <div className={styles.itemBadges}>
              <StatusBadge confidence={suggestion.confidence} />
              {suggestion.isCurrentCrop ? <span className={styles.flag}>Your current crop</span> : null}
            </div>

            <div className={styles.score}>
              <p>{scoreLabel(suggestion.score)}</p>
              <meter value={suggestion.score} min={0} max={100} aria-hidden="true" />
            </div>

            {suggestion.matchedCriteria.length > 0 ? (
              <div className={styles.reasons}>
                <p>Why it matches</p>
                <ul>
                  {suggestion.matchedCriteria.map((criterion) => <li key={criterion}>{criterion}</li>)}
                </ul>
              </div>
            ) : null}

            <details className={styles.criteria}>
              <summary className={styles.criteriaSummary}>Rule details</summary>
              <div className={styles.criteriaBody}>
                <p className={styles.explanation}>{suggestion.explanation}</p>
                <p className={styles.guidance}>{suggestion.guidance}</p>
                {suggestion.missingInformation.length > 0 ? (
                  <ul className={styles.criteriaList} aria-label="Missing information">
                    {suggestion.missingInformation.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
                <p className={styles.ruleNote}>Rule set {suggestion.rule.version} · source {suggestion.rule.source}</p>
              </div>
            </details>
          </li>
        ))}
      </ol>

      {suggestions.missingInformation.length > 0 ? (
        <ul className={styles.caveats}>
          {suggestions.missingInformation.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}

      <p className={styles.method}>
        <StatusBadge status={suggestions.ruleDataStatus === 'DEMO' ? 'demo' : 'live'} />{' '}
        {suggestions.method}
      </p>
    </div>
  );
}
