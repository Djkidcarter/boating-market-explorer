import React from 'react';

export type WizardStep = 1 | 2 | 3 | 4;

interface StepDefinition {
  step: WizardStep;
  label: string;
}

const STEPS: StepDefinition[] = [
  { step: 1, label: 'Vessel Profile' },
  { step: 2, label: 'Top 3 Markets' },
  { step: 3, label: 'Country Data' },
  { step: 4, label: 'Local Partners' },
];

interface TopNavBarProps {
  currentStep: WizardStep;
  hasSavedProfile: boolean;
  onSelectStep: (step: WizardStep) => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  currentStep,
  hasSavedProfile,
  onSelectStep,
}) => {
  return (
    <header className="top-bar">
      <div className="top-bar-inner">
        <button
          type="button"
          className="brand-wordmark-btn"
          onClick={() => onSelectStep(1)}
          aria-label="Boating Market Explorer — return to Vessel Profile"
        >
          <img
            src="/boating-finland-logo.png"
            alt="Boating Finland"
            className="brand-partner-logo"
          />
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-title">Boating Market Explorer</span>
        </button>

        <nav className="step-nav" aria-label="Export explorer steps">
          {STEPS.map(({ step, label }) => {
            const isActive = currentStep === step;
            const isLocked = step > 1 && !hasSavedProfile;

            return (
              <button
                key={step}
                type="button"
                className={`step-nav-item ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'step' : undefined}
                disabled={isLocked}
                onClick={() => onSelectStep(step)}
              >
                <span className="tabular">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
