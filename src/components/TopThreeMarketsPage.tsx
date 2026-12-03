import React, { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, Geometry } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ArrowRight } from 'lucide-react';
import type {
  HomologationFramework,
  ProfilerAnswers,
  RankedMarketResult,
} from '../data/marketData';

interface TopThreeMarketsPageProps {
  answers: ProfilerAnswers;
  topThreeMarkets: RankedMarketResult[];
  onChangeAnswers: () => void;
  onOpenCountryDeepDive: (marketId: string) => void;
}

interface MapTooltipState {
  item: RankedMarketResult;
  x: number;
  y: number;
}

function formatEurMarketSize(eurMillions: number): string {
  if (eurMillions >= 1000) {
    return `€${(eurMillions / 1000).toFixed(2)}B`;
  }
  return `€${eurMillions.toLocaleString('en-US')}M`;
}

function formatHomologationLabel(framework: HomologationFramework): string {
  switch (framework) {
    case 'USCG / ABYC':
      return 'USCG & ABYC Standards';
    case 'EU RCD 2013/53/EU':
      return 'EU RCD 2013/53/EU';
    case 'UKCA':
      return 'UKCA Standards';
  }
}

function buildHullPropulsionFitLine(
  item: RankedMarketResult,
  answers: ProfilerAnswers
): string {
  const hull =
    answers.hullMaterial === 'Fiberglass / GRP'
      ? 'fiberglass / GRP'
      : answers.hullMaterial.toLowerCase();
  const prop = answers.propulsionSystem.toLowerCase();

  switch (item.market.isoCode) {
    case 'US':
      return `Strong U.S. coastal demand for ${hull} hulls paired with ${prop} powertrains.`;
    case 'NO':
      return `High Norwegian fjord appetite for ${hull} hulls running ${prop} propulsion.`;
    case 'DE':
      return `Established German coastal and lake demand for ${hull} craft with ${prop} systems.`;
    case 'SE':
      return `Fast archipelago adoption in Sweden for ${hull} boats equipped with ${prop} drive.`;
    case 'GB':
      return `Consistent UK South Coast demand for seaworthy ${hull} hulls with ${prop} propulsion.`;
  }
}

export const TopThreeMarketsPage: React.FC<TopThreeMarketsPageProps> = ({
  answers,
  topThreeMarkets,
  onChangeAnswers,
  onOpenCountryDeepDive,
}) => {
  const [tooltip, setTooltip] = useState<MapTooltipState | null>(null);

  const rankedByIsoNumeric = useMemo(() => {
    const map = new Map<string, RankedMarketResult>();
    for (const item of topThreeMarkets) {
      map.set(item.market.isoNumeric, item);
    }
    return map;
  }, [topThreeMarkets]);

  const { features, pathGenerator } = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const fc = feature(topology, topology.objects.countries);
    const filteredFeatures = fc.features.filter((f) => String(f.id) !== '010');

    const projection = geoNaturalEarth1().fitExtent(
      [
        [14, 14],
        [946, 396],
      ],
      {
        type: 'FeatureCollection',
        features: filteredFeatures,
      }
    );

    return {
      features: filteredFeatures as Feature<Geometry>[],
      pathGenerator: geoPath().projection(projection),
    };
  }, []);

  const handleMouseMove = (
    event: React.MouseEvent<SVGPathElement>,
    item: RankedMarketResult
  ) => {
    const container = event.currentTarget.ownerSVGElement?.parentElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const rawX = event.clientX - rect.left + 14;
    const rawY = event.clientY - rect.top - 12;
    const clampedX = Math.max(12, Math.min(rawX, rect.width - 228));
    const clampedY = Math.max(12, Math.min(rawY, rect.height - 118));
    setTooltip({ item, x: clampedX, y: clampedY });
  };

  return (
    <div className="page-two-container">
      <div className="profile-summary-strip" role="region" aria-label="Active vessel profile summary">
        <div className="profile-summary-content">
          <span className="profile-summary-label">Active vessel profile</span>
          <span className="profile-summary-values tabular">
            {answers.hullMaterial} · {answers.vesselLength} · {answers.propulsionSystem} ·{' '}
            {answers.exportPriority}
          </span>
        </div>
        <button
          type="button"
          className="btn-link"
          onClick={onChangeAnswers}
        >
          Change answers
        </button>
      </div>

      <div className="page-two-header">
        <h1 className="profiler-heading">Top 3 market opportunities</h1>
        <p className="profiler-subtitle">
          Target export destinations ranked for your Finnish boatbuilding specification and commercial priority.
        </p>
      </div>

      <section className="surface" style={{ borderRadius: '8px' }} aria-label="Top 3 export markets world map">
        <div className="surface-header">
          <div>
            <h2 className="section-title">Recommended export footprint</h2>
            <p className="section-subtitle">
              Hover over a highlighted market for sizing details, or select a country to open its deep-dive.
            </p>
          </div>

          <div className="map-legend" aria-label="Map ranking legend">
            <span className="legend-item">
              <span className="legend-swatch rank-1" />
              Rank #1 market
            </span>
            <span className="legend-item">
              <span className="legend-swatch rank-2-3" />
              Ranks #2 and #3
            </span>
            <span className="legend-item">
              <span className="legend-swatch non-target" />
              Other countries
            </span>
          </div>
        </div>

        <div
          className="map-canvas-wrap"
          style={{ padding: '16px 20px 14px' }}
          onMouseLeave={() => setTooltip(null)}
        >
          <svg
            viewBox="0 0 960 410"
            className="world-map-svg"
            role="img"
            aria-label="World map highlighting top 3 recommended boat export markets"
          >
            <g>
              {features.map((feat, idx) => {
                const id = String(feat.id ?? idx).padStart(3, '0');
                const d = pathGenerator(feat);
                if (!d) return null;

                const ranked = rankedByIsoNumeric.get(id);
                if (!ranked) {
                  return <path key={id} d={d} className="map-country-neutral" />;
                }

                const isRankOne = ranked.rank === 1;
                return (
                  <path
                    key={id}
                    d={d}
                    className={isRankOne ? 'map-country-rank-1' : 'map-country-rank-2-3'}
                    tabIndex={0}
                    role="button"
                    aria-label={`Rank ${ranked.rank}: ${ranked.market.name}, estimated market size ${formatEurMarketSize(ranked.market.addressableMarketEurMillions)}, ${formatHomologationLabel(ranked.market.homologationFramework)}`}
                    onClick={() => onOpenCountryDeepDive(ranked.market.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenCountryDeepDive(ranked.market.id);
                      }
                    }}
                    onMouseMove={(e) => handleMouseMove(e, ranked)}
                    onMouseLeave={() => setTooltip(null)}
                  />
                );
              })}
            </g>
          </svg>

          {tooltip && (
            <div
              className="map-tooltip"
              style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
              role="status"
            >
              <div className="map-tooltip-head">
                <span className="rank-badge tabular">Rank #{tooltip.item.rank}</span>
                <span className="map-tooltip-title" style={{ margin: 0 }}>
                  {tooltip.item.market.name}
                </span>
              </div>
              <div className="map-tooltip-row">
                <span>Estimated market size</span>
                <strong>{formatEurMarketSize(tooltip.item.market.addressableMarketEurMillions)}</strong>
              </div>
              <div className="map-tooltip-row">
                <span>Homologation</span>
                <strong>{formatHomologationLabel(tooltip.item.market.homologationFramework)}</strong>
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        className="top-three-grid"
        aria-label="Top 3 recommended market cards"
      >
        {topThreeMarkets.map((item) => (
          <article key={item.market.id} className="market-rank-card">
            <div className="market-rank-card-header">
              <span className="rank-badge tabular">Rank #{item.rank}</span>
              <h2 className="market-rank-country">{item.market.name}</h2>
            </div>

            <div className="market-rank-card-body">
              <div className="market-rank-metric">
                <span className="metric-label">Estimated market size</span>
                <span className="market-rank-size tabular">
                  {formatEurMarketSize(item.market.addressableMarketEurMillions)}
                </span>
              </div>

              <div className="market-rank-metric">
                <span className="metric-label">Required homologation</span>
                <span className="market-rank-standard">
                  {formatHomologationLabel(item.market.homologationFramework)}
                </span>
              </div>

              <p className="market-rank-fit">
                {buildHullPropulsionFitLine(item, answers)}
              </p>
            </div>

            <div className="market-rank-card-footer">
              <button
                type="button"
                className="btn-primary market-rank-cta"
                onClick={() => onOpenCountryDeepDive(item.market.id)}
              >
                Open Country Deep-Dive
                <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};
