import type { ClientRecord, RiskClassification } from './types';

const HIGH_RISK_COUNTRIES = ['Russia', 'Belarus', 'Venezuela'];
const MEDIUM_RISK_COUNTRIES = ['Brazil', 'Turkey', 'South Africa', 'Mexico', 'UAE', 'China'];
const SUSPICIOUS_FUNDS = ['Inheritance', 'Gift', 'Other'];

export function calculateRiskClassification(client: Partial<ClientRecord>): RiskClassification {
  // HIGH risk triggers - any of these makes client HIGH risk
  if (client.pep_status === true) return 'HIGH';
  if (client.sanctions_screening_match === true) return 'HIGH';
  if (client.adverse_media_flag === true) return 'HIGH';
  if (client.country_of_tax_residence && HIGH_RISK_COUNTRIES.includes(client.country_of_tax_residence)) {
    return 'HIGH';
  }

  // MEDIUM risk triggers - any of these makes client MEDIUM risk (if not HIGH)
  if (client.client_type === 'ENTITY') return 'MEDIUM';
  if (client.country_of_tax_residence && MEDIUM_RISK_COUNTRIES.includes(client.country_of_tax_residence)) {
    return 'MEDIUM';
  }
  
  // High income + suspicious source of funds
  if (
    client.annual_income && 
    client.annual_income > 500000 && 
    client.source_of_funds && 
    SUSPICIOUS_FUNDS.includes(client.source_of_funds)
  ) {
    return 'MEDIUM';
  }

  // LOW risk - none of the above triggers apply
  return 'LOW';
}

export function validateRiskClassification(client: ClientRecord): {
  isValid: boolean;
  expectedRisk: RiskClassification;
  violations: string[];
} {
  const expectedRisk = calculateRiskClassification(client);
  const violations: string[] = [];

  if (expectedRisk !== client.risk_classification) {
    if (expectedRisk === 'HIGH') {
      if (client.pep_status) violations.push('PEP status requires HIGH risk');
      if (client.sanctions_screening_match) violations.push('Sanctions match requires HIGH risk');
      if (client.adverse_media_flag) violations.push('Adverse media requires HIGH risk');
      if (HIGH_RISK_COUNTRIES.includes(client.country_of_tax_residence)) {
        violations.push(`${client.country_of_tax_residence} requires HIGH risk`);
      }
    } else if (expectedRisk === 'MEDIUM') {
      if (client.client_type === 'ENTITY') violations.push('Entity type requires MEDIUM risk');
      if (MEDIUM_RISK_COUNTRIES.includes(client.country_of_tax_residence)) {
        violations.push(`${client.country_of_tax_residence} requires MEDIUM risk`);
      }
      if (client.annual_income > 500000 && SUSPICIOUS_FUNDS.includes(client.source_of_funds)) {
        violations.push(`Income >£500k with ${client.source_of_funds} requires MEDIUM risk`);
      }
    }
  }

  return {
    isValid: expectedRisk === client.risk_classification,
    expectedRisk,
    violations,
  };
}
