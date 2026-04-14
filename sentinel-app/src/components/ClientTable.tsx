import type { ClientRecord } from '../types';
import { validateRiskClassification } from '../riskEngine';
import { AlertTriangle } from 'lucide-react';

interface ClientTableProps {
  clients: ClientRecord[];
  onRowClick?: (client: ClientRecord) => void;
}

export default function ClientTable({ clients, onRowClick }: ClientTableProps) {
  return (
    <div className="bg-card rounded-lg overflow-hidden border border-neutral/10" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <div className="overflow-x-auto">
        <table className="w-full text-[15px]">
          <thead className="bg-primary text-white">
            <tr>
              <th className="px-3 py-2 text-left font-semibold text-[12px] uppercase tracking-wide">Client ID</th>
              <th className="px-3 py-2 text-left font-semibold text-[12px] uppercase tracking-wide">Name</th>
              <th className="px-3 py-2 text-left font-semibold text-[12px] uppercase tracking-wide">Type</th>
              <th className="px-3 py-2 text-left font-semibold text-[12px] uppercase tracking-wide">Country</th>
              <th className="px-3 py-2 text-left font-semibold text-[12px] uppercase tracking-wide">Risk</th>
              <th className="px-3 py-2 text-left font-semibold text-[12px] uppercase tracking-wide">KYC Status</th>
              <th className="px-3 py-2 text-left font-semibold text-[12px] uppercase tracking-wide">Branch</th>
              <th className="px-3 py-2 text-left font-semibold text-[12px] uppercase tracking-wide">RM</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => {
              const validation = validateRiskClassification(client);
              const isInvalid = !validation.isValid;
              
              return (
                <tr
                  key={client.client_id}
                  onClick={() => onRowClick?.(client)}
                  className={`border-b border-neutral/10 hover:bg-primary/5 transition-colors cursor-pointer ${
                    isInvalid ? 'bg-error/5' : ''
                  }`}
                >
                  <td className="px-3 py-2 font-mono text-[12px] text-neutral">{client.client_id}</td>
                  <td className="px-3 py-2 font-medium text-[14px]">{client.client_name}</td>
                  <td className="px-3 py-2">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wide ${
                      client.client_type === 'ENTITY' ? 'bg-primary/15 text-primary' : 'bg-neutral/15 text-neutral'
                    }`}>
                      {client.client_type}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-[14px]">{client.country_of_tax_residence}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      {isInvalid && (
                        <span title={validation.violations.join(', ')} className="cursor-help">
                          <AlertTriangle className="w-3.5 h-3.5 text-error" />
                        </span>
                      )}
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${
                        client.risk_classification === 'HIGH' ? 'bg-error text-white' :
                        client.risk_classification === 'MEDIUM' ? 'bg-warning text-white' :
                        'bg-success text-white'
                      }`}>
                        {client.risk_classification}
                      </span>
                      {isInvalid && (
                        <span className="text-[10px] text-error font-medium">
                          (→ {validation.expectedRisk})
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide ${
                      client.kyc_status === 'APPROVED' ? 'bg-success/15 text-success' :
                      client.kyc_status === 'REJECTED' ? 'bg-error/15 text-error' :
                      client.kyc_status === 'ENHANCED_DUE_DILIGENCE' ? 'bg-warning/15 text-warning' :
                      'bg-neutral/15 text-neutral'
                    }`}>
                      {client.kyc_status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-[14px]">{client.branch}</td>
                  <td className="px-3 py-2 text-[14px]">{client.relationship_manager || <span className="text-neutral">—</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {clients.length === 0 && (
        <div className="text-center py-12 text-neutral">
          No client records found. Add a new client to get started.
        </div>
      )}

      {/* Footer */}
      {clients.length > 0 && (
        <div className="px-4 py-3 bg-background border-t border-neutral/10 flex justify-between items-center text-[12px] text-neutral">
          <span>{clients.length} {clients.length === 1 ? 'record' : 'records'}</span>
          <span className="text-[11px]">MLR 2017 / FCA SYSC compliance view</span>
        </div>
      )}
    </div>
  );
}
