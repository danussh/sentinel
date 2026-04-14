import { useState } from 'react';
import type { ClientRecord } from '../types';
import { validateRiskClassification } from '../riskEngine';

interface AuditViewProps {
  clients: ClientRecord[];
  onRowClick: (client: ClientRecord) => void;
}

export default function AuditView({ clients, onRowClick }: AuditViewProps) {
  const [branchFilter, setBranchFilter] = useState('');
  const [issueFilter, setIssueFilter] = useState('');

  // Filter and sort clients
  let filteredClients = [...clients].sort((a, b) => b.onboarding_date.localeCompare(a.onboarding_date));
  
  if (branchFilter) {
    filteredClients = filteredClients.filter(c => c.branch === branchFilter);
  }

  // Apply issue filter
  if (issueFilter === 'mismatch') {
    filteredClients = filteredClients.filter(c => !validateRiskClassification(c).isValid);
  } else if (issueFilter === 'missing') {
    filteredClients = filteredClients.filter(c => 
      !c.relationship_manager || 
      (!c.id_verification_date && c.kyc_status === 'APPROVED')
    );
  } else if (issueFilter === 'issues') {
    filteredClients = filteredClients.filter(c => {
      const validation = validateRiskClassification(c);
      return !validation.isValid || 
             !c.relationship_manager || 
             (!c.id_verification_date && c.kyc_status === 'APPROVED') ||
             !c.documentation_complete;
    });
  }

  // Count findings in filtered results
  const findingsCount = filteredClients.filter(c => {
    const validation = validateRiskClassification(c);
    return !validation.isValid || 
           !c.relationship_manager || 
           (!c.id_verification_date && c.kyc_status === 'APPROVED') ||
           !c.documentation_complete;
  }).length;

  return (
    <div>
      {/* Toolbar */}
      <div className="bg-card rounded-lg p-4 mb-4 flex items-center gap-3 flex-wrap border border-neutral/10" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="flex-1 text-[13px] text-neutral">
          🔍 Audit-ready view · All records with compliance findings highlighted · Sorted by date
        </div>
        <select
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
          className="px-3 py-2 border border-neutral/30 rounded-lg text-[13px] min-h-[44px] bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="">All Branches</option>
          <option>Canary Wharf</option>
          <option>Mayfair</option>
          <option>Edinburgh</option>
          <option>Manchester</option>
        </select>
        <select
          value={issueFilter}
          onChange={(e) => setIssueFilter(e.target.value)}
          className="px-3 py-2 border border-neutral/30 rounded-lg text-[13px] min-h-[44px] bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="">All records</option>
          <option value="mismatch">Tier mismatches only</option>
          <option value="missing">Missing fields only</option>
          <option value="issues">Any finding</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg overflow-hidden border border-neutral/10" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-background border-b border-neutral/10">
              <tr>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">ID</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">Client</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">Branch</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">RM</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">Date</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">Recorded Tier</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">Computed Tier</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">KYC</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">ID Verified</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">Docs</th>
                <th className="px-3 py-3 text-left font-semibold text-[11px] uppercase tracking-wide text-neutral">Findings</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => {
                const validation = validateRiskClassification(client);
                const mismatch = !validation.isValid;
                const missingRM = !client.relationship_manager;
                const missingID = !client.id_verification_date && client.kyc_status === 'APPROVED';
                const incompleteDocs = !client.documentation_complete;
                const hasFinding = mismatch || missingRM || missingID || incompleteDocs;

                const findings: string[] = [];
                if (mismatch) findings.push(`Tier mismatch: recorded ${client.risk_classification}, computed ${validation.expectedRisk}`);
                if (missingRM) findings.push('No RM recorded');
                if (missingID) findings.push('APPROVED without ID verification date');
                if (incompleteDocs) findings.push('Docs incomplete');

                return (
                  <tr
                    key={client.client_id}
                    onClick={() => onRowClick(client)}
                    className={`border-b border-neutral/10 hover:bg-primary/5 transition-colors cursor-pointer ${
                      hasFinding ? 'bg-warning/5' : ''
                    }`}
                  >
                    <td className="px-3 py-3 font-mono text-[11px] text-neutral">{client.client_id}</td>
                    <td className="px-3 py-3 font-medium">{client.client_name}</td>
                    <td className="px-3 py-3 text-[12px] text-neutral">{client.branch}</td>
                    <td className="px-3 py-3 text-[12px]">
                      {client.relationship_manager || <span className="text-error font-semibold">MISSING</span>}
                    </td>
                    <td className="px-3 py-3 text-[11px] text-neutral">{client.onboarding_date}</td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wide ${
                        client.risk_classification === 'HIGH' ? 'bg-error/15 text-error' :
                        client.risk_classification === 'MEDIUM' ? 'bg-warning/15 text-warning' :
                        'bg-success/15 text-success'
                      }`}>
                        {client.risk_classification}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wide ${
                        validation.expectedRisk === 'HIGH' ? 'bg-error/15 text-error' :
                        validation.expectedRisk === 'MEDIUM' ? 'bg-warning/15 text-warning' :
                        'bg-success/15 text-success'
                      }`}>
                        {validation.expectedRisk}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wide ${
                        client.kyc_status === 'APPROVED' ? 'bg-success/15 text-success' :
                        client.kyc_status === 'PENDING' ? 'bg-warning/15 text-warning' :
                        client.kyc_status === 'REJECTED' ? 'bg-error/15 text-error' :
                        'bg-primary/15 text-primary'
                      }`}>
                        {client.kyc_status === 'ENHANCED_DUE_DILIGENCE' ? 'EDD' : client.kyc_status}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[11px] text-neutral">
                      {client.id_verification_date || (
                        client.kyc_status === 'APPROVED' ? 
                        <span className="text-error font-semibold">MISSING</span> : 
                        '—'
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {client.documentation_complete ? '✓' : <span className="text-warning">⚠</span>}
                    </td>
                    <td className="px-3 py-3 text-[11px]">
                      {findings.length > 0 ? (
                        <div className="space-y-1">
                          {findings.map((f, i) => (
                            <div key={i} className={
                              f.includes('Tier mismatch') ? 'text-error' :
                              f.includes('MISSING') ? 'text-error' :
                              'text-warning'
                            }>
                              {f.includes('Tier mismatch') && '⚠ '}
                              {f.includes('MISSING') && '⚠ '}
                              {f.includes('incomplete') && '⚑ '}
                              {f}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-success">✓ Clean</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 bg-background border-t border-neutral/10 flex justify-between items-center text-[12px] text-neutral">
          <span>
            Showing {filteredClients.length} of {clients.length} records
            {findingsCount > 0 && ` · ${findingsCount} with findings`}
          </span>
          <span className="text-[11px]">MLR 2017 / FCA SYSC compliance view</span>
        </div>
      </div>
    </div>
  );
}
