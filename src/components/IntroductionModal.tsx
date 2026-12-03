import React, { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import type {
  LocalDealerPartner,
  ProfilerAnswers,
  TargetExportMarket,
} from '../data/marketData';
import { formatHomologationStandard } from '../utils/advisorResponses';

interface IntroductionModalProps {
  partner: LocalDealerPartner | null;
  market: TargetExportMarket;
  answers: ProfilerAnswers;
  onClose: () => void;
  onSubmitted: (partnerId: string) => void;
}

function buildDefaultMessage(
  partner: LocalDealerPartner,
  market: TargetExportMarket,
  answers: ProfilerAnswers
): string {
  const standard = formatHomologationStandard(market.homologationFramework);
  return `Dear ${partner.contactPerson},\n\nWe are a Finnish boatbuilder evaluating ${market.name} distribution for our ${answers.vesselLength} ${answers.hullMaterial} line (${answers.propulsionSystem} propulsion). Given ${partner.companyName}'s focus on ${partner.boatSegment} in ${partner.city}, we would welcome an introductory call regarding ${standard} delivery timelines and regional dealer terms.\n\nBest regards,`;
}

export const IntroductionModal: React.FC<IntroductionModalProps> = ({
  partner,
  market,
  answers,
  onClose,
  onSubmitted,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [shipyardName, setShipyardName] = useState('Nordic Craft Finland Oy');
  const [senderEmail, setSenderEmail] = useState('export@nordiccraft-example.fi');
  const [message, setMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (partner) {
      setMessage(buildDefaultMessage(partner, market, answers));
      setSubmittedRef(null);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [partner, market, answers]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!partner) return;
    const refNumber = `BME-${market.isoCode}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setSubmittedRef(refNumber);
    onSubmitted(partner.id);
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
      aria-labelledby="intro-modal-title"
    >
      {partner && (
        <>
          <div className="modal-header">
            <div>
              <h2 id="intro-modal-title" className="section-title">
                {submittedRef ? 'Introduction request sent' : 'Request partner introduction'}
              </h2>
              <p className="section-subtitle">
                {partner.companyName} · {partner.city}, {market.name}
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary btn-sm"
              style={{ padding: '0 8px' }}
              onClick={onClose}
              aria-label="Close modal"
            >
              <X size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          {submittedRef ? (
            <>
              <div className="modal-body">
                <div className="confirm-strip">
                  <span className="confirm-icon" aria-hidden="true">
                    <Check size={15} strokeWidth={2} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--brand-navy)', fontSize: '14px' }}>
                      Introduction queued for {partner.contactPerson}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                      Reference <span className="tabular" style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>{submittedRef}</span> · Expect direct follow-up within 2 business days.
                    </div>
                  </div>
                </div>

                <div className="kv-list" style={{ paddingTop: '4px' }}>
                  <div className="kv-row">
                    <span className="kv-key">Recipient partner</span>
                    <span className="kv-val">{partner.companyName} ({partner.partnerType})</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-key">Primary contact</span>
                    <span className="kv-val">{partner.contactPerson} · {partner.contactRole}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-key">Shipyard sender</span>
                    <span className="kv-val">{shipyardName} ({senderEmail})</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-key">Attached vessel profile</span>
                    <span className="kv-val tabular">
                      {answers.hullMaterial} · {answers.vesselLength} · {answers.propulsionSystem}
                    </span>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-primary" onClick={onClose}>
                  Done
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="profile-summary-strip" style={{ padding: '10px 14px' }}>
                  <div className="profile-summary-content" style={{ gap: '8px' }}>
                    <span className="profile-summary-label">Pre-filled vessel profile</span>
                    <span className="profile-summary-values tabular">
                      {answers.hullMaterial} · {answers.vesselLength} · {answers.propulsionSystem} ·{' '}
                      {answers.exportPriority}
                    </span>
                  </div>
                </div>

                <div className="modal-form-grid">
                  <div className="form-field">
                    <label htmlFor="intro-shipyard" className="form-label">
                      Finnish shipyard or brand name
                    </label>
                    <input
                      id="intro-shipyard"
                      type="text"
                      required
                      className="text-input"
                      value={shipyardName}
                      onChange={(e) => setShipyardName(e.target.value)}
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="intro-email" className="form-label">
                      Your business email
                    </label>
                    <input
                      id="intro-email"
                      type="email"
                      required
                      className="text-input"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="intro-recipient" className="form-label">
                    Direct recipient
                  </label>
                  <input
                    id="intro-recipient"
                    type="text"
                    readOnly
                    className="text-input"
                    style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--ink-secondary)' }}
                    value={`${partner.contactPerson} (${partner.contactRole}) · ${partner.email}`}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="intro-message" className="form-label">
                    Introduction note
                  </label>
                  <textarea
                    id="intro-message"
                    rows={6}
                    required
                    className="textarea-input"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Send introduction request
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </dialog>
  );
};
