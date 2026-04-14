import type { ClientRecord } from '../types';
import { validateRiskClassification } from '../riskEngine';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface StatsProps {
  clients: ClientRecord[];
}

export default function Stats({ clients }: StatsProps) {
  const totalClients = clients.length;
  const highRisk = clients.filter(c => c.risk_classification === 'HIGH').length;
  const mediumRisk = clients.filter(c => c.risk_classification === 'MEDIUM').length;
  const lowRisk = clients.filter(c => c.risk_classification === 'LOW').length;
  
  const misclassified = clients.filter(c => !validateRiskClassification(c).isValid).length;
  const approved = clients.filter(c => c.kyc_status === 'APPROVED').length;
  const pending = clients.filter(c => c.kyc_status === 'PENDING').length;
  
  // Additional data quality checks
  const missingRM = clients.filter(c => !c.relationship_manager || c.relationship_manager.trim() === '').length;
  const approvedNoID = clients.filter(c => c.kyc_status === 'APPROVED' && (!c.id_verification_date || c.id_verification_date.trim() === '')).length;

  return (
    <>
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-card rounded-lg p-5 border border-neutral/10" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="text-[13px] font-medium text-neutral mb-2 uppercase tracking-wide">Total Clients</div>
        <div className="text-[32px] font-bold text-text leading-none">{totalClients}</div>
      </div>
      
      <div className="bg-card rounded-lg p-5 border border-neutral/10" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="text-[13px] font-medium text-neutral mb-3 uppercase tracking-wide">Risk Distribution</div>
        <div className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="w-4 h-4 rounded-full bg-error mb-1"></div>
            <span className="text-[32px] font-bold text-text">{highRisk}</span>
            <span className="text-[11px] text-neutral">HIGH</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-4 h-4 rounded-full bg-warning mb-1"></div>
            <span className="text-[32px] font-bold text-text">{mediumRisk}</span>
            <span className="text-[11px] text-neutral">MED</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-4 h-4 rounded-full bg-success mb-1"></div>
            <span className="text-[32px] font-bold text-text">{lowRisk}</span>
            <span className="text-[11px] text-neutral">LOW</span>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-lg p-5 border border-neutral/10" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="text-[13px] font-medium text-neutral mb-3 uppercase tracking-wide">KYC Status</div>
        <div className="flex gap-4">
          <div className="flex flex-col items-center">
            <CheckCircle className="w-5 h-5 text-success mb-1" />
            <span className="text-[32px] font-bold text-text">{approved}</span>
            <span className="text-[11px] text-neutral">Approved</span>
          </div>
          <div className="flex flex-col items-center">
            <Clock className="w-5 h-5 text-warning mb-1" />
            <span className="text-[32px] font-bold text-text">{pending}</span>
            <span className="text-[11px] text-neutral">Pending</span>
          </div>
        </div>
      </div>

      {misclassified > 0 && (
        <div className="bg-error/10 border-2 border-error/40 rounded-lg p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-error" />
            <div className="text-[13px] font-semibold text-error uppercase tracking-wide">Data Quality Alert</div>
          </div>
          <div className="text-[32px] font-bold text-error leading-none mb-1">{misclassified}</div>
          <div className="text-[13px] text-error/80">Misclassified records</div>
        </div>
      )}
    </div>

    {/* Risk Mismatch Alert */}
    {misclassified > 0 && (
      <div className="bg-error/5 border border-error/20 rounded-lg p-4 mb-4 flex items-start gap-3" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <AlertTriangle className="w-5 h-5 text-error flex-shrink-0 mt-0.5" />
        <div className="text-[13px] text-error">
          <strong className="font-semibold">{misclassified} records have a risk tier mismatch</strong> — recorded classification does not match computed SENTINEL criteria. These are potential compliance findings.
        </div>
      </div>
    )}

    {/* Data Quality Issues Alert */}
    {(missingRM > 0 || approvedNoID > 0) && (
      <div className="bg-warning/5 border border-warning/20 rounded-lg p-4 mb-4 flex items-start gap-3" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
        <div className="text-[13px] text-warning">
          <strong className="font-semibold">Data quality findings detected in imported records:</strong>
          {' '}
          {missingRM > 0 && `${missingRM} records missing relationship manager`}
          {missingRM > 0 && approvedNoID > 0 && '; '}
          {approvedNoID > 0 && `${approvedNoID} APPROVED records with no ID verification date`}.
        </div>
      </div>
    )}
    </>
  );
}
