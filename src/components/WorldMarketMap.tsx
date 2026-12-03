import React, { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, Geometry } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import type { BoatingMarket, RegionName } from '../data/markets';
import { formatPercent, formatUsdBillions } from '../utils/formatters';

interface WorldMarketMapProps {
  markets: BoatingMarket[];
  selectedIsoNumeric: string;
  selectedRegion: RegionName | 'All regions';
  onSelectCountry: (isoNumeric: string) => void;
}

interface TooltipState {
  market: BoatingMarket;
  x: number;
  y: number;
}

const REGION_VIEW_TRANSFORMS: Record<
  RegionName | 'All regions',
  { scale: number; tx: number; ty: number }
> = {
  'All regions': { scale: 1, tx: 0, ty: 0 },
  'North America': { scale: 2.05, tx: -120, ty: -45 },
  Europe: { scale: 2.75, tx: -365, ty: -32 },
  'Asia-Pacific': { scale: 1.9, tx: -520, ty: -145 },
  'Middle East': { scale: 2.8, tx: -460, ty: -135 },
  'Latin America': { scale: 2.05, tx: -185, ty: -185 },
};

export const WorldMarketMap: React.FC<WorldMarketMapProps> = ({
  markets,
  selectedIsoNumeric,
  selectedRegion,
  onSelectCountry,
}) => {
  const [zoomOffset, setZoomOffset] = useState(0);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const marketByIso = useMemo(() => {
    const map = new Map<string, BoatingMarket>();
    for (const m of markets) {
      map.set(m.isoNumeric, m);
    }
    return map;
  }, [markets]);

  const { features, pathGenerator } = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const fc = feature(topology, topology.objects.countries);
    const filteredFeatures = fc.features.filter((f) => String(f.id) !== '010');

    const projection = geoNaturalEarth1().fitExtent(
      [
        [12, 12],
        [908, 428],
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

  const baseTransform = REGION_VIEW_TRANSFORMS[selectedRegion];
  const effectiveScale = Math.max(1, Math.min(3.4, baseTransform.scale + zoomOffset));
  const scaleRatio = effectiveScale / baseTransform.scale;
  const centerOffsetX = (920 * (1 - scaleRatio)) / 2;
  const centerOffsetY = (440 * (1 - scaleRatio)) / 2;
  const tx = baseTransform.tx * scaleRatio + centerOffsetX;
  const ty = baseTransform.ty * scaleRatio + centerOffsetY;

  const handleMouseMove = (
    event: React.MouseEvent<SVGPathElement>,
    market: BoatingMarket
  ) => {
    const rect = event.currentTarget.ownerSVGElement?.parentElement?.getBoundingClientRect();
    if (!rect) return;
    const rawX = event.clientX - rect.left + 14;
    const rawY = event.clientY - rect.top - 12;
    const clampedX = Math.min(rawX, rect.width - 216);
    const clampedY = Math.max(12, Math.min(rawY, rect.height - 115));
    setTooltip({ market, x: clampedX, y: clampedY });
  };

  return (
    <section className="surface" aria-label="Global recreational marine markets map">
      <div className="surface-header">
        <div>
          <h2 className="section-title">Global recreational marine markets</h2>
          <p className="section-subtitle">
            Select a highlighted country to inspect market sizing, tariffs, and compliance timelines.
          </p>
        </div>

        <div className="filter-group">
          <div className="map-legend" aria-label="Map legend">
            <span className="legend-item">
              <span className="legend-swatch active" />
              Selected country
            </span>
            <span className="legend-item">
              <span className="legend-swatch tracked" />
              Tracked market
            </span>
            <span className="legend-item">
              <span className="legend-swatch other" />
              Untracked
            </span>
          </div>

          <div className="segmented-control" role="group" aria-label="Map zoom controls">
            <button
              type="button"
              className="segmented-btn"
              onClick={() => setZoomOffset((prev) => Math.min(1.2, +(prev + 0.35).toFixed(2)))}
              aria-label="Zoom in map"
              title="Zoom in"
            >
              <Plus size={14} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="segmented-btn"
              onClick={() => setZoomOffset((prev) => Math.max(-1.0, +(prev - 0.35).toFixed(2)))}
              aria-label="Zoom out map"
              title="Zoom out"
            >
              <Minus size={14} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="segmented-btn"
              onClick={() => setZoomOffset(0)}
              aria-label="Reset map zoom"
              title="Reset view"
            >
              <RotateCcw size={14} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      <div
        className="map-canvas-wrap"
        onMouseLeave={() => setTooltip(null)}
      >
        <svg
          viewBox="0 0 920 440"
          className="world-map-svg"
          role="img"
          aria-label="Interactive world map of recreational boating markets"
        >
          <g
            transform={`translate(${tx}, ${ty}) scale(${effectiveScale})`}
            style={{ transition: 'transform 0.25s ease' }}
          >
            {features.map((feat, idx) => {
              const id = String(feat.id ?? idx).padStart(3, '0');
              const d = pathGenerator(feat);
              if (!d) return null;

              const market = marketByIso.get(id);
              const isActive = market?.isoNumeric === selectedIsoNumeric;

              if (!market) {
                return <path key={id} d={d} className="map-country-base" />;
              }

              return (
                <path
                  key={id}
                  d={d}
                  className={isActive ? 'map-country-active' : 'map-country-tracked'}
                  tabIndex={0}
                  role="button"
                  aria-label={`${market.name}: ${formatUsdBillions(market.marketSizeUsdBillions)} market size, ${formatPercent(market.importDutyPercent)} import duty`}
                  aria-pressed={isActive}
                  onClick={() => onSelectCountry(market.isoNumeric)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCountry(market.isoNumeric);
                    }
                  }}
                  onMouseMove={(e) => handleMouseMove(e, market)}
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
            <div className="map-tooltip-title">{tooltip.market.name}</div>
            <div className="map-tooltip-row">
              <span>Market size</span>
              <strong>{formatUsdBillions(tooltip.market.marketSizeUsdBillions)}</strong>
            </div>
            <div className="map-tooltip-row">
              <span>Import duty</span>
              <strong>{formatPercent(tooltip.market.importDutyPercent)}</strong>
            </div>
            <div className="map-tooltip-row">
              <span>Standard</span>
              <strong>{tooltip.market.certificationStandard}</strong>
            </div>
          </div>
        )}
      </div>

      <div className="surface-section" style={{ borderTop: '1px solid var(--border-hairline)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px',
            gap: '12px',
          }}
        >
          <h3 className="subsection-title" style={{ margin: 0 }}>
            Tracked markets directory
          </h3>
          <span className="kpi-detail">{markets.length} markets shown</span>
        </div>

        <div className="market-chip-grid" role="list" aria-label="Tracked boating markets">
          {markets.map((market) => {
            const isSelected = market.isoNumeric === selectedIsoNumeric;
            return (
              <button
                key={market.isoNumeric}
                type="button"
                className={`market-chip ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelectCountry(market.isoNumeric)}
              >
                <span className="market-chip-iso">{market.isoCode}</span>
                <span>{market.name}</span>
                <span className="market-chip-size">
                  {formatUsdBillions(market.marketSizeUsdBillions)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
