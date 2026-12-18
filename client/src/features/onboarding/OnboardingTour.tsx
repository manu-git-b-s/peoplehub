import { useState } from "react";

export function OnboardingTour({
  onSkip,
  onComplete,
}: {
  onSkip: () => void;
  onComplete: () => Promise<void>;
}) {
  const steps = [
    {
      title: "Welcome to PeopleHub",
      description:
        "Your people operations workspace brings employee information and daily HR work together.",
    },
    {
      title: "Find your way around",
      description:
        "Use the navigation on the left to open employee, attendance, leave, and administration areas.",
    },
    {
      title: "Make the workspace yours",
      description:
        "Switch between light and dark mode, then choose a preset or custom theme color in Settings.",
    },
  ];
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function complete() {
    setSaving(true);
    setError("");
    try {
      await onComplete();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your tour completion.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop tour-backdrop">
      <section
        className="tour-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-description"
      >
        <div
          className="tour-progress"
          aria-label={`Step ${step + 1} of ${steps.length}`}
        >
          {steps.map((tourStep, index) => (
            <span
              key={tourStep.title}
              className={index <= step ? "active" : ""}
            />
          ))}
        </div>
        <span className="tour-step-label">
          Step {step + 1} of {steps.length}
        </span>
        <h2 id="tour-title">{steps[step].title}</h2>
        <p id="tour-description">{steps[step].description}</p>
        {error && (
          <p className="alert error" role="alert">
            {error}
          </p>
        )}
        <div className="tour-actions">
          <button type="button" onClick={onSkip} disabled={saving}>
            Skip tour
          </button>
          <div>
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((current) => current - 1)}
                disabled={saving}
              >
                Back
              </button>
            )}
            {step < steps.length - 1 ? (
              <button
                type="button"
                className="primary"
                onClick={() => setStep((current) => current + 1)}
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                className="primary"
                onClick={complete}
                disabled={saving}
              >
                {saving ? "Saving..." : "Finish tour"}
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
