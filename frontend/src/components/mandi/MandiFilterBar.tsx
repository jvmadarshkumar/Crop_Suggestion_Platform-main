import { useId, useState } from 'react';

import { formatObservationDate } from '../../lib/dateFormatting';
import type { DashboardFilters } from '../../lib/useMandiDashboard';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { DateField, SelectField, TextField } from '../ui/FormField';
import styles from './MandiFilterBar.module.css';

/**
 * The filter bar of the price dashboard.
 *
 * The dropdowns apply as soon as they change. The crop field is free text,
 * because a data source may publish a commodity this project does not know
 * yet, so it is only applied once the farmer finishes typing it. That keeps
 * one request per finished value instead of one per keystroke.
 */

export type MandiFilterBarProps = {
  values: DashboardFilters;
  resolvedCrop: string;
  onChange: (next: DashboardFilters) => void;
  /** The crops the platform knows about. */
  cropOptions: Array<{ slug: string; name: string }>;
  stateOptions: string[];
  districtOptions: string[];
  marketOptions: Array<{ slug: string; name: string }>;
  onReset: () => void;
};

export function MandiFilterBar({
  values,
  resolvedCrop,
  onChange,
  cropOptions,
  stateOptions,
  districtOptions,
  marketOptions,
  onReset,
}: MandiFilterBarProps) {
  const cropListId = useId();
  const [cropDraft, setCropDraft] = useState(values.crop);
  const [lastAppliedCrop, setLastAppliedCrop] = useState(values.crop);

  // The applied crop can change from outside this field, for example when
  // the filters are cleared. The draft follows it during the render rather
  // than from an effect, so the field never shows a stale value.
  if (values.crop !== lastAppliedCrop) {
    setLastAppliedCrop(values.crop);
    setCropDraft(values.crop);
  }

  function commitCrop() {
    const next = cropDraft.trim();
    if (next === values.crop) return;
    onChange({ ...values, crop: next });
  }

  const activeFilters = ([
    ['crop', 'Crop', cropOptions.find((crop) => crop.slug === resolvedCrop)?.name || values.crop],
    ['state', 'State', values.state],
    ['district', 'District', values.district],
    ['market', 'Market', marketOptions.find((market) => market.slug === values.market)?.name || values.market],
    ['from', 'From', values.from ? formatObservationDate(values.from) : ''],
    ['to', 'Until', values.to ? formatObservationDate(values.to) : ''],
  ] as const).filter(([key]) => values[key].trim() !== '');

  return (
    <form
      className={styles.form}
      aria-label="Filter mandi prices"
      onSubmit={(event) => {
        event.preventDefault();
        commitCrop();
      }}
    >
      {cropOptions.length > 0 ? (
        <div className={styles.quickCrops} role="group" aria-label="Quick crop filters">
          <span className={styles.quickLabel} aria-hidden="true">Quick crops</span>
          {cropOptions.slice(0, 6).map((crop) => (
            <Chip
              key={crop.slug}
              pressed={resolvedCrop === crop.slug}
              onClick={() => onChange({ ...values, crop: crop.name })}
            >
              {crop.name}
            </Chip>
          ))}
        </div>
      ) : null}

      <div className={styles.grid}>
        <TextField
          label="Crop or commodity"
          hint="Type a crop, or pick one from the list."
          value={cropDraft}
          onChange={setCropDraft}
          onCommit={commitCrop}
          list={cropListId}
          placeholder="Wheat"
        />

        <SelectField
          label="State"
          value={values.state}
          options={stateOptions.map((state) => ({ value: state, label: state }))}
          onChange={(state) => onChange({ ...values, state })}
          placeholder="All states"
        />

        <SelectField
          label="District"
          value={values.district}
          options={districtOptions.map((district) => ({
            value: district,
            label: district,
          }))}
          onChange={(district) => onChange({ ...values, district })}
          placeholder="All districts"
        />

        <SelectField
          label="Market"
          value={values.market}
          options={marketOptions.map((market) => ({
            value: market.slug,
            label: market.name,
          }))}
          onChange={(market) => onChange({ ...values, market })}
          placeholder="All markets"
        />

        <DateField
          label="Observed from"
          value={values.from}
          onChange={(from) => onChange({ ...values, from })}
          max={values.to || undefined}
        />

        <DateField
          label="Observed until"
          value={values.to}
          onChange={(to) => onChange({ ...values, to })}
          min={values.from || undefined}
        />
      </div>

      <datalist id={cropListId}>
        {cropOptions.map((option) => (
          <option key={option.slug} value={option.name} />
        ))}
      </datalist>

      <div className={styles.actions}>
        {activeFilters.length > 0 ? (
          <div className={styles.activeFilters} role="group" aria-label="Active filters">
            {activeFilters.map(([key, label, value]) => (
              <Chip
                key={key}
                aria-label={'Remove ' + label.toLowerCase() + ' filter for ' + value}
                onClick={() => onChange({ ...values, [key]: '' })}
              >
                {label} · {value} <span aria-hidden="true">×</span>
              </Chip>
            ))}
          </div>
        ) : (
          <p className={styles.summary}>Showing all recorded prices.</p>
        )}
        <Button variant="ghost" size="sm" onClick={onReset}>
          Clear filters
        </Button>
      </div>
    </form>
  );
}
