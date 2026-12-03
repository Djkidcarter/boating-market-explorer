import React from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import type { BoatingMarket } from '../data/markets';
import {
  formatDays,
  formatFleetThousands,
  formatPercent,
  formatUsdBillions,
} from '../utils/formatters';

interface MarketProfilePanelProps {
  market: BoatingMarket;
  isCompared: boolean;
  onToggleCompare: (isoNumeric: string) => void;
  onOpenTariffs: () => void;
}

export const MarketProfilePanel: React.FC<MarketProfilePanelProps> = ({
  market,
  isCompared,
  onToggleCompare,
  onOpenTariffs,
}) => {
  const totalEntryDays = market.customsClearanceDays + market.registrationDays;
  const maxTimelineDays = 56;
  const timelinePercent = Math.min(100, Math.round((totalEntryDays / maxTimelineDays) * 100));

  const segments = [
    { label: 'Outboards and day cruisers', value: market.segmentMix.outboards },
    { label: 'Motor yachts and cruisers', value: market.segmentMix.motorYachts },
    { label: 'Sailing yachts', value: market.segmentMix.sailingYachts },
    { label: 'Personal watercraft and tenders', value: market.segmentMix.pwcAndTenders },
  ];

  return (
    <aside className="surface" aria-label={`Market profile for ${market.name}`}>
      <div className="surface-section">
        <div className="profile-header">
          <div>
            <h2 className="profile-country-name">{market.name}</h2>
            <p className="profile-meta">
              {market.region} · ISO {market.isoCode} · {formatFleetThousands(market.registeredFleetThousands)} registered vessels
            </p>
          </div>

          <button
            type="button"
            className={`btn-secondary btn-sm ${isCompared ? 'is-selected' : ''}`}
            onClick={() => onToggleCompare(market.isoNumeric)}
            aria-pressed={isCompared}
          >
            {isCompared ? <Check size={14} strokeWidth={1.75} /> : <Plus size={14} strokeWidth={1.75} />}
            {isCompared ? 'In comparison' : 'Compare'}
          </button>
        </div>
      </div>

      <div className="surface-section">
        <div className="profile-metrics-grid">
          <div className="metric-item">
            <span className="metric-label">Market size (2025)</span>
            <span className="metric-value">{formatUsdBillions(market.marketSizeUsdBillions)}</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Five-year CAGR</span>
            <span className="metric-value">{formatPercent(market.cagrPercent, true)}</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Import duty (HS 8903)</span>
            <span className="metric-value">{formatPercent(market.importDutyPercent)}</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">{market.vatLabel}</span>
            <span className="metric-value">{formatPercent(market.vatOrGstPercent)}</span>
          </div>
        </div>
      </div>

      <div className="surface-section">
        <h3 className="subsection-title">Segment share breakdown</h3>
        <div className="bar-list">
          {segments.map((seg) => (
            <div key={seg.label} className="bar-row">
              <div className="bar-row-head">
                <span className="bar-row-label">{seg.label}</span>
                <span className="bar-row-value">{seg.value}%</span>
              </div>
              <div className="bar-track" aria-hidden="true">
                <div className="bar-fill" style={{ width: `${seg.value}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="kv-row" style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-hairline)' }}>
          <span className="kv-key">Electric and hybrid propulsion share</span>
          <span className="kv-val">{formatPercent(market.segmentMix.electricShare)}</span>
        </div>
      </div>

      <div className="surface-section">
        <h3 className="subsection-title">Regulatory and entry timeline</h3>
        <div className="kv-list">
          <div className="kv-row">
            <span className="kv-key">Certification standard</span>
            <span className="kv-val">{market.certificationStandard}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Customs clearance</span>
            <span className="kv-val">{formatDays(market.customsClearanceDays)}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Vessel registration</span>
            <span className="kv-val">{formatDays(market.registrationDays)}</span>
          </div>
          <div className="bar-row" style={{ marginTop: '4px' }}>
            <div className="bar-row-head">
              <span className="kv-key">Total entry timeline</span>
              <span className="kv-val">{formatDays(totalEntryDays)}</span>
            </div>
            <div className="bar-track" aria-hidden="true">
              <div className="bar-fill is-navy" style={{ width: `${timelinePercent}%` }} />
            </div>
          </div>
          <div className="kv-row">
            <span className="kv-key">Marina berths</span>
            <span className="kv-val">{formatFleetThousands(market.marinaBerthsThousands)}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Peak retail season</span>
            <span className="kv-val">{market.peakSeason}</span>
          </div>
        </div>
      </div>

      <div className="surface-section">
        <h3 className="subsection-title">Market outlook and hubs</h3>
        <p style={{ margin: '0 0 10px', color: 'var(--ink-secondary)', fontSize: '13px' }}>
          {market.summary}
        </p>
        <p style={{ margin: '0 0 14px', color: 'var(--ink-secondary)', fontSize: '12px' }}>
          <strong style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>Primary hubs: </strong>
          {market.primaryHubs}
        </p>

        <button type="button" className="btn-link" onClick={onOpenTariffs}>
          View full tariff and compliance schedule
          <ArrowRight size={14} strokeWidth={1.75} />
        </button>
      </div>
    </aside>
  );
};
