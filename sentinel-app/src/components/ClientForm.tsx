import { useState } from 'react';
import Select from 'react-select';
import type { ClientRecord, ClientType, SourceOfFunds, KYCStatus } from '../types';
import { calculateRiskClassification } from '../riskEngine';

interface ClientFormProps {
  onSubmit: (client: Omit<ClientRecord, 'client_id' | 'risk_classification'>) => void;
  onCancel: () => void;
}

const BRANCHES = ['Mayfair', 'Edinburgh', 'Manchester', 'Canary Wharf'];
const SOURCE_OF_FUNDS: SourceOfFunds[] = ['Employment', 'Business Income', 'Investment Returns', 'Inheritance', 'Property Sale', 'Pension', 'Gift', 'Other'];
const COUNTRIES = [
  'United Kingdom', 'United States', 'Canada', 'Australia', 'Germany', 'France', 'Netherlands', 'Singapore', 'Japan',
  'Russia', 'Belarus', 'Venezuela', // HIGH risk
  'Brazil', 'Turkey', 'South Africa', 'Mexico', 'UAE', 'China', // MEDIUM risk
  'Switzerland', 'Ireland', 'Spain', 'Italy', 'Sweden', 'Norway', 'Denmark', 'Belgium', 'Austria', 'Portugal'
];

// React Select options
const clientTypeOptions = [
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'ENTITY', label: 'Entity' }
];
const branchOptions = BRANCHES.map(b => ({ value: b, label: b }));
const countryOptions = COUNTRIES.map(c => ({ value: c, label: c }));
const sourceOfFundsOptions = SOURCE_OF_FUNDS.map(s => ({ value: s, label: s }));

// Custom styles for React Select to match brand
const selectStyles = {
  control: (base: any, state: any) => ({
    ...base,
    minHeight: '48px',
    borderColor: state.isFocused ? '#1B2A4A80' : '#6B728030',
    borderRadius: '8px',
    boxShadow: state.isFocused ? '0 0 0 2px #1B2A4A80' : '0 1px 3px rgba(0,0,0,0.08)',
    '&:hover': {
      borderColor: '#6B728050',
    },
  }),
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isSelected ? '#1B2A4A' : state.isFocused ? '#1B2A4A10' : 'white',
    color: state.isSelected ? 'white' : '#1F2937',
    fontSize: '15px',
    '&:active': {
      backgroundColor: '#1B2A4A20',
    },
  }),
  menu: (base: any) => ({
    ...base,
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    border: '1px solid #6B728020',
  }),
};

export default function ClientForm({ onSubmit, onCancel }: ClientFormProps) {
  const [formData, setFormData] = useState({
    branch: BRANCHES[0],
    onboarding_date: new Date().toISOString().split('T')[0],
    client_name: '',
    client_type: 'INDIVIDUAL' as ClientType,
    country_of_tax_residence: 'United Kingdom',
    annual_income: '',
    source_of_funds: 'Employment' as SourceOfFunds,
    pep_status: false,
    sanctions_screening_match: false,
    adverse_media_flag: false,
    kyc_status: 'PENDING' as KYCStatus,
    id_verification_date: '',
    relationship_manager: '',
    documentation_complete: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [computedRisk, setComputedRisk] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    const newValue = type === 'checkbox' ? checked : value;
    const updatedData = { ...formData, [name]: newValue };
    setFormData(updatedData);

    // Compute risk classification in real-time
    const risk = calculateRiskClassification({
      ...updatedData,
      annual_income: parseInt(updatedData.annual_income) || 0,
    });
    setComputedRisk(risk);

    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.client_name.trim()) newErrors.client_name = 'Required';
    if (!formData.country_of_tax_residence.trim()) newErrors.country_of_tax_residence = 'Required';
    if (!formData.annual_income || parseInt(formData.annual_income) < 0) newErrors.annual_income = 'Required';
    if (!formData.relationship_manager.trim()) newErrors.relationship_manager = 'Required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    onSubmit({
      ...formData,
      annual_income: parseInt(formData.annual_income),
    });
  };

  return (
    <div className="bg-card rounded-lg p-8 border border-neutral/10" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <h2 className="text-[18px] font-semibold text-text mb-6">New Client Onboarding Assessment</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Client Name */}
          <div>
            <label className="block text-[13px] font-medium text-text mb-1">
              Client Name *
            </label>
            <input
              type="text"
              name="client_name"
              value={formData.client_name}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg text-[15px] min-h-[48px] focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-sm ${
                errors.client_name ? 'border-error' : 'border-neutral/30 hover:border-neutral/50'
              }`}
              placeholder="Full name"
            />
            {errors.client_name && <span className="text-[13px] text-error">{errors.client_name}</span>}
          </div>

          {/* Client Type */}
          <div>
            <label className="block text-[13px] font-medium text-text mb-1">
              Client Type *
            </label>
            <Select
              options={clientTypeOptions}
              value={clientTypeOptions.find(o => o.value === formData.client_type)}
              onChange={(option) => {
                const updatedData = { ...formData, client_type: (option?.value || 'INDIVIDUAL') as ClientType };
                setFormData(updatedData);
                const risk = calculateRiskClassification({ ...updatedData, annual_income: parseInt(updatedData.annual_income) || 0 });
                setComputedRisk(risk);
              }}
              styles={selectStyles}
              placeholder="Select client type..."
              isSearchable={false}
            />
          </div>

          {/* Branch */}
          <div>
            <label className="block text-[13px] font-medium text-text mb-1">
              Branch *
            </label>
            <Select
              options={branchOptions}
              value={branchOptions.find(o => o.value === formData.branch)}
              onChange={(option) => {
                const updatedData = { ...formData, branch: option?.value || BRANCHES[0] };
                setFormData(updatedData);
                const risk = calculateRiskClassification({ ...updatedData, annual_income: parseInt(updatedData.annual_income) || 0 });
                setComputedRisk(risk);
              }}
              styles={selectStyles}
              placeholder="Search or select branch..."
              isSearchable
            />
          </div>

          {/* Country */}
          <div>
            <label className="block text-[13px] font-medium text-text mb-1">
              Country of Tax Residence *
            </label>
            <Select
              options={countryOptions}
              value={countryOptions.find(o => o.value === formData.country_of_tax_residence)}
              onChange={(option) => {
                const updatedData = { ...formData, country_of_tax_residence: option?.value || 'United Kingdom' };
                setFormData(updatedData);
                const risk = calculateRiskClassification({ ...updatedData, annual_income: parseInt(updatedData.annual_income) || 0 });
                setComputedRisk(risk);
                if (errors.country_of_tax_residence) {
                  setErrors({ ...errors, country_of_tax_residence: '' });
                }
              }}
              styles={selectStyles}
              placeholder="Search or select country..."
              isSearchable
            />
          </div>

          {/* Annual Income */}
          <div>
            <label className="block text-[13px] font-medium text-text mb-1">
              Annual Income (GBP) *
            </label>
            <input
              type="number"
              name="annual_income"
              value={formData.annual_income}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg text-[15px] min-h-[48px] focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-sm ${
                errors.annual_income ? 'border-error' : 'border-neutral/30 hover:border-neutral/50'
              }`}
              placeholder="0"
              min="0"
            />
            {errors.annual_income && <span className="text-[13px] text-error">{errors.annual_income}</span>}
          </div>

          {/* Source of Funds */}
          <div>
            <label className="block text-[13px] font-medium text-text mb-1">
              Source of Funds *
            </label>
            <Select
              options={sourceOfFundsOptions}
              value={sourceOfFundsOptions.find(o => o.value === formData.source_of_funds)}
              onChange={(option) => {
                const updatedData = { ...formData, source_of_funds: (option?.value || 'Employment') as SourceOfFunds };
                setFormData(updatedData);
                const risk = calculateRiskClassification({ ...updatedData, annual_income: parseInt(updatedData.annual_income) || 0 });
                setComputedRisk(risk);
              }}
              styles={selectStyles}
              placeholder="Search or select source..."
              isSearchable
            />
          </div>

          {/* Relationship Manager */}
          <div>
            <label className="block text-[13px] font-medium text-text mb-1">
              Relationship Manager *
            </label>
            <input
              type="text"
              name="relationship_manager"
              value={formData.relationship_manager}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg text-[15px] min-h-[48px] focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-sm ${
                errors.relationship_manager ? 'border-error' : 'border-neutral/30 hover:border-neutral/50'
              }`}
              placeholder="Your name"
            />
            {errors.relationship_manager && <span className="text-[13px] text-error">{errors.relationship_manager}</span>}
          </div>

          {/* ID Verification Date */}
          <div>
            <label className="block text-[13px] font-medium text-text mb-1">
              ID Verification Date
            </label>
            <input
              type="date"
              name="id_verification_date"
              value={formData.id_verification_date}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-neutral/30 hover:border-neutral/50 rounded-lg text-[15px] min-h-[48px] focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Checkboxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <label className="flex items-center gap-2 min-h-[44px]">
            <input
              type="checkbox"
              name="pep_status"
              checked={formData.pep_status}
              onChange={handleChange}
              className="w-5 h-5"
            />
            <span className="text-[15px] text-text">Politically Exposed Person (PEP)</span>
          </label>

          <label className="flex items-center gap-2 min-h-[44px]">
            <input
              type="checkbox"
              name="sanctions_screening_match"
              checked={formData.sanctions_screening_match}
              onChange={handleChange}
              className="w-5 h-5"
            />
            <span className="text-[15px] text-text">Sanctions Screening Match</span>
          </label>

          <label className="flex items-center gap-2 min-h-[44px]">
            <input
              type="checkbox"
              name="adverse_media_flag"
              checked={formData.adverse_media_flag}
              onChange={handleChange}
              className="w-5 h-5"
            />
            <span className="text-[15px] text-text">Adverse Media Flag</span>
          </label>

          <label className="flex items-center gap-2 min-h-[44px]">
            <input
              type="checkbox"
              name="documentation_complete"
              checked={formData.documentation_complete}
              onChange={handleChange}
              className="w-5 h-5"
            />
            <span className="text-[15px] text-text">Documentation Complete</span>
          </label>
        </div>

        {/* Computed Risk */}
        {computedRisk && (
          <div className="bg-primary/5 p-5 rounded-lg border-2 border-primary/20">
            <div className="text-[13px] font-semibold text-neutral mb-2 uppercase tracking-wide">Computed Risk Classification</div>
            <div className={`inline-block px-4 py-2 rounded-full text-[13px] font-bold uppercase tracking-wide shadow-sm ${
              computedRisk === 'HIGH' ? 'bg-error text-white' :
              computedRisk === 'MEDIUM' ? 'bg-warning text-white' :
              'bg-success text-white'
            }`}>
              {computedRisk}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            className="bg-primary hover:bg-primary-light text-white px-8 py-3 rounded-lg font-semibold text-[15px] min-h-[48px] shadow-md hover:shadow-lg transition-all"
          >
            Submit Assessment
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-neutral/10 hover:bg-neutral/20 text-text px-8 py-3 rounded-lg font-medium text-[15px] min-h-[48px] transition-all"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
