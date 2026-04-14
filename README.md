# SENTINEL v2 - Client Onboarding Risk Assessment

A single-page web application for Halcyon Capital Partners to streamline client onboarding and automated risk classification.

## Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation & Run

```bash
cd sentinel-app
npm install
npm run dev
```

The application will open at `http://localhost:5173`

## Features

### ✅ Implemented
- **Automated Risk Classification**: Real-time risk tier calculation based on SENTINEL rules
  - HIGH risk: PEP, sanctions, adverse media, high-risk countries (Russia, Belarus, Venezuela)
  - MEDIUM risk: Entities, medium-risk countries, high income + suspicious funds
  - LOW risk: No triggers
  
- **Client Onboarding Form**: Tablet-optimized (1024×768) with touch-friendly 44px+ tap targets
  - Required field validation
  - Real-time risk computation as you type
  - Timestamp and RM attribution

- **Data Quality Validation**: Highlights misclassified records from CSV data
  - Visual indicators for violations
  - Shows expected vs. actual risk classification
  - Data quality alerts in dashboard

- **Dashboard Statistics**:
  - Total clients
  - Risk distribution (HIGH/MEDIUM/LOW)
  - KYC status overview
  - Misclassification alerts

- **Data Persistence**: localStorage for new entries, CSV import for historical data

### 🎨 Design
- Halcyon Capital Partners brand colors
- Inter font family
- Responsive layout optimized for iPad landscape (1024×768)
- Accessible touch targets (minimum 44×44px)

## Data

The application loads `client_onboarding.csv` (46 historical records) and allows adding new clients via the form. New entries are saved to browser localStorage.

### Known Data Quality Issues in CSV
The validation engine has identified 3 misclassified records:
- **CLT-005**: PEP=TRUE but classified LOW (should be HIGH)
- **CLT-017**: Russia + PEP but classified LOW (should be HIGH)
- **CLT-031**: Adverse media flag=TRUE but classified LOW (should be HIGH)

These are highlighted in red in the table view.

## Technology Stack

- **React 19** + **TypeScript**: Type-safe component development
- **Vite**: Fast dev server and optimized builds
- **TailwindCSS**: Utility-first styling with brand colors
- **PapaParse**: CSV parsing
- **Lucide Icons**: Modern icon set

## Project Structure

```
sentinel-app/
├── src/
│   ├── components/
│   │   ├── ClientForm.tsx      # New client onboarding form
│   │   ├── ClientTable.tsx     # Data table with validation
│   │   └── Stats.tsx            # Dashboard statistics
│   ├── types.ts                 # TypeScript interfaces
│   ├── riskEngine.ts            # SENTINEL risk classification logic
│   ├── App.tsx                  # Main application
│   └── index.css                # TailwindCSS + custom styles
├── public/
│   └── client_onboarding.csv    # Historical data
└── package.json
```

## Usage

1. **View Existing Records**: The table shows all 46 CSV records with risk validation
2. **Add New Client**: Click "+ New Client" to open the onboarding form
3. **Fill Form**: Enter client details - risk classification computes automatically
4. **Submit**: New client appears in table and persists to localStorage
5. **Data Quality**: Red highlights indicate misclassified records

## Testing

### Risk Engine Verification
All SENTINEL rules have been tested against the CSV data:
- ✅ HIGH risk triggers (PEP, sanctions, adverse media, high-risk countries)
- ✅ MEDIUM risk triggers (entities, medium-risk countries, income + funds)
- ✅ LOW risk default
- ✅ Compound rules (e.g., income > £500k AND suspicious funds)

### Browser Compatibility
Tested on:
- Chrome/Safari on macOS
- iPad Safari (1024×768 landscape)

## Architecture Notes

See `APPROACH.md` for detailed discussion of:
- Offline-first design for production
- Rules engine externalization
- FCA record-keeping compliance
- Multi-branch scaling (4 → 15 branches)

## Time Spent
- Reading & planning: 15 minutes
- Building: 35 minutes
- Testing & documentation: 10 minutes
- **Total: ~60 minutes**

## Author
Built with AI coding assistant (Cascade) following the assessment requirements.
