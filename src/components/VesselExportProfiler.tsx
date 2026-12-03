import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  PROFILER_QUESTIONS,
  type ProfilerAnswers,
  type ProfilerQuestionId,
} from '../data/marketData';

interface VesselExportProfilerProps {
  answers: ProfilerAnswers;
  onChangeAnswer: <K extends ProfilerQuestionId>(
    questionId: K,
    value: ProfilerAnswers[K]
  ) => void;
  onSubmit: () => void;
}

export const VesselExportProfiler: React.FC<VesselExportProfilerProps> = ({
  answers,
  onChangeAnswer,
  onSubmit,
}) => {
  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <div className="profiler-page">
      <section className="hero-banner" aria-label="Vessel export profiler introduction">
        <img
          src="/finnish-boat-hero.jpg"
          alt="Finnish aluminum cabin boat cruising past a rocky Nordic pine shoreline"
          className="hero-banner-image"
        />
        <div className="hero-banner-scrim" aria-hidden="true" />
        <div className="hero-banner-inner">
          <h1 className="hero-banner-heading">
            Identify your top international boat markets
          </h1>
          <p className="hero-banner-subtitle">
            Answer four questions about your vessels to rank export demand, homologation rules, and vetted dealer networks.
          </p>
        </div>
      </section>

      <div className="profiler-canvas">
        <div className="profiler-container">
          <form className="profiler-card" onSubmit={handleFormSubmit} noValidate>
            {PROFILER_QUESTIONS.map((question, index) => {
              const selectedValue = answers[question.id];
              const selectedOption = question.options.find(
                (opt) => opt.value === selectedValue
              );

              return (
                <fieldset key={question.id} className="profiler-section">
                  <div className="profiler-question-head">
                    <legend className="profiler-question-title">
                      <span className="profiler-question-num tabular">{index + 1}.</span>{' '}
                      {question.title}
                    </legend>
                    <p className="profiler-question-help">{question.helperText}</p>
                  </div>

                  <div
                    className="option-pill-group"
                    role="radiogroup"
                    aria-label={question.title}
                  >
                    {question.options.map((option) => {
                      const isSelected = selectedValue === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className={`option-pill ${isSelected ? 'is-selected' : ''}`}
                          onClick={() =>
                            onChangeAnswer(
                              question.id,
                              option.value as ProfilerAnswers[typeof question.id]
                            )
                          }
                        >
                          {isSelected && (
                            <Check
                              size={14}
                              strokeWidth={2}
                              className="option-pill-check"
                              aria-hidden="true"
                            />
                          )}
                          <span>{option.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption && (
                    <p className="profiler-selected-note">{selectedOption.description}</p>
                  )}
                </fieldset>
              );
            })}

            <div className="profiler-footer">
              <span className="profiler-status tabular">
                4 of 4 criteria configured · Finnish boatbuilding export model
              </span>
              <button type="submit" className="btn-primary btn-cta">
                Find Top 3 Markets
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
