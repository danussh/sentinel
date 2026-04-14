import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { ClientRecord } from './types';
import { calculateRiskClassification } from './riskEngine';
import ClientForm from './components/ClientForm';
import ClientTable from './components/ClientTable';
import Stats from './components/Stats';
import ClientDetailModal from './components/ClientDetailModal';
import AuditView from './components/AuditView';

function App() {
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const [selectedClient, setSelectedClient] = useState<ClientRecord | null>(null);

  useEffect(() => {
    // Load CSV data
    fetch('/client_onboarding.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse<ClientRecord>(csvText, {
          header: true,
          dynamicTyping: false,
          skipEmptyLines: true,
          transform: (value, field) => {
            if (field === 'pep_status' || field === 'sanctions_screening_match' || 
                field === 'adverse_media_flag' || field === 'documentation_complete') {
              return value === 'TRUE';
            }
            if (field === 'annual_income') {
              return parseInt(value, 10);
            }
            return value;
          },
          complete: (results) => {
            const csvClients = results.data as ClientRecord[];
            
            // Load from localStorage
            const stored = localStorage.getItem('sentinel_clients');
            const localClients = stored ? JSON.parse(stored) : [];
            
            // Merge: CSV + new local entries (avoid duplicates)
            const csvIds = new Set(csvClients.map(c => c.client_id));
            const newLocalClients = localClients.filter((c: ClientRecord) => !csvIds.has(c.client_id));
            
            setClients([...csvClients, ...newLocalClients]);
          },
        });
      })
      .catch(error => {
        console.error('Error loading CSV:', error);
        // Fallback to localStorage only
        const stored = localStorage.getItem('sentinel_clients');
        if (stored) {
          setClients(JSON.parse(stored));
        }
      });
  }, []);

  const handleAddClient = (newClient: Omit<ClientRecord, 'client_id' | 'risk_classification'>) => {
    const clientId = `CLT-${String(clients.length + 1).padStart(3, '0')}`;
    const riskClassification = calculateRiskClassification(newClient);
    
    const fullClient: ClientRecord = {
      ...newClient,
      client_id: clientId,
      risk_classification: riskClassification,
    };

    const updatedClients = [...clients, fullClient];
    setClients(updatedClients);
    
    // Save new clients to localStorage (not CSV data)
    const newClients = updatedClients.filter(c => !c.client_id.match(/^CLT-0[0-4][0-9]$/));
    localStorage.setItem('sentinel_clients', JSON.stringify(newClients));
    
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-white shadow-md">
        <div className="max-w-[1024px] mx-auto px-6 py-6">
          <h1 className="text-[26px] font-bold leading-tight">Halcyon Capital Partners</h1>
          <p className="text-[13px] text-neutral mt-1">SENTINEL Onboarding</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full px-6 py-6">
        {/* Stats */}
        <Stats clients={clients} />

        {/* Action Bar */}
        <div className="flex justify-between items-center mb-6 mt-8">
          <h2 className="text-[18px] font-semibold text-text">
            {showAudit ? 'Audit View' : 'Client Records'}
          </h2>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowAudit(!showAudit);
                setShowForm(false);
              }}
              className={`px-6 py-3 rounded-lg font-medium text-[15px] min-h-[48px] shadow-sm transition-all ${
                showAudit 
                  ? 'bg-primary text-white hover:bg-primary-light' 
                  : 'bg-background text-text border border-neutral/30 hover:border-primary hover:text-primary'
              }`}
            >
              {showAudit ? '← Back to Records' : '🔍 Audit View'}
            </button>
            {!showAudit && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-primary hover:bg-primary-light text-white px-8 py-3 rounded-lg font-medium text-[15px] min-h-[48px] shadow-sm hover:shadow-md transition-all"
              >
                {showForm ? '✕ Cancel' : '+ New Client'}
              </button>
            )}
          </div>
        </div>

        {/* Form */}
        {showForm && !showAudit && (
          <div className="mb-8">
            <ClientForm onSubmit={handleAddClient} onCancel={() => setShowForm(false)} />
          </div>
        )}

        {/* Audit View */}
        {showAudit ? (
          <AuditView clients={clients} onRowClick={(client) => setSelectedClient(client)} />
        ) : (
          /* Table */
          <ClientTable clients={clients} onRowClick={(client) => setSelectedClient(client)} />
        )}
      </main>

      {/* Detail Modal */}
      <ClientDetailModal client={selectedClient} onClose={() => setSelectedClient(null)} />
    </div>
  );
}

export default App;
