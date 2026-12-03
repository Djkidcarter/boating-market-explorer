import React, { useMemo, useState } from 'react';
import {
  TARGET_EXPORT_MARKETS,
  getTopThreeMarkets,
  type ProfilerAnswers,
  type ProfilerQuestionId,
} from './data/marketData';
import { TopNavBar, type WizardStep } from './components/TopNavBar';
import { VesselExportProfiler } from './components/VesselExportProfiler';
import { TopThreeMarketsPage } from './components/TopThreeMarketsPage';
import { CountryDeepDivePage } from './components/CountryDeepDivePage';
import { LocalPartnersPage } from './components/LocalPartnersPage';

const STORAGE_KEY = 'boating-market-explorer:profiler-answers';

const DEFAULT_ANSWERS: ProfilerAnswers = {
  hullMaterial: 'Aluminum',
  vesselLength: '7m–10m',
  propulsionSystem: 'Outboard Gas',
  exportPriority: 'Fastest Regulatory Entry',
};

function loadInitialState(): { answers: ProfilerAnswers; hasSaved: boolean } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { answers: DEFAULT_ANSWERS, hasSaved: false };
    }
    const parsed = JSON.parse(raw) as Partial<ProfilerAnswers>;
    if (
      parsed.hullMaterial &&
      parsed.vesselLength &&
      parsed.propulsionSystem &&
      parsed.exportPriority
    ) {
      return {
        answers: {
          hullMaterial: parsed.hullMaterial,
          vesselLength: parsed.vesselLength,
          propulsionSystem: parsed.propulsionSystem,
          exportPriority: parsed.exportPriority,
        },
        hasSaved: true,
      };
    }
  } catch {
    // Ignore storage read errors and fall back to defaults
  }
  return { answers: DEFAULT_ANSWERS, hasSaved: false };
}

export const App: React.FC = () => {
  const initial = useMemo(() => loadInitialState(), []);
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [answers, setAnswers] = useState<ProfilerAnswers>(initial.answers);
  const [hasSavedProfile, setHasSavedProfile] = useState<boolean>(initial.hasSaved);
  const [selectedMarketId, setSelectedMarketId] = useState<string | null>(null);

  const topThreeMarkets = useMemo(() => getTopThreeMarkets(answers), [answers]);

  const activeCountryResult = useMemo(() => {
    if (selectedMarketId) {
      const match = topThreeMarkets.find((item) => item.market.id === selectedMarketId);
      if (match) return match;
    }
    return topThreeMarkets[0];
  }, [selectedMarketId, topThreeMarkets]);

  const activePartnersMarket = useMemo(() => {
    if (selectedMarketId) {
      const match = TARGET_EXPORT_MARKETS.find((m) => m.id === selectedMarketId);
      if (match) return match;
    }
    return activeCountryResult.market;
  }, [selectedMarketId, activeCountryResult]);

  const handleChangeAnswer = <K extends ProfilerQuestionId>(
    questionId: K,
    value: ProfilerAnswers[K]
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleFindTopMarkets = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // Ignore storage write errors in restricted environments
    }
    setHasSavedProfile(true);
    setSelectedMarketId(null);
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCountryDeepDive = (marketId: string) => {
    setSelectedMarketId(marketId);
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <TopNavBar
        currentStep={currentStep}
        hasSavedProfile={hasSavedProfile}
        onSelectStep={setCurrentStep}
      />

      {currentStep === 1 ? (
        <main className="page-one-main">
          <VesselExportProfiler
            answers={answers}
            onChangeAnswer={handleChangeAnswer}
            onSubmit={handleFindTopMarkets}
          />
        </main>
      ) : (
        <main className="main-content">
          {currentStep === 2 && (
            <TopThreeMarketsPage
              answers={answers}
              topThreeMarkets={topThreeMarkets}
              onChangeAnswers={() => setCurrentStep(1)}
              onOpenCountryDeepDive={handleOpenCountryDeepDive}
            />
          )}

          {currentStep === 3 && (
            <CountryDeepDivePage
              answers={answers}
              topThreeMarkets={topThreeMarkets}
              activeCountry={activeCountryResult}
              onSelectCountry={(marketId) => setSelectedMarketId(marketId)}
              onBackToTopThree={() => setCurrentStep(2)}
              onViewLocalPartners={() => {
                setSelectedMarketId(activeCountryResult.market.id);
                setCurrentStep(4);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {currentStep === 4 && (
            <LocalPartnersPage
              answers={answers}
              topThreeMarkets={topThreeMarkets}
              activeMarket={activePartnersMarket}
              onSelectCountry={(marketId) => setSelectedMarketId(marketId)}
              onBackToCountryData={() => {
                setCurrentStep(3);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </main>
      )}
    </div>
  );
};

export default App;
