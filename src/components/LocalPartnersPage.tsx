import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, ExternalLink } from 'lucide-react';
import {
  TARGET_EXPORT_MARKETS,
  type LocalDealerPartner,
  type PartnerType,
  type ProfilerAnswers,
  type RankedMarketResult,
  type TargetExportMarket,
  type VesselSegmentCategory,
} from '../data/marketData';
import { IntroductionModal } from './IntroductionModal';

interface LocalPartnersPageProps {
  answers: ProfilerAnswers;
  topThreeMarkets: RankedMarketResult[];
  activeMarket: TargetExportMarket;
  onSelectCountry: (marketId: string) => void;
  onBackToCountryData: () => void;
}

type PartnerTypeFilter = 'All Partners' | PartnerType;
type SegmentFilter = 'All vessel segments' | VesselSegmentCategory;

const PARTNER_TYPE_OPTIONS: PartnerTypeFilter[] = [
  'All Partners',
  'Authorized Dealer',
  'Service & Commissioning Yard',
  'Import Distributor',
];

const VESSEL_SEGMENT_OPTIONS: SegmentFilter[] = [
  'All vessel segments',
  'Day Cruisers & Outboards',
  'Pilothouse & All-Weather',
  'Offshore & Motor Yachts',
  'Electric & Composite',
];

export const LocalPartnersPage: React.FC<LocalPartnersPageProps> = ({
  answers,
  topThreeMarkets,
  activeMarket,
  onSelectCountry,
  onBackToCountryData,
}) => {
  const [partnerTypeFilter, setPartnerTypeFilter] =
    useState<PartnerTypeFilter>('All Partners');
  const [segmentFilter, setSegmentFilter] =
    useState<SegmentFilter>('All vessel segments');
  const [modalPartner, setModalPartner] = useState<LocalDealerPartner | null>(null);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);

  const rankByMarketId = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of topThreeMarkets) {
      map.set(item.market.id, item.rank);
    }
    return map;
  }, [topThreeMarkets]);

  const orderedCountryOptions = useMemo(() => {
    const topIds = new Set(topThreeMarkets.map((item) => item.market.id));
    const topList = topThreeMarkets.map((item) => item.market);
    const remaining = TARGET_EXPORT_MARKETS.filter((m) => !topIds.has(m.id));
    return [...topList, ...remaining];
  }, [topThreeMarkets]);

  const filteredPartners = useMemo(() => {
    return activeMarket.dealers.filter((partner) => {
      if (
        partnerTypeFilter !== 'All Partners' &&
        partner.partnerType !== partnerTypeFilter
      ) {
        return false;
      }
      if (
        segmentFilter !== 'All vessel segments' &&
        partner.vesselSegment !== segmentFilter
      ) {
        return false;
      }
      return true;
    });
  }, [activeMarket.dealers, partnerTypeFilter, segmentFilter]);

  const hasActiveFilters =
    partnerTypeFilter !== 'All Partners' ||
    segmentFilter !== 'All vessel segments';

  const handleCountryDropdownChange = (newMarketId: string) => {
    onSelectCountry(newMarketId);
    setPartnerTypeFilter('All Partners');
    setSegmentFilter('All vessel segments');
  };

  const handleMarkRequested = (partnerId: string) => {
    setRequestedIds((prev) => (prev.includes(partnerId) ? prev : [...prev, partnerId]));
  };

  const activeRank = rankByMarketId.get(activeMarket.id);

  return (
    <div className="partners-page">
      <div className="partners-header-bar">
        <div className="page-two-header">
          <h1 className="profiler-heading">Local dealers and partners</h1>
          <p className="profiler-subtitle">
            Vetted marine distribution, commissioning, and retail partners in {activeMarket.name}
            {activeRank ? ` (Rank #${activeRank} match)` : ''}.
          </p>
        </div>

        <div className="partners-header-controls">
          <div className="country-select-group">
            <label htmlFor="partner-country-select" className="country-select-label">
              Target country
            </label>
            <select
              id="partner-country-select"
              className="select-control"
              style={{ minWidth: '210px' }}
              value={activeMarket.id}
              onChange={(e) => handleCountryDropdownChange(e.target.value)}
            >
              {orderedCountryOptions.map((m) => {
                const rank = rankByMarketId.get(m.id);
                return (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.isoCode}){rank ? ` — Rank #${rank}` : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <button type="button" className="btn-link" onClick={onBackToCountryData}>
            <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            Back to Country Data
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <section className="partners-filter-bar" aria-label="Filter local partners">
        <div className="partners-filter-row">
          <div className="partner-type-pills" role="group" aria-label="Filter by partner type">
            {PARTNER_TYPE_OPTIONS.map((typeOption) => {
              const isSelected = partnerTypeFilter === typeOption;
              return (
                <button
                  key={typeOption}
                  type="button"
                  className={`partner-type-pill ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => setPartnerTypeFilter(typeOption)}
                >
                  {typeOption}
                </button>
              );
            })}
          </div>

          <div className="partners-segment-controls">
            <label htmlFor="vessel-segment-select" className="country-select-label">
              Vessel segment
            </label>
            <select
              id="vessel-segment-select"
              className="select-control"
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value as SegmentFilter)}
            >
              {VESSEL_SEGMENT_OPTIONS.map((seg) => (
                <option key={seg} value={seg}>
                  {seg}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setPartnerTypeFilter('All Partners');
                  setSegmentFilter('All vessel segments');
                }}
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Directory List */}
      <section
        className="surface"
        style={{ borderRadius: '8px' }}
        aria-label={`Local partner directory for ${activeMarket.name}`}
      >
        <div className="surface-header">
          <div>
            <h2 className="section-title">
              {activeMarket.name} partner directory
            </h2>
            <p className="section-subtitle tabular">
              Showing {filteredPartners.length} of {activeMarket.dealers.length} partners · Active profile: {answers.hullMaterial}, {answers.vesselLength}, {answers.propulsionSystem}
            </p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table partners-table">
            <thead>
              <tr>
                <th>Company and city</th>
                <th>Partner type and boat segment focus</th>
                <th>Direct contact details</th>
                <th style={{ textAlign: 'right' }}>Introduction</th>
              </tr>
            </thead>
            <tbody>
              {filteredPartners.map((partner) => {
                const isRequested = requestedIds.includes(partner.id);
                const websiteHost = partner.website.replace(/^https?:\/\//, '');

                return (
                  <tr key={partner.id}>
                    <td className="partner-company-cell">
                      <div className="partner-company-name">{partner.companyName}</div>
                      <div className="partner-company-city">
                        {partner.city}, {activeMarket.name}
                      </div>
                    </td>

                    <td className="partner-segment-cell">
                      <span className="partner-type-tag">{partner.partnerType}</span>
                      <div className="partner-segment-primary">{partner.vesselSegment}</div>
                      <div className="partner-segment-detail">{partner.boatSegment}</div>
                    </td>

                    <td className="partner-contact-cell">
                      <div className="partner-contact-person">
                        {partner.contactPerson}
                        <span className="partner-contact-role"> · {partner.contactRole}</span>
                      </div>
                      <div className="partner-contact-links">
                        <a href={`mailto:${partner.email}`} className="partner-link">
                          {partner.email}
                        </a>
                        <span className="partner-contact-sep" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular">{partner.phone}</span>
                      </div>
                      <div style={{ marginTop: '2px' }}>
                        <a
                          href={partner.website}
                          target="_blank"
                          rel="noreferrer"
                          className="partner-link partner-website-link"
                        >
                          {websiteHost}
                          <ExternalLink size={12} strokeWidth={1.75} aria-hidden="true" />
                        </a>
                      </div>
                    </td>

                    <td className="partner-action-cell">
                      {isRequested ? (
                        <button
                          type="button"
                          className="btn-secondary is-selected"
                          onClick={() => setModalPartner(partner)}
                        >
                          <Check size={14} strokeWidth={2} aria-hidden="true" />
                          Introduction requested
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-outline-navy"
                          onClick={() => setModalPartner(partner)}
                        >
                          Request Introduction
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredPartners.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: 'center',
                      padding: '32px 16px',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    No partners in {activeMarket.name} match the current filter combination.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <IntroductionModal
        partner={modalPartner}
        market={activeMarket}
        answers={answers}
        onClose={() => setModalPartner(null)}
        onSubmitted={handleMarkRequested}
      />
    </div>
  );
};
