import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/TopNav';
import { StepNumber } from '@/components/StepBits';
import { Alert, Badge, Button, Card, CardHeader, ConfirmDialog, Icon } from '@/components/ui';
import { FEATURE_GROUPS, type Feature, type FeatureGroup } from '@/domain/catalog/features';
import { STEP_BY_ID } from '@/domain/catalog/steps';
import { deriveSteps, droppedSteps, hasOnboardingData, isSetupComplete, suggestedOrder } from '@/domain/logic/derive';
import type { StepId } from '@/domain/types';
import { useOnboarding } from '@/store/onboarding';
import { toast } from '@/store/toast';

/** Features that only need the core steps (1–4) are always included and cannot be toggled. */
const isCoreOnly = (f: Feature) => f.steps.length === 0;

export function FeaturePickerPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const data = useOnboarding();
  const firstTime = !data.featuresConfirmedAt;
  const selected = data.selectedFeatureIds;
  const derived = deriveSteps(selected);
  // A completed setup is frozen: features can be added (reopening the setup) but not removed.
  const setupComplete = isSetupComplete(data);
  const [expanded, setExpanded] = useState<number[]>(FEATURE_GROUPS.map((g) => g.id));
  const [pending, setPending] = useState<{ next: number[]; dropped: StepId[] } | null>(null);

  const apply = (next: number[]) => {
    if (setupComplete && selected.some((id) => !next.includes(id))) {
      toast.error(t('Setup is complete: features can be added, not removed.'));
      return;
    }
    const dropped = droppedSteps(selected, next);
    const blocked = dropped.filter((d) => data.stepState[d].completedAt);
    if (blocked.length) {
      toast.error(
        t("Can't remove: it would drop completed step(s) {{steps}}.", {
          steps: blocked.map((b) => STEP_BY_ID[b].title).join(', '),
        }),
      );
      return;
    }
    if (dropped.some((d) => hasOnboardingData(data, d))) {
      setPending({ next, dropped });
      return;
    }
    commit(next);
  };

  const commit = (next: number[]) => {
    const res = data.setSelection(next);
    if (!res.ok) toast.error(res.error);
  };

  const confirm = () => {
    const res = data.confirmFeatures();
    if (!res.ok) {
      toast.error(t(res.error));
      return;
    }
    toast.success(t('Feature selection confirmed.'));
    navigate('/');
  };

  /** Removing this feature (alone) would drop a completed step, or the setup is complete. */
  const lockedOn = (ids: number[]) => {
    if (setupComplete) return true;
    const next = selected.filter((x) => !ids.includes(x));
    return droppedSteps(selected, next).some((d) => data.stepState[d].completedAt);
  };

  const toggleFeature = (id: number) =>
    apply(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  const toggleGroup = (g: FeatureGroup) => {
    const ids = g.features.filter((f) => !isCoreOnly(f)).map((f) => f.id);
    const all = ids.every((id) => selected.includes(id));
    apply(all ? selected.filter((x) => !ids.includes(x)) : [...new Set([...selected, ...ids])]);
    // Selecting the whole group collapses it: nothing left to pick inside.
    if (!all) setExpanded((e) => e.filter((x) => x !== g.id));
  };

  return (
    <>
      <PageHeader
        title={t('Choose features')}
        description={t(
          'Select the features your company will use. Each feature may need setup steps. You can change this at any time.',
        )}
        actions={
          <Button icon="check" disabled={!selected.length} onClick={confirm}>
            {t('Confirm')}
          </Button>
        }
      />
      {firstTime && (
        <div className="mb-6">
          <Alert tone="info" title={t('Confirm your features to continue')}>
            {t(
              'Pick at least one feature and press Confirm. You will then see the dashboard with your setup steps.',
            )}
          </Alert>
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          {FEATURE_GROUPS.map((g) => {
            const ids = g.features.filter((f) => !isCoreOnly(f)).map((f) => f.id);
            const count = ids.filter((id) => selected.includes(id)).length;
            const included = g.features.length - ids.length + count;
            // Groups made only of always-included features have nothing to pick: no children, no collapse.
            const fixed = !ids.length;
            const open = !fixed && expanded.includes(g.id);
            if (fixed)
              return (
                <Card key={g.id}>
                  <div className="flex items-center gap-3 px-5 py-4">
                    <Icon name="lock" className="h-4 w-4 text-gs-component" />
                    <span className="flex flex-1 items-center justify-between">
                      <span>
                        <span className="block font-semibold text-secondary">{t(g.name)}</span>
                        <span className="block text-sm text-gs-medium">{t(g.description)}</span>
                      </span>
                      <Badge tone="primary">{t('Always included')}</Badge>
                    </span>
                  </div>
                </Card>
              );
            return (
              <Card key={g.id}>
                <div className="flex items-center gap-3 px-5 py-4">
                  <GroupCheckbox
                    checked={count === ids.length}
                    indeterminate={count > 0 && count < ids.length}
                    disabled={count === ids.length && lockedOn(ids)}
                    onChange={() => toggleGroup(g)}
                    label={g.name}
                  />
                  <button
                    type="button"
                    className="flex flex-1 items-center justify-between text-left"
                    onClick={() => setExpanded((e) => (open ? e.filter((x) => x !== g.id) : [...e, g.id]))}
                    aria-expanded={open}
                  >
                    <span>
                      <span className="block font-semibold text-secondary">{t(g.name)}</span>
                      <span className="block text-sm text-gs-medium">{t(g.description)}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <Badge tone={included ? 'primary' : 'neutral'}>
                        {included}/{g.features.length}
                      </Badge>
                      <Icon
                        name={open ? 'chevronDown' : 'chevronRight'}
                        className="h-4 w-4 text-gs-component"
                      />
                    </span>
                  </button>
                </div>
                {open && (
                  <ul className="divide-y divide-gs-lightest border-t border-gs-lightest">
                    {/* Always-included features first, optional ones last. */}
                    {[...g.features.filter(isCoreOnly), ...g.features.filter((f) => !isCoreOnly(f))].map(
                      (f) => {
                        if (isCoreOnly(f)) {
                          return (
                            <li key={f.id}>
                              <div className="flex items-center gap-3 px-5 py-3 pl-12">
                                <Icon name="lock" className="h-4 w-4 text-gs-component" />
                                <span className="flex flex-1 flex-wrap items-center gap-2 text-sm font-medium text-secondary">
                                  {t(f.name)}
                                  <Badge tone="primary">{t('Always included')}</Badge>
                                </span>
                              </div>
                            </li>
                          );
                        }
                        const on = selected.includes(f.id);
                        const locked = on && lockedOn([f.id]);
                        return (
                          <li key={f.id}>
                            <label
                              className={clsx(
                                'flex items-start gap-3 px-5 py-3 pl-12',
                                locked ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-gs-bg',
                              )}
                              title={
                                locked
                                  ? setupComplete
                                    ? t('Setup is complete: features can be added, not removed.')
                                    : t('A step this feature needs is already completed.')
                                  : undefined
                              }
                            >
                              <input
                                type="checkbox"
                                className="mt-1 h-4 w-4 accent-primary"
                                checked={on}
                                disabled={locked}
                                onChange={() => toggleFeature(f.id)}
                              />
                              <span className="flex-1">
                                <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-secondary">
                                  {t(f.name)}
                                  <Badge>{t('Optional')}</Badge>
                                  {locked && <Badge icon="lock">{t('Locked')}</Badge>}
                                </span>
                                <span className="block text-sm text-gs-medium">{t(f.description)}</span>
                              </span>
                            </label>
                          </li>
                        );
                      },
                    )}
                  </ul>
                )}
              </Card>
            );
          })}
          <p className="text-xs text-gs-component">
            {t(
              'Not offered here: authentication (always on), feature-flagged features (incident reports, chat, rating-scale editing), report cards, integrations, billing, public API and platform administration.',
            )}
          </p>
        </div>

        <aside>
          <Card className="sticky top-24">
            <CardHeader
              title={t('Setup steps required')}
            />
            <ul className="flex flex-col gap-2 p-4">
              {suggestedOrder(derived).map((s, i) => (
                <li key={s} className="flex items-center gap-3 text-sm">
                  <StepNumber number={String(i + 1)} />
                  <span className="flex-1 text-secondary">{t(STEP_BY_ID[s].title)}</span>
                  {STEP_BY_ID[s].core && <Badge>{t('Core')}</Badge>}
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        open={!!pending}
        title={t('Remove steps?')}
        danger
        confirmLabel={t('Remove')}
        message={
          <>
            <p>
              {t('This change drops these steps. Their onboarding data will be discarded:')}
            </p>
            <ul className="mt-2 list-disc pl-5">
              {pending?.dropped.map((d) => (
                <li key={d}>
                  {STEP_BY_ID[d].number}. {t(STEP_BY_ID[d].title)}
                </li>
              ))}
            </ul>
          </>
        }
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) commit(pending.next);
          setPending(null);
        }}
      />
    </>
  );
}

function GroupCheckbox({
  checked,
  indeterminate,
  disabled,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate: boolean;
  disabled?: boolean;
  onChange: () => void;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={`Select all in ${label}`}
      className="h-4 w-4 accent-primary"
      checked={checked}
      disabled={disabled}
      onChange={onChange}
    />
  );
}
