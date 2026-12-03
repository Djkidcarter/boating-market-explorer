import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { BoatingMarket } from '../data/markets';
import {
  formatDays,
  formatFleetThousands,
  formatPercent,
  formatUsdBillions,
} from '../utils/formatters';

interface ExportBriefModalProps {
  open: boolean;
  selectedMarket: BoatingMarket;
  filteredMarkets: BoatingMarket[];
  onClose: () => void;
}

export const ExportBriefModal: React.FC<ExportBriefModalProps> = ({
  open,
  selectedMarket,
  filteredMarkets,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [format, setFormat] = useState<'brief' | 'csv'>('brief');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const content = useMemo(() => {
    if (format === 'brief') {
      const m = selectedMarket;
      const totalDays = m.customsClearanceDays + m.registrationDays;
      return [
        `Boating Market Explorer — Market brief`,
        `Country: ${m.name} (${m.isoCode}) | Region: ${m.region}`,
        ``,
        `Market sizing and growth`,
        `- 2025 market size: ${formatUsdBillions(m.marketSizeUsdBillions)}`,
        `- Five-year CAGR: ${formatPercent(m.cagrPercent, true)}`,
        `- 2030 forecast: ${formatUsdBillions(m.forecastUsdBillions[m.forecastUsdBillions.length - 1].value)}`,
        `- Registered fleet: ${formatFleetThousands(m.registeredFleetThousands)} vessels`,
        `- Marina capacity: ${formatFleetThousands(m.marinaBerthsThousands)} berths`,
        ``,
        `Tariffs and regulatory compliance`,
        `- Import duty (HS 8903): ${formatPercent(m.importDutyPercent)}`,
        `- ${m.vatLabel}: ${formatPercent(m.vatOrGstPercent)}`,
        `- Certification standard: ${m.certificationStandard}`,
        `- Customs clearance: ${formatDays(m.customsClearanceDays)}`,
        `- Vessel registration: ${formatDays(m.registrationDays)} (Total: ${formatDays(totalDays)})`,
        ``,
        `Segment share breakdown`,
        `- Outboards and day cruisers: ${m.segmentMix.outboards}%`,
        `- Motor yachts and cruisers: ${m.segmentMix.motorYachts}%`,
        `- Sailing yachts: ${m.segmentMix.sailingYachts}%`,
        `- Personal watercraft and tenders: ${m.segmentMix.pwcAndTenders}%`,
        `- Electric and hybrid propulsion share: ${formatPercent(m.segmentMix.electricShare)}`,
        ``,
        `Market notes`,
        `${m.summary}`,
        `Compliance: ${m.complianceNote}`,
        `Primary hubs: ${m.primaryHubs} | Peak season: ${m.peakSeason}`,
      ].join('\n');
    }

    const header = [
      'Country',
      'ISO',
      'Region',
      'MarketSizeUsdBillions',
      'CagrPercent',
      'ImportDutyPercent',
      'VatOrGstPercent',
      'CertificationStandard',
      'CustomsClearanceDays',
      'RegistrationDays',
      'ElectricSharePercent',
    ].join(',');

    const rows = filteredMarkets.map((m) =>
      [
        `"${m.name}"`,
        m.isoCode,
        `"${m.region}"`,
        m.marketSizeUsdBillions.toFixed(1),
        m.cagrPercent.toFixed(1),
        m.importDutyPercent.toFixed(1),
        m.vatOrGstPercent.toFixed(1),
        `"${m.certificationStandard}"`,
        m.customsClearanceDays,
        m.registrationDays,
        m.segmentMix.electricShare.toFixed(1),
      ].join(',')
    );

    return [header, ...rows].join('\n');
  }, [format, selectedMarket, filteredMarkets]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const filename =
      format === 'brief'
        ? `boating-market-brief-${selectedMarket.isoCode.toLowerCase()}.txt`
        : 'boating-markets-dataset.csv';
    const blob = new Blob([content], {
      type: format === 'brief' ? 'text/plain;charset=utf-8' : 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby="export-modal-title"
    >
      <div className="modal-header">
        <div>
          <h2 id="export-modal-title" className="section-title">
            Export market brief
          </h2>
          <p className="section-subtitle">
            Copy or download structured figures for reporting and trade analysis.
          </p>
        </div>

        <button
          type="button"
          className="btn-secondary btn-sm"
          style={{ padding: '0 8px' }}
          onClick={onClose}
          aria-label="Close export dialog"
        >
          <X size={15} strokeWidth={1.75} />
        </button>
      </div>

      <div className="modal-body">
        <div className="segmented-control" role="group" aria-label="Export format">
          <button
            type="button"
            className={`segmented-btn ${format === 'brief' ? 'is-selected' : ''}`}
            onClick={() => setFormat('brief')}
            aria-pressed={format === 'brief'}
          >
            Country brief ({selectedMarket.name})
          </button>
          <button
            type="button"
            className={`segmented-btn ${format === 'csv' ? 'is-selected' : ''}`}
            onClick={() => setFormat('csv')}
            aria-pressed={format === 'csv'}
          >
            Filtered dataset CSV ({filteredMarkets.length} markets)
          </button>
        </div>

        <pre className="brief-preview">{content}</pre>
      </div>

      <div className="modal-footer">
        <button type="button" className="btn-secondary" onClick={handleCopy}>
          {copied ? <Check size={14} strokeWidth={1.75} /> : <Copy size={14} strokeWidth={1.75} />}
          {copied ? 'Copied' : 'Copy text'}
        </button>
        <button type="button" className="btn-primary" onClick={handleDownload}>
          <Download size={14} strokeWidth={1.75} />
          Download {format === 'brief' ? 'brief' : 'CSV'}
        </button>
      </div>
    </dialog>
  );
};
