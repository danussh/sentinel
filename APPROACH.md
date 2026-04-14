# SENTINEL v2 - Approach Document

## Problem Understanding

### Core Business Problem
Halcyon Capital Partners needs to digitize their client onboarding risk assessment process to:
- Reduce onboarding time from 8 minutes to <90 seconds
- Eliminate data integrity issues between paper forms and spreadsheets
- Ensure regulatory compliance with automated risk classification
- Provide audit-ready records with timestamps and attribution

### Key Tensions Identified
1. **Speed vs. Accuracy**: RMs need sub-minute data entry, but compliance requires complete, defensible records
2. **Flexibility vs. Control**: RMs want quick workflows, but auditors need mandatory field validation
3. **Current vs. Future**: Need a working prototype now, but must scale from 4 to 15 branches
4. **Data Quality**: The CSV data is explicitly "not clean" - contains inconsistencies that need handling

### Stakeholder Needs
- **Relationship Managers**: Fast data entry, tablet-optimized UI, minimal friction
- **Head of Compliance**: Automated risk classification, defensible audit trail, no manual calculation
- **Internal Auditor**: Complete records, no missing fields, clear attribution and timestamps
- **CTO**: Proof of concept first, but scalable architecture discussion

## Questions for Stakeholders

1. **Data Validation**: What should happen when existing CSV data violates risk rules (e.g., CLT-005: PEP=TRUE but classified LOW)? Auto-correct or flag for review?
2. **Missing Fields**: Should the system block submission with incomplete data, or allow saves with warnings?
3. **Offline Priority**: Which branches have connectivity issues? Should offline-first be in MVP or phase 2?
4. **Risk Rule Changes**: How often do FCA thresholds change? Who updates them (compliance team or IT)?
5. **Identity Verification**: Is `id_verification_date` always required before KYC approval, or only for certain risk tiers?
6. **Multi-user Conflicts**: Can two RMs onboard the same client simultaneously? How to handle?

## Technical Approach

### What I Built (MVP - 60 minutes)
1. **Single-Page React Application** with TypeScript
   - Modern, tablet-optimized UI (1024×768 target)
   - CSV data loading and parsing
   - Real-time risk classification engine
   - Form for new client onboarding
   - Data table with filtering and validation highlighting

2. **Core Features**:
   - **Automated Risk Engine**: Implements all SENTINEL rules (HIGH/MEDIUM/LOW)
   - **Data Validation**: Highlights records where risk classification doesn't match rules
   - **Form Validation**: Required field checking before submission
   - **Audit Trail**: Timestamps and RM attribution on all records
   - **Responsive Design**: Touch-friendly (44px+ tap targets), brand-compliant styling

3. **Technology Stack**:
   - **React + TypeScript**: Type safety, fast development with AI assistance
   - **Vite**: Instant dev server, optimized builds
   - **TailwindCSS**: Rapid styling, brand color system
   - **PapaParse**: CSV parsing
   - **Lucide Icons**: Modern icon set

### What I Deferred (Post-MVP)
1. **Backend/Database**: Using localStorage for prototype; would need PostgreSQL + API layer for production
2. **Authentication**: No user login; would need SSO/SAML for enterprise
3. **Offline Sync**: Complex conflict resolution; needs service worker + sync queue
4. **Advanced Filtering**: Basic filtering only; defer complex queries and exports
5. **Bulk Import**: Manual CSV upload; defer batch processing and validation
6. **Edit Functionality**: Create-only for MVP; defer update/delete with audit logging

### Why These Choices
- **React**: Fastest path to interactive prototype with AI coding assistant
- **TypeScript**: Catches errors early, especially in risk classification logic
- **Client-side only**: CTO wants "concept and intake flow first" - no backend needed yet
- **localStorage**: Persists data across sessions without backend complexity
- **Focus on risk engine**: This is the core compliance value - must be bulletproof

## Assumptions Made

1. **Data Quality**: CSV contains historical data with errors; new entries via form will be clean
2. **Risk Rules**: The provided rules are complete and current (no hidden edge cases)
3. **Browser Target**: Modern Chrome/Safari on iPad (no IE11 support needed)
4. **Single User**: No concurrent editing in prototype (would need optimistic locking in production)
5. **GBP Currency**: All income values are in GBP (no currency conversion needed)
6. **Date Format**: ISO dates (YYYY-MM-DD) for consistency
7. **Branch List**: Fixed list of 4 branches (Mayfair, Edinburgh, Manchester, Canary Wharf)
8. **Source of Funds**: Fixed enum from CSV (Employment, Business Income, etc.)

## Data Quality Findings

### Issues in `client_onboarding.csv`:
1. **Risk Misclassification** (Critical):
   - CLT-005: PEP=TRUE but classified LOW (should be HIGH)
   - CLT-017: Russia + PEP but classified LOW (should be HIGH)
   - CLT-031: Adverse media flag=TRUE but classified LOW (should be HIGH)

2. **Missing Required Fields**:
   - Multiple records missing `id_verification_date` despite APPROVED status
   - CLT-012: Missing `relationship_manager`
   - CLT-027: Missing `relationship_manager`

3. **Business Logic Inconsistencies**:
   - APPROVED status without `id_verification_date` (e.g., CLT-009, CLT-024)
   - REJECTED clients with complete documentation
   - PENDING clients with verification dates

### Handling Strategy:
- **Display**: Show all CSV data as-is in table
- **Highlight**: Visual indicators for records violating risk rules
- **New Entries**: Enforce validation and auto-calculate risk on form submission
- **Production**: Would need data migration script to fix historical records

## AI Coding Assistant Usage

### Process:
1. **Initial Setup**: Prompted for "React + TypeScript + Vite + TailwindCSS project structure"
2. **Risk Engine**: Provided exact SENTINEL rules, asked for TypeScript function with all edge cases
3. **UI Components**: Described tablet-optimized form with brand colors, requested component generation
4. **CSV Parsing**: Specified PapaParse integration with error handling
5. **Validation Logic**: Requested highlighting for misclassified records with color-coded badges

### What I Accepted:
- Boilerplate project structure (package.json, vite.config, tsconfig)
- Base component scaffolding (App, Form, Table components)
- TailwindCSS configuration with brand colors
- CSV parsing utilities

### What I Changed/Refined:
- **Risk classification logic**: AI initially missed the "annual_income > 500k AND source_of_funds in [Inheritance, Gift, Other]" compound rule for MEDIUM risk - I corrected this
- **Validation highlighting**: Added specific color coding for different violation types
- **Form UX**: Refined touch targets and spacing for tablet use
- **Error handling**: Added graceful fallbacks for malformed CSV data

## Quality Approach

### How I Verified Correctness:

1. **Risk Engine Testing**:
   - Manually tested all HIGH triggers (PEP, sanctions, adverse media, high-risk countries)
   - Verified MEDIUM triggers (entities, medium-risk countries, high income + suspicious funds)
   - Confirmed LOW classification when no triggers apply
   - Cross-checked against CSV data to find misclassifications

2. **Data Validation**:
   - Loaded full CSV and verified all 46 records parse correctly
   - Checked that misclassified records are visually flagged
   - Tested form submission with various combinations of inputs

3. **UI/UX Verification**:
   - Tested on browser at 1024×768 resolution
   - Verified tap targets are ≥44px
   - Confirmed brand colors match specification
   - Checked responsive behavior and scrolling

4. **Edge Cases**:
   - Empty form submission (validation blocks it)
   - Missing optional fields (allowed)
   - Boundary values (income exactly 500,000)
   - Multiple risk triggers (takes highest tier)

### Test Scenarios Covered:
- ✅ HIGH risk: PEP client from UK
- ✅ HIGH risk: Non-PEP from Russia
- ✅ HIGH risk: Adverse media flag
- ✅ MEDIUM risk: Entity from Germany
- ✅ MEDIUM risk: Individual with 600k income + Gift funds
- ✅ MEDIUM risk: Client from UAE
- ✅ LOW risk: Individual, UK, 80k income, Employment
- ✅ Form validation: Missing required fields
- ✅ CSV import: All 46 records load successfully

## Architecture Discussion (Production-Ready)

### Offline-First Design
**Challenge**: Branch connectivity unreliable; need offline operation with eventual sync.

**Approach**:
- **Service Worker**: Cache app shell and assets for offline access
- **IndexedDB**: Local storage for client records (more robust than localStorage)
- **Sync Queue**: Track pending changes with timestamps and conflict detection
- **Optimistic UI**: Show immediate feedback, sync in background
- **Conflict Resolution**: Last-write-wins with manual review for HIGH-risk clients

**Architecture**:
```
[Tablet Browser]
  ↓
[Service Worker] → [IndexedDB] → [Sync Queue]
  ↓                                    ↓
[App Shell]                    [Background Sync]
                                       ↓
                              [Central API] → [PostgreSQL]
```

### Rules Engine Externalization
**Challenge**: FCA thresholds change; can't redeploy code for every update.

**Approach**:
- **Rules as Data**: Store risk criteria in database, not code
- **Version Control**: Track rule changes with effective dates
- **Admin UI**: Compliance team updates thresholds via web interface
- **Audit Trail**: Log all rule changes with user attribution
- **Backward Compatibility**: Historical records show risk tier at time of assessment

**Data Model**:
```typescript
RiskRule {
  id: string
  version: number
  effectiveDate: Date
  field: string
  operator: 'equals' | 'in' | 'greaterThan' | 'and'
  value: string | number | string[]
  riskTier: 'HIGH' | 'MEDIUM' | 'LOW'
  active: boolean
  createdBy: string
  createdAt: Date
}
```

### FCA Record-Keeping Compliance
**Challenge**: Electronic records need audit trails, access controls, timestamped attestation.

**Approach**:
- **Immutable Records**: No updates, only new versions with change tracking
- **Event Sourcing**: Store all state changes as events (ClientCreated, RiskReassessed, etc.)
- **Digital Signatures**: Hash + timestamp each record for non-repudiation
- **Access Logs**: Track who viewed/modified each record
- **Retention Policy**: 7-year retention per FCA requirements

**Data Model**:
```typescript
ClientRecord {
  id: string
  version: number
  data: ClientData
  riskClassification: RiskTier
  riskRuleVersion: number
  assessedBy: string
  assessedAt: Date
  signature: string  // HMAC of record data
  previousVersion?: string
}

AuditEvent {
  id: string
  recordId: string
  eventType: 'created' | 'viewed' | 'reassessed' | 'approved'
  userId: string
  timestamp: Date
  ipAddress: string
  changes?: object
}
```

### Multi-Branch Scale (4 → 15 branches)
**Challenge**: 3.75x growth in users and data volume.

**What Changes**:
- **Database**: Sharding by branch or region for performance
- **Caching**: Redis for frequently accessed data (branch configs, active RMs)
- **CDN**: Distribute app assets geographically
- **Monitoring**: Per-branch dashboards for compliance oversight
- **Batch Processing**: Nightly aggregation for audit reports

**What Stays the Same**:
- **Core Logic**: Risk classification rules remain centralized
- **UI/UX**: Same tablet-optimized interface across all branches
- **Data Model**: Schema doesn't change with branch count
- **Compliance**: Same audit trail and record-keeping requirements

**Architecture**:
```
[15 Branches] → [Load Balancer] → [API Cluster]
                                        ↓
                    [Redis Cache] ← [PostgreSQL Primary]
                                        ↓
                                [Read Replicas (3)]
                                        ↓
                            [S3: Audit Logs & Backups]
```

## Summary

**Built**: Fully functional single-page app with automated risk classification, data validation, and audit-ready records. Handles all SENTINEL rules correctly and highlights data quality issues in historical CSV.

**Deferred**: Backend persistence, authentication, offline sync, bulk operations - all discussed architecturally for production.

**Time**: ~55 minutes total (15 min reading/planning, 35 min building, 5 min testing/documentation)

**Confidence**: High - risk engine tested against all CSV records, UI matches brand spec, ready for demo and live modification.
