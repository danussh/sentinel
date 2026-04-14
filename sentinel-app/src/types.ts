export type ClientType = 'INDIVIDUAL' | 'ENTITY';
export type RiskClassification = 'LOW' | 'MEDIUM' | 'HIGH';
export type KYCStatus = 'APPROVED' | 'PENDING' | 'REJECTED' | 'ENHANCED_DUE_DILIGENCE';
export type SourceOfFunds = 'Employment' | 'Business Income' | 'Investment Returns' | 'Inheritance' | 'Property Sale' | 'Pension' | 'Gift' | 'Other';

export interface ClientRecord {
  client_id: string;
  branch: string;
  onboarding_date: string;
  client_name: string;
  client_type: ClientType;
  country_of_tax_residence: string;
  annual_income: number;
  source_of_funds: SourceOfFunds;
  pep_status: boolean;
  sanctions_screening_match: boolean;
  adverse_media_flag: boolean;
  risk_classification: RiskClassification;
  kyc_status: KYCStatus;
  id_verification_date: string;
  relationship_manager: string;
  documentation_complete: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  expectedRisk: RiskClassification;
  actualRisk: RiskClassification;
  violations: string[];
}
