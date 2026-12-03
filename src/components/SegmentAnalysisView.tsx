import React, { useMemo, useState } from 'react';
import type { BoatingMarket } from '../data/markets';
import {
  formatFleetThousands,
  formatPercent,
  formatUsdBillions,
} from '../utils/formatters';

interface SegmentAnalysisViewProps {
  markets: BoatingMarket[];
  selectedMarket: BoatingMarket;
  onSelectCountry: (isoNumeric: string) => void;
}

type RankingMetric = 'marketSize' | 'cagr' | 'fleet' | 'electric';

export const SegmentAnalysisView: React.FC<SegmentAnalysisViewProps> = ({
  markets,
  selectedMarket,
  onSelectCountry,
}) => {
  const [rankingMetric, setRankingMetric] = useState<RankingMetric>('marketSize');
  const [forecastScope, setForecastScope] = useState<'filtered' | 'selected'>('filtered');

  const rankedMarkets = useMemo(() => {
    const getVal = (m: BoatingMarket): number => {
      switch (rankingMetric) {
        case 'marketSize':
          return m.marketSizeUsdBillions;
        case 'cagr':
          return m.cagrPercent;
        case 'fleet':
          return m.registeredFleetThousands;
        case 'electric':
          return m.segmentMix.electricShare;
      }
    };
    return [...markets]
      .sort((a, b) => getVal(b) - getVal(a))
      .map((m) => ({ market: m, value: getVal(m) }));
  }, [markets, rankingMetric]);

  const maxRankValue = rankedMarkets[0]?.value || 1;

  const formatMetricValue = (value: number): string => {
    switch (rankingMetric) {
      case 'marketSize':
        return formatUsdBillions(value);
      case 'cagr':
        return formatPercent(value, true);
      case 'fleet':
        return formatFleetThousands(value);
      case 'electric':
        return formatPercent(value);
    }
  };

  const forecastSeries = useMemo(() => {
    if (forecastScope === 'selected') {
      return selectedMarket.forecastUsdBillions;
    }
    const years = [2025, 2026, 2027, 2028, 2029, 2030];
    return years.map((year) => {
      const total = markets.reduce((sum, m) => {
        const pt = m.forecastUsdBillions.find((f) => f.year === year);
        return sum + (pt ? pt.value : 0);
      }, 0);
      return { year, value: Number(total.toFixed(1)) };
    });
  }, [forecastScope, markets, selectedMarket]);

  const maxForecast = Math.max(...forecastSeries.map((d) => d.value), 1);

  const weightedBenchmark = useMemo(() => {
    const totalSize = markets.reduce((sum, m) => sum + m.marketSizeUsdBillions, 0) || 1;
    const weighted = (getter: (m: BoatingMarket) => number) =>
      markets.reduce((sum, m) => sum + getter(m) * m.marketSizeUsdBillions, 0) / totalSize;

    return {
      outboards: weighted((m) => m.segmentMix.outboards),
      motorYachts: weighted((m) => m.segmentMix.motorYachts),
      sailingYachts: weighted((m) => m.segmentMix.sailingYachts),
      pwcAndTenders: weighted((m) => m.segmentMix.pwcAndTenders),
      electricShare: weighted((m) => m.segmentMix.electricShare),
    };
  }, [markets]);

  const segmentComparisons = [
    {
      label: 'Outboards and day cruisers',
      selected: selectedMarket.segmentMix.outboards,
      benchmark: weightedBenchmark.outboards,
    },
    {
      label: 'Motor yachts and cruisers',
      selected: selectedMarket.segmentMix.motorYachts,
      benchmark: weightedBenchmark.motorYachts,
    },
    {
      label: 'Sailing yachts',
      selected: selectedMarket.segmentMix.sailingYachts,
      benchmark: weightedBenchmark.sailingYachts,
    },
    {
      label: 'Personal watercraft and tenders',
      selected: selectedMarket.segmentMix.pwcAndTenders,
      benchmark: weightedBenchmark.pwcAndTenders,
    },
    {
      label: 'Electric and hybrid propulsion share',
      selected: selectedMarket.segmentMix.electricShare,
      benchmark: weightedBenchmark.electricShare,
    },
  ];

  const chartHeight = 230;
  const chartWidth = 540;
  const paddingLeft = 46;
  const paddingRight = 16;
  const paddingTop = 26;
  const paddingBottom = 34;
  const plotWidth = chartWidth - paddingLeft - paddingRight;
  const plotHeight = chartHeight - paddingTop - paddingBottom;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <section className="surface" aria-label="Country market ranking">
        <div className="surface-header">
          <div>
            <h2 className="section-title">Market ranking by country</h2>
            <p className="section-subtitle">
              Click any row to set the active market across all charts. Primary navy indicates the selected country.
            </p>
          </div>

          <div className="segmented-control" role="group" aria-label="Select ranking metric">
            {(
              [
                ['marketSize', 'Market size'],
                ['cagr', 'Five-year CAGR'],
                ['fleet', 'Registered fleet'],
                ['electric', 'Electric share'],
              ] as [RankingMetric, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`segmented-btn ${rankingMetric === key ? 'is-selected' : ''}`}
                onClick={() => setRankingMetric(key)}
                aria-pressed={rankingMetric === key}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="surface-section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {rankedMarkets.map(({ market, value }) => {
              const isSelected = market.isoNumeric === selectedMarket.isoNumeric;
              const widthPercent = Math.max(2, (value / maxRankValue) * 100);

              return (
                <button
                  key={market.isoNumeric}
                  type="button"
                  onClick={() => onSelectCountry(market.isoNumeric)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '185px minmax(0, 1fr) 88px',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '6px 10px',
                    border: isSelected
                      ? '1px solid var(--tint-selected-border)'
                      : '1px solid transparent',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isSelected ? 'var(--tint-selected-bg)' : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: isSelected ? 600 : 500,
                      color: isSelected ? 'var(--brand-navy)' : 'var(--ink-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {market.name}
                    <span
                      style={{
                        marginLeft: '6px',
                        fontSize: '11px',
                        fontWeight: 500,
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      {market.isoCode}
                    </span>
                  </span>

                  <div className="bar-track" style={{ height: '10px' }} aria-hidden="true">
                    <div
                      className={`bar-fill ${isSelected ? 'is-navy' : ''}`}
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>

                  <span
                    className="tabular"
                    style={{
                      textAlign: 'right',
                      fontSize: '13px',
                      fontWeight: isSelected ? 600 : 500,
                      color: isSelected ? 'var(--brand-navy)' : 'var(--ink-primary)',
                    }}
                  >
                    {formatMetricValue(value)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="surface" aria-label="Forecast and segment mix analysis">
        <div className="chart-two-col">
          <div className="chart-pane">
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '16px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <h2 className="section-title">Market volume forecast (2025 to 2030)</h2>
                <p className="section-subtitle">
                  {forecastScope === 'selected'
                    ? `Projected annual recreational marine revenue in ${selectedMarket.name} (USD billions).`
                    : `Combined annual revenue across ${markets.length} filtered markets (USD billions).`}
                </p>
              </div>

              <div className="segmented-control" role="group" aria-label="Forecast scope">
                <button
                  type="button"
                  className={`segmented-btn ${forecastScope === 'filtered' ? 'is-selected' : ''}`}
                  onClick={() => setForecastScope('filtered')}
                  aria-pressed={forecastScope === 'filtered'}
                >
                  Filtered total
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${forecastScope === 'selected' ? 'is-selected' : ''}`}
                  onClick={() => setForecastScope('selected')}
                  aria-pressed={forecastScope === 'selected'}
                >
                  {selectedMarket.isoCode} only
                </button>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="svg-chart"
              role="img"
              aria-label="Bar chart of annual market volume forecast from 2025 to 2030"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                const y = paddingTop + plotHeight * (1 - tick);
                const tickVal = maxForecast * tick;
                return (
                  <g key={tick}>
                    <line
                      x1={paddingLeft}
                      y1={y}
                      x2={chartWidth - paddingRight}
                      y2={y}
                      stroke="#DCE3EC"
                      strokeWidth="1"
                    />
                    <text
                      x={paddingLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#475569"
                      fontSize="11"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      ${tickVal.toFixed(tickVal >= 10 ? 0 : 1)}B
                    </text>
                  </g>
                );
              })}

              {forecastSeries.map((pt, idx) => {
                const slotWidth = plotWidth / forecastSeries.length;
                const barWidth = Math.min(44, slotWidth * 0.54);
                const x = paddingLeft + idx * slotWidth + (slotWidth - barWidth) / 2;
                const barHeight = (pt.value / maxForecast) * plotHeight;
                const y = paddingTop + plotHeight - barHeight;

                return (
                  <g key={pt.year}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx="2"
                      fill={idx === forecastSeries.length - 1 ? '#002454' : '#1D4ED8'}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 7}
                      textAnchor="middle"
                      fill="#0F172A"
                      fontSize="11"
                      fontWeight="500"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      ${pt.value.toFixed(1)}B
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y={chartHeight - 12}
                      textAnchor="middle"
                      fill="#475569"
                      fontSize="12"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {pt.year}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="chart-pane">
            <div style={{ marginBottom: '16px' }}>
              <h2 className="section-title">Segment mix versus weighted benchmark</h2>
              <p className="section-subtitle">
                Comparing {selectedMarket.name} against the revenue-weighted average of filtered markets.
              </p>
            </div>

            <div className="map-legend" style={{ marginBottom: '18px' }}>
              <span className="legend-item">
                <span className="legend-swatch active" />
                {selectedMarket.name}
              </span>
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ backgroundColor: '#1D4ED8', border: '1px solid #1D4ED8' }}
                />
                Filtered weighted average
              </span>
            </div>

            <div className="bar-list" style={{ gap: '16px' }}>
              {segmentComparisons.map((item) => (
                <div key={item.label} className="bar-row" style={{ gap: '6px' }}>
                  <div className="bar-row-head">
                    <span className="bar-row-label">{item.label}</span>
                    <span className="bar-row-value">
                      {formatPercent(item.selected)}{' '}
                      <span style={{ color: 'var(--ink-secondary)', fontWeight: 400 }}>
                        / {formatPercent(item.benchmark)} avg.
                      </span>
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div className="bar-track" style={{ height: '7px' }} aria-hidden="true">
                      <div
                        className="bar-fill is-navy"
                        style={{ width: `${Math.min(100, item.selected)}%` }}
                      />
                    </div>
                    <div className="bar-track" style={{ height: '5px' }} aria-hidden="true">
                      <div
                        className="bar-fill"
                        style={{ width: `${Math.min(100, item.benchmark)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
