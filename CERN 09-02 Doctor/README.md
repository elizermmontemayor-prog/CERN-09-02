# CERN 09-02 (Carboplatin + BEV)

Open index.html, or the standalone CERN 09-02 Doctor.html, in a modern browser. No server or installation is required.

The rose-gold app generates the endorsement and landscape chemotherapy protocol as two Word files, plus the existing Oncopharm PDF. Patient inputs, dates, treatment length, cycle count, doses, vial strengths and prices are adjustable. Pricing starts collapsed. The Oncopharm date is independent.

## Kidney function and dosing

Uses the adult, race-free **2021 CKD-EPI creatinine equation**, with age and sex. Creatinine units convert using 88.4 µmol/L = 1 mg/dL. The indexed result is multiplied by Du Bois BSA / 1.73 to obtain mL/min for Calvert. BSA is rounded to two decimals before this adjustment; kidney-function values retain full precision internally.

Carboplatin dose = AUC × (BSA-adjusted eGFR + 25), with AUC 5 by default, rounded down to the nearest 10 mg. No creatinine floor or GFR cap is applied. The formula is restricted to adults aged 18 or older. Bevacizumab defaults to 10 mg/kg, rounded to the nearest 100 mg.

Equation reference: https://www.kidney.org/professionals/ckd-epi-creatinine-equation-2021
Calvert and BSA de-indexing reference: https://www.eviq.org.au/clinical-resources/eviq-calculators/4171-carboplatin-dose-calculator
The equation version used here is NKF's 2021 equation; it is not the 2009 equation used by the linked eviQ calculator.

## Regimen and pricing

The supplied CERN endorsement's general management plan specifies carboplatin on day 1 and bevacizumab on days 1 and 15, every 28 days for 6 cycles. These days take precedence over the source schedule table's repeated day-1 entries. Supporting care follows the supplied document. Review generated documents clinically before use; implementation checks do not independently validate the regimen or suitability of estimated GFR for an individual patient.

Unchecking Include Bevacizumab removes it from the Word documents, Oncopharm PDF, schedule and costs.

Default prices: carboplatin 450 mg/vial Php 6,000; bevacizumab 400 mg/vial Php 24,000 and 100 mg/vial Php 7,000. Mixed bevacizumab vial quantities minimize cost for each administration. Whole vials are counted separately for both bevacizumab administrations per cycle, without vial sharing.

## Verification

Checked CKD-EPI results for both sexes and multiple creatinine levels, unit conversion, BSA adjustment, Calvert and bevacizumab rounding, prices and vial counts, optional bevacizumab removal, generated Word/PDF content, and mocked form/download handlers. Generated document layouts were rendered for inspection. Interactive browser testing was unavailable in this session.
