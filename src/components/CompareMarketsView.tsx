import React, { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import type { BoatingMarket } from '../data/markets';
import {
  computeLandedCost,
  formatDays,
  formatFleetThousands,
  formatPercent,
  formatUsdBillions,
  formatUsdCurrency,
} from '../utils/formatters';

interface CompareMarketsViewProps {
  allMarkets: BoatingMarket[];
  comparedIds: string[];
  onToggleCompare: (isoNumeric: string) => void;
  onResetCompare: () => void;
}

export const CompareMarketsView: React.FC<CompareMarketsViewProps> = ({
  allMarkets,
  comparedIds,
  onToggleCompare,
  onResetCompare,
}) => {
  const [vesselCifUsd, setVesselCifUsd] = useState<number>(250000);

  const comparedMarkets = comparedIds
    .map((id) => allMarkets.find((m) => m.isoNumeric === id))
    .filter((m): m is BoatingMarket => Boolean(m));

  const maxMarketSize = Math.max(
    ...comparedMarkets.map((m) => m.marketSizeUsdBillions),
    1
  );

  return (
    <section className="surface" aria-label="Side-by-side market comparison">
      <div className="surface-header">
        <div>
          <h2 className="section-title">Compare recreational marine markets</h2>
          <p className="section-subtitle">
            Select up to four countries to evaluate market scale, import taxes, landed vessel cost, and entry lead times.
          </p>
        </div>

        <div className="filter-group">
          <label
            htmlFor="cif-input-compare"
            style={{ fontSize: '12px', color: 'var(--ink-secondary)' }}
          >
            Vessel CIF value (USD)
          </label>
          <input
            id="cif-input-compare"
            type="number"
            min={10000}
            step={10000}
            className="text-input tabular"
            style={{ width: '132px' }}
            value={vesselCifUsd}
            onChange={(e) => setVesselCifUsd(Math.max(0, Number(e.target.value) || 0))}
          />
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              setVesselCifUsd(250000);
              onResetCompare();
            }}
          >
            Reset defaults
          </button>
        </div>
      </div>

      <div className="surface-section">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '10px',
            gap: '12px',
          }}
        >
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink-primary)' }}>
            Select markets to compare ({comparedMarkets.length} of 4 selected)
          </span>
        </div>

        <div className="market-chip-grid">
          {allMarkets.map((market) => {
            const isSelected = comparedIds.includes(market.isoNumeric);
            const disabled = !isSelected && comparedIds.length >= 4;
            return (
              <button
                key={market.isoNumeric}
                type="button"
                className={`market-chip ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onToggleCompare(market.isoNumeric)}
                disabled={disabled}
                aria-pressed={isSelected}
                style={{ opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
              >
                {isSelected ? (
                  <Check size={13} strokeWidth={1.75} />
                ) : (
                  <Plus size={13} strokeWidth={1.75} />
                )}
                <span>{market.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {comparedMarkets.length === 0 ? (
        <div
          className="surface-section"
          style={{
            borderTop: '1px solid var(--border-hairline)',
            textAlign: 'center',
            padding: '36px 24px',
            color: 'var(--ink-secondary)',
          }}
        >
          Select at least one market above to begin comparing tariffs, timelines, and market scale.
        </div>
      ) : (
        <div className="table-scroll" style={{ borderTop: '1px solid var(--border-hairline)' }}>
          <table className="compare-table">
            <thead>
              <tr>
                <th className="compare-row-label">Metric</th>
                {comparedMarkets.map((market) => (
                  <th key={market.isoNumeric} className="compare-col-header">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '8px',
                      }}
                    >
                      <div>
                        <div className="compare-col-title">{market.name}</div>
                        <div className="compare-col-sub">
                          {market.region} · {market.isoCode}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        style={{ padding: '0 6px' }}
                        onClick={() => onToggleCompare(market.isoNumeric)}
                        aria-label={`Remove ${market.name} from comparison`}
                        title={`Remove ${market.name}`}
                      >
                        <X size={13} strokeWidth={1.75} />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th className="compare-row-label">Market size (2025)</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric}>
                    <div className="tabular" style={{ fontWeight: 600, fontSize: '15px', marginBottom: '6px' }}>
                      {formatUsdBillions(m.marketSizeUsdBillions)}
                    </div>
                    <div className="bar-track" aria-hidden="true">
                      <div
                        className="bar-fill"
                        style={{ width: `${(m.marketSizeUsdBillions / maxMarketSize) * 100}%` }}
                      />
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">Five-year CAGR</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric} className="tabular" style={{ fontWeight: 500 }}>
                    {formatPercent(m.cagrPercent, true)}
                  </td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">Import duty (HS 8903)</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric} className="tabular">
                    {formatPercent(m.importDutyPercent)}
                  </td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">VAT or indirect tax</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric} className="tabular">
                    {formatPercent(m.vatOrGstPercent)}{' '}
                    <span style={{ color: 'var(--ink-secondary)', fontSize: '12px' }}>
                      ({m.vatLabel})
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">
                  Estimated import taxes
                  <div style={{ fontSize: '11px', fontWeight: 400, marginTop: '2px' }}>
                    On {formatUsdCurrency(vesselCifUsd)} CIF
                  </div>
                </th>
                {comparedMarkets.map((m) => {
                  const est = computeLandedCost(
                    vesselCifUsd,
                    m.importDutyPercent,
                    m.vatOrGstPercent
                  );
                  return (
                    <td key={m.isoNumeric} className="tabular">
                      <div style={{ fontWeight: 500 }}>{formatUsdCurrency(est.totalTaxes)}</div>
                      <div style={{ fontSize: '12px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                        Duty {formatUsdCurrency(est.duty)} · Tax {formatUsdCurrency(est.vat)}
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <th className="compare-row-label">Total landed vessel cost</th>
                {comparedMarkets.map((m) => {
                  const est = computeLandedCost(
                    vesselCifUsd,
                    m.importDutyPercent,
                    m.vatOrGstPercent
                  );
                  return (
                    <td
                      key={m.isoNumeric}
                      className="tabular"
                      style={{ fontWeight: 600, color: 'var(--brand-navy)', fontSize: '15px' }}
                    >
                      {formatUsdCurrency(est.totalLanded)}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <th className="compare-row-label">Certification standard</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric}>{m.certificationStandard}</td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">Total entry timeline</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric} className="tabular">
                    <div style={{ fontWeight: 500 }}>
                      {formatDays(m.customsClearanceDays + m.registrationDays)}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                      Clearance {formatDays(m.customsClearanceDays)} · Reg. {formatDays(m.registrationDays)}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">Registered fleet</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric} className="tabular">
                    {formatFleetThousands(m.registeredFleetThousands)} vessels
                  </td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">Electric propulsion share</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric} className="tabular">
                    {formatPercent(m.segmentMix.electricShare)}
                  </td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">Marina berths</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric} className="tabular">
                    {formatFleetThousands(m.marinaBerthsThousands)}
                  </td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">Peak retail season</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric}>{m.peakSeason}</td>
                ))}
              </tr>

              <tr>
                <th className="compare-row-label">Primary hubs</th>
                {comparedMarkets.map((m) => (
                  <td key={m.isoNumeric} style={{ color: 'var(--ink-secondary)' }}>
                    {m.primaryHubs}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
