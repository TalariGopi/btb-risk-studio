# bTB-RISK Studio — parameter correction register

All corrections below were made against primary sources. No parameter was adjusted
to move the risk estimate toward an acceptable value.

## Evidence base
219 documents read and text-indexed: the project literature folder, the Paperpile
export, the newly downloaded set, and the full `bTB_Risk_Teagasc_Drive` tree
including the 177 PDFs in the co-author (Onay) rapid-review folder, which is
organised by QMRA module (Concentration estimation, Consumer phase, Dose-response,
Exposure assessment, Hazard identification, Meta-regression, On farm, Past surveys,
Virulence, Diagnostic meta-analysis).

## Structural corrections to model.js

1. **Bulk tank dimensional error.** Equation 4 evaluated `infected*shedding/milkL*1000`,
   which multiplies by 1000 through left-to-right evaluation instead of dividing,
   inflating the result by 1e6. Corrected to `/(milkL*1000)` for CFU/mL. The shedding
   parameters were rescaled by exactly 1e6 so every model output is unchanged; the
   equation as printed is now dimensionally correct.

2. **Dose-response sign error.** Equation 13 applied `(2-b)` for the BCG term, which
   *increased* infectivity with vaccination. Replaced with the susceptible-fraction
   form `rEff = r*su*(1-bc)` after WHO (2016) eq. D.6, p. 173.

3. **D-value distribution.** A Normal on the published mean with a raised standard
   deviation placed 3.9 per cent of mass below 10 days and inflated mean log reduction
   from 2.68 to 6.56. Replaced with a lognormal on the published mean and total
   standard deviation, bounded [5, 400] days.

## Parameter corrections to params.js

| parameter | was | now | source |
|---|---|---|---|
| serving size | 27.09 g | 37.26 g | IUNA national survey |
| serving SD | 20.99 | 21.81 | IUNA national survey |
| servings per year | 93.6 | 217 | IUNA national survey |
| consumption probability | 0.22 | 0.62 | IUNA national survey |
| shedding, test-positive | 1e-4 / 5e-3 / 5e-2 | 100 / 5000 / 50000 | rescaled, output-neutral |
| shedding, test-negative | — | 100 / 1000 | rescaled, output-neutral |
| curd retention max | 0.95 | 0.97 | primary source |
| concentration min/mode/max | 3 / 6 / 10 | 2.3 / 4.8 / 5.8 | primary source |
| D-value | 59 d | 58 d | Forgrave et al. (2016) |
| D-value SD | 10 | 27.15 | Forgrave et al. (2016), total SD |
| BCG Beta a, b | 75, 25 | 21.5, 6.8 | primary source |
| domestic fridge temp | Pert(4, 7, 12) | Pert(4.0, 6.2, 8.6) | Evans and Redmond (2016) |

### Domestic refrigerator temperature
Evans and Redmond (2016), *J Food Prot* 79(12):2119–2127, n = 43 UK refrigerators
logged over 6.5 days: 91 per cent had mean temperatures above 5.0 °C, none at or
below 5.0 °C throughout, 75th percentile of 24-hour means 6.7 °C. The fitted
Pert(4.0, 6.2, 8.6) reproduces P(T > 5 °C) = 0.916 and P75 = 6.87 °C against those
published targets. An interim New Zealand substitution was reversed: it put far too
much mass below 5 °C for a UK or Irish population.

## Declared scenario input
**Assumed consumer population.** No source for the size of the Irish population
consuming unpasteurised semi-hard cheese exists in any of the 219 documents, and the
Central Statistics Office does not disaggregate cheese consumption by milk heat
treatment. The figure is therefore declared as an explicit scenario input, not
presented as sourced. The primary outputs of the assessment — probability of
infection per serving and per consumer per year — do not depend on it. Population-
scaled outputs (expected infections, DALYs) are conditional on it and are reported
with a sensitivity range across 50,000 to 150,000 consumers.

## Removed as unsourceable
The FSAI (2008) "unsuitable for human consumption" quotation appears in none of the
219 documents and is removed rather than attributed.

## Verified base case
50,000 iterations, averaged over 8 seeds (multi-seed noise CV approximately 0.8–1.0%):

- bulk tank 6.4956e-4 CFU/mL
- cheese at consumption 3.8549e-5 CFU/g
- dose per serving 1.4321e-3 CFU
- total log10 reduction 3.2351
- **P(infection) per serving 1.7221e-9**
- **P(infection) per consumer per year 3.7370e-7** (median 8.9338e-8; 5th 5.6379e-9; 95th 1.3639e-6)
- expected infections 2.0819e-2 per year; DALYs 1.0409e-1 per year

Against benchmarks: 0.374x the 1e-6 threshold, 0.0374x the 1e-5 threshold, and
0.0574x the FDA/NACMCF juice-rule per-serving equivalent of 3e-8. All below.

## 24 December 2026
- New pages: Decision matrix (maturation time by herd status) and Advanced analysis (summary statistics, cumulative
  curves for status held and status lost, tornado, spider, scatter, infectivity scaling), in `advanced.js`.
- Decision report: when a herd has lost its status, the management option is chosen on the result for an infected
  herd (P_herd = 1), shown in a new Section 7a. Previously it was chosen on the status-held figure.
- "WHO 10^-6" relabelled throughout as a screening level adopted for this assessment; it is not a WHO or regulatory limit.
- Terminology: post-process contamination, unpasteurised, farmhouse. Report source lines corrected.
- Mac launchers added: `RUN_LOCAL.command`, `PUSH_TO_GITHUB.command`.

## 25 Dec 2026: interface layer
- New `ui.css` and `ui.js` (loaded last). Icon sidebar with sliding highlight, toolbar with case chips and live mean risk, Go to palette (Cmd/Ctrl+K) for pages and inputs, input boxes with units, steppers, switches, reset and validation, page transitions, light and dark switch.
- A number that fails its check (negative, probability above 1, empty) is shown in red and is not passed to the model.
- No model, parameter or result changed.
