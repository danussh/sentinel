import { X } from 'lucide-react';
import type { ClientRecord } from '../types';
import { validateRiskClassification } from '../riskEngine';

interface ClientDetailModalProps {
  client: ClientRecord | null;
  onClose: () => void;
}

export default function ClientDetailModal({ client, onClose }: ClientDetailModalProps) {
  if (!client) return null;

  const validation = validateRiskClassification(client);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-6 overflow-y-auto">
      <div className="bg-card rounded-lg w-full max-w-2xl my-auto shadow-xl animate-in">
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b border-neutral/10">
          <div>
            <h2 className="text-[20px] font-bold text-text">{client.client_name}</h2>
            <p className="text-[13px] text-neutral mt-1">
              {client.client_id} · {client.branch} · {client.onboarding_date}
            </p>
          </div>
          <button
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-background transition-colors"
          >
            <X className="w-5 h-5 text-neutral" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Mismatch Alert Banner */}
          {!validation.isValid && (
            <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 flex items-start gap-3">
              <span className="text-warning text-[18px] flex-shrink-0">⚠️</span>
              <div className="text-[13px]">
                <div className="font-semibold text-warning mb-1">Risk tier mismatch — regulatory finding</div>
                <div className="text-neutral">
                  Recorded as <strong className={`${
                    client.risk_classification === 'HIGH' ? 'text-error' :
                    client.risk_classification === 'MEDIUM' ? 'text-warning' :
                    'text-success'
                  }`}>{client.risk_classification}</strong> but SENTINEL computes <strong className={`${
                    validation.expectedRisk === 'HIGH' ? 'text-error' :
                    validation.expectedRisk === 'MEDIUM' ? 'text-warning' :
                    'text-success'
                  }`}>{validation.expectedRisk}</strong>. This record requires review.
                </div>
              </div>
            </div>
          )}

          {/* Risk Classification */}
          <div>
            <h3 className="text-[11px] font-semibold text-neutral uppercase tracking-wide mb-3 pb-2 border-b border-neutral/10">
              SENTINEL Risk Classification
            </h3>
            
            <div className="grid grid-cols-2 gap-4 mb-3">
              {/* Computed Tier */}
              <div>
                <div className="text-[11px] font-semibold text-neutral uppercase tracking-wide mb-2">
                  Computed Tier
                </div>
                <div className={`text-[32px] font-bold leading-none ${
                  validation.expectedRisk === 'HIGH' ? 'text-error' :
                  validation.expectedRisk === 'MEDIUM' ? 'text-warning' :
                  'text-success'
                }`}>
                  {validation.expectedRisk}
                </div>
              </div>

              {/* Recorded Tier */}
              <div>
                <div className="text-[11px] font-semibold text-neutral uppercase tracking-wide mb-2">
                  Recorded Tier
                </div>
                <div className={`text-[32px] font-bold leading-none ${
                  client.risk_classification === 'HIGH' ? 'text-error' :
                  client.risk_classification === 'MEDIUM' ? 'text-warning' :
                  'text-success'
                }`}>
                  {client.risk_classification}
                </div>
              </div>
            </div>

            {validation.expectedRisk === 'MEDIUM' && (
              <div className="mt-3 space-y-1">
                {client.client_type === 'ENTITY' && (
                  <div className="flex items-start gap-2 text-[12px] text-neutral">
                    <span className="text-warning">●</span>
                    <span>Client type = ENTITY</span>
                  </div>
                )}
                {['Brazil', 'Turkey', 'South Africa', 'Mexico', 'UAE', 'China'].includes(client.country_of_tax_residence) && (
                  <div className="flex items-start gap-2 text-[12px] text-neutral">
                    <span className="text-warning">●</span>
                    <span>Country: {client.country_of_tax_residence} (elevated jurisdiction)</span>
                  </div>
                )}
                {client.annual_income > 500000 && ['Inheritance', 'Gift', 'Other'].includes(client.source_of_funds) && (
                  <div className="flex items-start gap-2 text-[12px] text-neutral">
                    <span className="text-warning">●</span>
                    <span>Income £{client.annual_income.toLocaleString()} + {client.source_of_funds}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Client Details */}
          <div>
            <h3 className="text-[11px] font-semibold text-neutral uppercase tracking-wide mb-3 pb-2 border-b border-neutral/10">
              Client Details
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Client Name</label>
                <div className="text-[14px] font-medium text-text">{client.client_name}</div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Client Type</label>
                <div className={`inline-block px-3 py-1 rounded text-[11px] font-semibold uppercase ${
                  client.client_type === 'ENTITY' ? 'bg-primary/10 text-primary' : 'bg-primary-light/10 text-primary-light'
                }`}>
                  {client.client_type}
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Country of Tax Residence</label>
                <div className="text-[14px] font-medium text-text">{client.country_of_tax_residence}</div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Annual Income / Revenue</label>
                <div className="text-[14px] font-medium text-text">£{client.annual_income.toLocaleString()}</div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Source of Funds</label>
                <div className="text-[14px] font-medium text-text">{client.source_of_funds}</div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Branch</label>
                <div className="text-[14px] font-medium text-text">{client.branch}</div>
              </div>
            </div>
          </div>

          {/* Screening Flags */}
          <div>
            <h3 className="text-[11px] font-semibold text-neutral uppercase tracking-wide mb-3 pb-2 border-b border-neutral/10">
              Screening Flags
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">PEP Status</label>
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${client.pep_status ? 'bg-error' : 'bg-success'}`}></span>
                  <span className={`text-[13px] font-semibold ${client.pep_status ? 'text-error' : 'text-success'}`}>
                    {client.pep_status ? 'TRUE' : 'FALSE'}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Sanctions Match</label>
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${client.sanctions_screening_match ? 'bg-error' : 'bg-success'}`}></span>
                  <span className={`text-[13px] font-semibold ${client.sanctions_screening_match ? 'text-error' : 'text-success'}`}>
                    {client.sanctions_screening_match ? 'TRUE' : 'FALSE'}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Adverse Media</label>
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${client.adverse_media_flag ? 'bg-error' : 'bg-success'}`}></span>
                  <span className={`text-[13px] font-semibold ${client.adverse_media_flag ? 'text-error' : 'text-success'}`}>
                    {client.adverse_media_flag ? 'TRUE' : 'FALSE'}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Documentation Complete</label>
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${client.documentation_complete ? 'bg-success' : 'bg-warning'}`}></span>
                  <span className={`text-[13px] font-semibold ${client.documentation_complete ? 'text-success' : 'text-warning'}`}>
                    {client.documentation_complete ? 'TRUE' : 'FALSE'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Compliance Record */}
          <div>
            <h3 className="text-[11px] font-semibold text-neutral uppercase tracking-wide mb-3 pb-2 border-b border-neutral/10">
              Compliance Record
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">KYC Status</label>
                <div className={`inline-block px-3 py-1 rounded text-[11px] font-semibold uppercase ${
                  client.kyc_status === 'APPROVED' ? 'bg-success/10 text-success' :
                  client.kyc_status === 'PENDING' ? 'bg-warning/10 text-warning' :
                  client.kyc_status === 'REJECTED' ? 'bg-error/10 text-error' :
                  'bg-primary/10 text-primary'
                }`}>
                  {client.kyc_status}
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Onboarding Date</label>
                <div className="text-[14px] font-medium text-text">{client.onboarding_date}</div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">ID Verification Date</label>
                <div className={`text-[14px] font-medium ${client.id_verification_date ? 'text-text' : 'text-warning'}`}>
                  {client.id_verification_date || 'Not recorded'}
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-neutral block mb-1">Relationship Manager</label>
                <div className="text-[14px] font-medium text-text">{client.relationship_manager}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t border-neutral/10">
          <button
            onClick={onClose}
            className="bg-primary hover:bg-primary-light text-white px-6 py-3 rounded-lg font-medium text-[15px] min-h-[48px] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
