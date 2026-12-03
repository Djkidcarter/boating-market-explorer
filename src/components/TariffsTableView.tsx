import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, Search } from 'lucide-react';
import type { BoatingMarket } from '../data/markets';
import {
  computeLandedCost,
  formatDays,
  formatPercent,
  formatUsdBillions,
  formatUsdCurrency,
} from '../utils/formatters';

interface TariffsTableViewProps {
  markets: BoatingMarket[];
  selectedIsoNumeric: string;
  comparedIds: string[];
  onSelectCountry: (isoNumeric: string) => void;
  onToggleCompare: (isoNumeric: string) => void;
}

type SortKey =
  | 'name'
  | 'marketSizeUsdBillions'
  | 'importDutyPercent'
  | 'vatOrGstPercent'
  | 'customsClearanceDays'
  | 'registrationDays';

type DutyTier = 'all' | 'zero' | 'low' | 'elevated';

export const TariffsTableView: React.FC<TariffsTableViewProps> = ({
  markets,
  selectedIsoNumeric,
  comparedIds,
  onSelectCountry,
  onToggleCompare,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [dutyTier, setDutyTier] = useState<DutyTier>('all');
  const [sortKey, setSortKey] = useState<SortKey>('marketSizeUsdBillions');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [vesselCifUsd, setVesselCifUsd] = useState<number>(250000);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection(key === 'name' ? 'asc' : 'desc');
    }
  };

  const filteredMarkets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return markets
      .filter((m) => {
        if (dutyTier === 'zero' && m.importDutyPercent !== 0) return false;
        if (dutyTier === 'low' && (m.importDutyPercent === 0 || m.importDutyPercent > 5)) {
          return false;
        }
        if (dutyTier === 'elevated' && m.importDutyPercent <= 5) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.certificationStandard.toLowerCase().includes(q) ||
          m.isoCode.toLowerCase().includes(q) ||
          m.region.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const factor = sortDirection === 'asc' ? 1 : -1;
        if (sortKey === 'name') {
          return a.name.localeCompare(b.name) * factor;
        }
        return (a[sortKey] - b[sortKey]) * factor;
      });
  }, [markets, searchQuery, dutyTier, sortKey, sortDirection]);

  const activeMarket =
    filteredMarkets.find((m) => m.isoNumeric === selectedIsoNumeric) ??
    filteredMarkets[0] ??
    markets[0];

  const landedEstimate = activeMarket
    ? computeLandedCost(
        vesselCifUsd,
        activeMarket.importDutyPercent,
        activeMarket.vatOrGstPercent
      )
    : null;

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDirection === 'asc' ? (
      <ArrowUp size={13} strokeWidth={1.75} />
    ) : (
      <ArrowDown size={13} strokeWidth={1.75} />
    );
  };

  return (
    <section className="surface" aria-label="Tariffs and compliance schedule">
      <div className="surface-header">
        <div>
          <h2 className="section-title">Tariffs and compliance schedule</h2>
          <p className="section-subtitle">
            HS 8903 recreational craft import duties, indirect taxes, certification frameworks, and entry timelines.
          </p>
        </div>

        <div className="filter-group">
          <label
            htmlFor="cif-input-tariffs"
            style={{ fontSize: '12px', color: 'var(--ink-secondary)' }}
          >
            Sample vessel CIF (USD)
          </label>
          <input
            id="cif-input-tariffs"
            type="number"
            min={10000}
            step={10000}
            className="text-input tabular"
            style={{ width: '132px' }}
            value={vesselCifUsd}
            onChange={(e) => setVesselCifUsd(Math.max(0, Number(e.target.value) || 0))}
          />
        </div>
      </div>

      <div className="surface-section">
        <div className="filter-bar">
          <div className="filter-group">
            <div className="input-with-icon">
              <Search size={14} strokeWidth={1.75} />
              <input
                type="search"
                className="text-input"
                style={{ width: '260px' }}
                placeholder="Filter by country or standard"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Filter markets by country or certification standard"
              />
            </div>

            <div className="segmented-control" role="group" aria-label="Filter by duty tier">
              {(
                [
                  ['all', 'All duties'],
                  ['zero', 'Duty-free (0%)'],
                  ['low', 'Up to 5%'],
                  ['elevated', 'Over 5%'],
                ] as [DutyTier, string][]
              ).map(([tier, label]) => (
                <button
                  key={tier}
                  type="button"
                  className={`segmented-btn ${dutyTier === tier ? 'is-selected' : ''}`}
                  onClick={() => setDutyTier(tier)}
                  aria-pressed={dutyTier === tier}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <span className="kpi-detail">
            Showing {filteredMarkets.length} of {markets.length} markets
          </span>
        </div>
      </div>

      <div className="table-scroll" style={{ borderTop: '1px solid var(--border-hairline)' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>
                <button
                  type="button"
                  className={`sort-btn ${sortKey === 'name' ? 'is-active' : ''}`}
                  onClick={() => handleSort('name')}
                >
                  Country {renderSortIcon('name')}
                </button>
              </th>
              <th className="num">
                <button
                  type="button"
                  className={`sort-btn ${sortKey === 'marketSizeUsdBillions' ? 'is-active' : ''}`}
                  onClick={() => handleSort('marketSizeUsdBillions')}
                >
                  Market size {renderSortIcon('marketSizeUsdBillions')}
                </button>
              </th>
              <th className="num">
                <button
                  type="button"
                  className={`sort-btn ${sortKey === 'importDutyPercent' ? 'is-active' : ''}`}
                  onClick={() => handleSort('importDutyPercent')}
                >
                  Import duty {renderSortIcon('importDutyPercent')}
                </button>
              </th>
              <th className="num">
                <button
                  type="button"
                  className={`sort-btn ${sortKey === 'vatOrGstPercent' ? 'is-active' : ''}`}
                  onClick={() => handleSort('vatOrGstPercent')}
                >
                  VAT or GST {renderSortIcon('vatOrGstPercent')}
                </button>
              </th>
              <th>Certification standard</th>
              <th className="num">
                <button
                  type="button"
                  className={`sort-btn ${sortKey === 'customsClearanceDays' ? 'is-active' : ''}`}
                  onClick={() => handleSort('customsClearanceDays')}
                >
                  Clearance {renderSortIcon('customsClearanceDays')}
                </button>
              </th>
              <th className="num">
                <button
                  type="button"
                  className={`sort-btn ${sortKey === 'registrationDays' ? 'is-active' : ''}`}
                  onClick={() => handleSort('registrationDays')}
                >
                  Registration {renderSortIcon('registrationDays')}
                </button>
              </th>
              <th className="num">Est. landed cost</th>
              <th style={{ textAlign: 'right' }}>Compare</th>
            </tr>
          </thead>
          <tbody>
            {filteredMarkets.map((market) => {
              const isSelected = activeMarket?.isoNumeric === market.isoNumeric;
              const isCompared = comparedIds.includes(market.isoNumeric);
              const cost = computeLandedCost(
                vesselCifUsd,
                market.importDutyPercent,
                market.vatOrGstPercent
              );
              return (
                <tr
                  key={market.isoNumeric}
                  className={`clickable-row ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onSelectCountry(market.isoNumeric)}
                >
                  <td>
                    <span style={{ fontWeight: 500 }}>{market.name}</span>
                    <span
                      style={{
                        marginLeft: '8px',
                        fontSize: '12px',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      {market.isoCode}
                    </span>
                  </td>
                  <td className="num">{formatUsdBillions(market.marketSizeUsdBillions)}</td>
                  <td className="num">{formatPercent(market.importDutyPercent)}</td>
                  <td className="num">{formatPercent(market.vatOrGstPercent)}</td>
                  <td>{market.certificationStandard}</td>
                  <td className="num">{formatDays(market.customsClearanceDays)}</td>
                  <td className="num">{formatDays(market.registrationDays)}</td>
                  <td className="num" style={{ fontWeight: 500 }}>
                    {formatUsdCurrency(cost.totalLanded)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className={`btn-secondary btn-sm ${isCompared ? 'is-selected' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompare(market.isoNumeric);
                      }}
                      aria-pressed={isCompared}
                    >
                      {isCompared ? <Check size={13} strokeWidth={1.75} /> : <Plus size={13} strokeWidth={1.75} />}
                      {isCompared ? 'Added' : 'Add'}
                    </button>
                  </td>
                </tr>
              );
            })}

            {filteredMarkets.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  style={{
                    textAlign: 'center',
                    padding: '28px 16px',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  No markets match the current filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {activeMarket && landedEstimate && (
        <div
          className="surface-section"
          style={{ borderTop: '1px solid var(--border-hairline)' }}
        >
          <div style={{ marginBottom: '16px' }}>
            <h3 className="subsection-title" style={{ margin: 0, color: 'var(--brand-navy)' }}>
              {activeMarket.name} — HS 8903 tariff schedule and regulatory detail
            </h3>
          </div>

          <div className="expanded-detail-grid">
            <div className="detail-column">
              <span className="metric-label" style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
                HS 8903 duty rates by vessel class
              </span>
              <div className="kv-list">
                <div className="kv-row">
                  <span className="kv-key">Inflatable craft (8903.11)</span>
                  <span className="kv-val">{formatPercent(activeMarket.tariffBreakdown.inflatables)}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-key">Sailboats (8903.21 to 8903.23)</span>
                  <span className="kv-val">{formatPercent(activeMarket.tariffBreakdown.sailboats)}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-key">Motorboats up to 7.5m (8903.31)</span>
                  <span className="kv-val">
                    {formatPercent(activeMarket.tariffBreakdown.motorboatsUnder75m)}
                  </span>
                </div>
                <div className="kv-row">
                  <span className="kv-key">Motorboats over 7.5m (8903.32)</span>
                  <span className="kv-val">
                    {formatPercent(activeMarket.tariffBreakdown.motorboatsOver75m)}
                  </span>
                </div>
              </div>
            </div>

            <div className="detail-column">
              <span className="metric-label" style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
                Landed cost breakdown ({formatUsdCurrency(vesselCifUsd)} CIF)
              </span>
              <div className="kv-list">
                <div className="kv-row">
                  <span className="kv-key">Import duty ({formatPercent(activeMarket.importDutyPercent)})</span>
                  <span className="kv-val">{formatUsdCurrency(landedEstimate.duty)}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-key">
                    {activeMarket.vatLabel} ({formatPercent(activeMarket.vatOrGstPercent)})
                  </span>
                  <span className="kv-val">{formatUsdCurrency(landedEstimate.vat)}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-key">Total import taxes</span>
                  <span className="kv-val">{formatUsdCurrency(landedEstimate.totalTaxes)}</span>
                </div>
                <div
                  className="kv-row"
                  style={{ paddingTop: '8px', borderTop: '1px solid var(--border-hairline)' }}
                >
                  <span className="kv-key" style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
                    Estimated landed total
                  </span>
                  <span className="kv-val" style={{ color: 'var(--brand-navy)', fontWeight: 600 }}>
                    {formatUsdCurrency(landedEstimate.totalLanded)}
                  </span>
                </div>
              </div>
            </div>

            <div className="detail-column">
              <span className="metric-label" style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
                Compliance requirements
              </span>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' }}>
                {activeMarket.complianceNote}
              </p>
              <div className="kv-row" style={{ marginTop: '6px' }}>
                <span className="kv-key">Combined entry lead time</span>
                <span className="kv-val">
                  {formatDays(activeMarket.customsClearanceDays + activeMarket.registrationDays)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
