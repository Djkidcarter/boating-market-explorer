import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Send } from 'lucide-react';
import type { ProfilerAnswers, RankedMarketResult } from '../data/marketData';
import {
  SUGGESTED_ADVISOR_QUESTIONS,
  buildInitialAdvisorMessage,
  formatEurMarketSize,
  formatHomologationStandard,
  generateAdvisorReply,
} from '../utils/advisorResponses';

interface CountryDeepDivePageProps {
  answers: ProfilerAnswers;
  topThreeMarkets: RankedMarketResult[];
  activeCountry: RankedMarketResult;
  onSelectCountry: (marketId: string) => void;
  onBackToTopThree: () => void;
  onViewLocalPartners: () => void;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

export const CountryDeepDivePage: React.FC<CountryDeepDivePageProps> = ({
  answers,
  topThreeMarkets,
  activeCountry,
  onSelectCountry,
  onBackToTopThree,
  onViewLocalPartners,
}) => {
  const { market, rank } = activeCountry;
  const standardLabel = formatHomologationStandard(market.homologationFramework);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: `init-${market.id}`,
      role: 'assistant',
      text: buildInitialAdvisorMessage(activeCountry, answers),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([
      {
        id: `init-${market.id}-${answers.hullMaterial}-${answers.vesselLength}-${answers.propulsionSystem}-${answers.exportPriority}`,
        role: 'assistant',
        text: buildInitialAdvisorMessage(activeCountry, answers),
      },
    ]);
    setInputValue('');
  }, [activeCountry, answers, market.id]);

  useEffect(() => {
    if (messages.length > 1) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages.length]);

  const submitQuestion = (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;

    const now = Date.now();
    const userMsg: ChatMessage = {
      id: `u-${now}`,
      role: 'user',
      text: trimmed,
    };
    const replyMsg: ChatMessage = {
      id: `a-${now + 1}`,
      role: 'assistant',
      text: generateAdvisorReply(trimmed, activeCountry, answers),
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInputValue('');
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitQuestion(inputValue);
  };

  return (
    <div className="deep-dive-page">
      <div className="country-switcher-bar" role="region" aria-label="Switch between Top 3 markets">
        <div className="country-switcher-pills" role="tablist" aria-label="Top 3 shortlisted markets">
          {topThreeMarkets.map((item) => {
            const isSelected = item.market.id === market.id;
            return (
              <button
                key={item.market.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`country-pill ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onSelectCountry(item.market.id)}
              >
                <span className="country-pill-rank tabular">Rank #{item.rank}</span>
                <span>{item.market.name}</span>
              </button>
            );
          })}
        </div>

        <button type="button" className="btn-link" onClick={onBackToTopThree}>
          <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
          Back to Top 3 Markets
        </button>
      </div>

      <div className="page-two-header">
        <h1 className="profiler-heading">
          {market.name} market intelligence
        </h1>
        <p className="profiler-subtitle">
          Rank #{rank} match for {answers.hullMaterial}, {answers.vesselLength}, {answers.propulsionSystem} · {market.region} · {standardLabel}
        </p>
      </div>

      <div className="deep-dive-grid">
        {/* Left Column (65%): In-Depth Country Data */}
        <div className="deep-dive-main">
          {/* 1. Key Metrics Row: Three flat #FFFFFF stat boxes */}
          <section className="stat-boxes-row" aria-label="Key market metrics">
            <div className="stat-box">
              <span className="kpi-label">Addressable market size</span>
              <span className="kpi-value tabular">
                {formatEurMarketSize(market.addressableMarketEurMillions)}
              </span>
              <span className="kpi-detail tabular">
                +{market.annualGrowthPercent.toFixed(1)}% annual growth
              </span>
            </div>

            <div className="stat-box">
              <span className="kpi-label">Import tariff rate</span>
              <span className="kpi-value tabular">
                {market.tariffRatePercent.toFixed(1)}%
              </span>
              <span className="kpi-detail tabular">
                {market.vatOrSalesTaxPercent.toFixed(1)}% {market.vatLabel}
              </span>
            </div>

            <div className="stat-box">
              <span className="kpi-label">Estimated homologation lead time</span>
              <span className="kpi-value tabular">
                {market.estimatedEntryWeeks} {market.estimatedEntryWeeks === 1 ? 'week' : 'weeks'}
              </span>
              <span className="kpi-detail tabular">
                {market.shippingTransitDaysFromFinland} days sea transit from Finland
              </span>
            </div>
          </section>

          {/* 2. Homologation & Compliance Table */}
          <section
            className="surface"
            style={{ borderRadius: '8px' }}
            aria-label="Homologation and compliance table"
          >
            <div className="surface-header">
              <div>
                <h2 className="section-title">Homologation and compliance</h2>
                <p className="section-subtitle">
                  Mandatory framework: {standardLabel}
                </p>
              </div>
              <span className="rank-badge tabular">
                {market.regulatoryChecklist.length} mandatory requirements
              </span>
            </div>

            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Mandatory standard and technical requirement</th>
                    <th>Certification body</th>
                    <th className="num">Lead time</th>
                  </tr>
                </thead>
                <tbody>
                  {market.regulatoryChecklist.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 500, color: 'var(--ink-primary)' }}>
                          {item.requirement}
                        </div>
                        <div
                          style={{
                            marginTop: '4px',
                            fontSize: '12px',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          {item.notes}
                        </div>
                      </td>
                      <td style={{ color: 'var(--ink-primary)', whiteSpace: 'nowrap' }}>
                        {item.authority}
                      </td>
                      <td className="num">
                        {item.typicalLeadWeeks}{' '}
                        {item.typicalLeadWeeks === 1 ? 'week' : 'weeks'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              className="surface-section"
              style={{ borderTop: '1px solid var(--border-hairline)', padding: '14px 24px' }}
            >
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' }}>
                <strong style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>
                  Tariff and customs note:{' '}
                </strong>
                {market.tariffNotes}
              </p>
            </div>
          </section>

          {/* 3. Market Demand & Buyer Preferences */}
          <section
            className="surface"
            style={{ borderRadius: '8px' }}
            aria-label="Market demand and buyer preferences"
          >
            <div className="surface-header">
              <div>
                <h2 className="section-title">Market demand and buyer preferences</h2>
                <p className="section-subtitle">{market.exportOverview}</p>
              </div>
            </div>

            <div className="surface-section">
              <ul className="demand-bullet-list">
                <li>
                  <strong className="demand-bullet-label">Preferred boat lengths: </strong>
                  {market.marketDemand.preferredBoatLengths}
                </li>
                <li>
                  <strong className="demand-bullet-label">Seasonal buying window: </strong>
                  {market.marketDemand.seasonalBuyingWindow}
                </li>
                <li>
                  <strong className="demand-bullet-label">Key boat shows: </strong>
                  {market.marketDemand.keyBoatShows}
                </li>
                <li>
                  <strong className="demand-bullet-label">Regional distribution norms: </strong>
                  {market.marketDemand.regionalDistributionNorms}
                </li>
                <li>
                  <strong className="demand-bullet-label">Finnish yard fit: </strong>
                  {market.finnishBrandFit}
                </li>
              </ul>
            </div>
          </section>

          {/* 4. Bottom Action Bar */}
          <div className="deep-dive-action-bar">
            <div className="deep-dive-action-copy">
              <span style={{ fontWeight: 600, color: 'var(--brand-navy)' }}>
                Ready to connect with distributors in {market.name}?
              </span>
              <span style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
                <span className="tabular">{market.dealers.length}</span> vetted local marine dealers and importers profiled for {market.name}.
              </span>
            </div>
            <button
              type="button"
              className="btn-primary btn-cta"
              onClick={onViewLocalPartners}
            >
              View Local Dealers & Partners
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right Column (35%): Sticky AI Market Advisor Chatbot */}
        <aside
          className="advisor-panel"
          aria-label="Export Intelligence Assistant"
        >
          <div className="advisor-header">
            <h2 className="section-title">Export Intelligence Assistant</h2>
            <p className="section-subtitle">
              Context-aware guidance for {market.name} ({market.isoCode}) · {answers.vesselLength} {answers.hullMaterial}
            </p>
          </div>

          <div className="advisor-thread" role="log" aria-live="polite" aria-label="Assistant conversation">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`advisor-message ${msg.role === 'user' ? 'is-user' : 'is-assistant'}`}
              >
                <div className="advisor-message-sender">
                  {msg.role === 'user' ? 'You' : 'Export Intelligence Assistant'}
                </div>
                <div className="advisor-message-body tabular">{msg.text}</div>
              </div>
            ))}
            <div ref={threadEndRef} />
          </div>

          <div className="advisor-suggestions">
            <span className="advisor-suggestions-label">Suggested questions</span>
            <div className="advisor-chip-list">
              {SUGGESTED_ADVISOR_QUESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="advisor-chip"
                  onClick={() => submitQuestion(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form className="advisor-input-bar" onSubmit={handleFormSubmit}>
            <input
              type="text"
              className="text-input advisor-input"
              placeholder={`Ask about ${market.name} duties, compliance, or dealers...`}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              aria-label={`Ask Export Intelligence Assistant about ${market.name}`}
            />
            <button
              type="submit"
              className="btn-primary advisor-send-btn"
              disabled={!inputValue.trim()}
              aria-label="Send question"
            >
              <Send size={14} strokeWidth={1.75} aria-hidden="true" />
              Send
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};
