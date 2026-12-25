/* bTB-RISK Studio — parameter register
   Every entry carries its distribution, its source and a provenance class, so a
   reviewer can separate published values from working assumptions.
   cls: 'cso' CSO surveillance | 'lit' published literature | 'cal' calibrated assumption | 'usr' case fact */

'use strict';

const P = {
  /* --- A. case and herd context --- */
  county:        {v:'National average', cls:'usr', g:'case', label:'County or Regional Veterinary Office'},
  herdSize:      {v:57,    cls:'usr', g:'case', label:'Milking cows in herd', step:1},
  herdType:      {v:'Dairy raw milk supplier', cls:'usr', g:'case', label:'Herd type'},
  useSeason:     {v:0,     cls:'usr', g:'case', label:'Apply seasonal bTB factor'},

  /* --- B. testing and status dates --- */
  dateClear:     {v:'2024-01-01', cls:'usr', g:'dates', label:'Last clear TB test'},
  dateMake:      {v:'2024-04-01', cls:'usr', g:'dates', label:'Cheese production date'},
  dateLoss:      {v:'2024-06-01', cls:'usr', g:'dates', label:'Date herd lost TB-free status'},
  dateAssess:    {v:'2024-09-01', cls:'usr', g:'dates', label:'Assessment or consumption date'},
  seTst:         {v:0.7506, cls:'lit', g:'dates', label:'SICTT herd sensitivity', step:0.001,
                  dist:'Beta(33.1, 11.0), mean 0.75',
                  src:'Nuñéz-García and Downs 2018, Prev Vet Med 153:94-107, Table 4: SICCT at severe interpretation, 0.75 (95% CrI 0.61-0.86), ANIMAL level. Re-sourced 2026-12-21: the previous attribution to Clegg et al. 2011 matched that paper gamma-interferon sensitivity of 0.751, a different test. CAUTION: the DAFM handbook p.133 states herd-level sensitivity is a function of within-herd prevalence and the number of animals tested, so a fixed scalar is a simplification'},
  spTst:         {v:0.9890, cls:'lit', g:'dates', label:'SICTT herd specificity', step:0.001,
                  dist:'Beta(180, 2), mean 0.989', src:'Clegg et al. 2011'},
  retroWeight:   {v:3.40,  cls:'cal', g:'dates', label:'Retrospective weighting coefficient', step:0.05,
                  dist:'RUF = 1 + elapsed × (1 − Se) × k',
                  src:'CALIBRATION CONSTANT, not an evidenced quantity. Chosen to reproduce the reference workbook (RUF 1.507). The closest evidence runs the other way: Casey-Bryars et al. 2025, Table 1, shows case counts falling as years-clear-before-breakdown rises, and that variable does not survive into the final models'},

  /* --- C. cheese and exposure --- */
  cheese:        {v:'caerphilly', cls:'usr', g:'cheese', label:'Cheese type'},
  pasteurised:   {v:0,     cls:'usr', g:'cheese', label:'Milk pasteurised before make'},
  maturationFixed:{v:153,  cls:'usr', g:'cheese', label:'Maturation age at sale (days)', step:1,
                  dist:'Fixed, or Pert(30, 120, 365) when set to 0', src:'DAFM case input'},
  serving:       {v:37.26, cls:'lit', g:'cheese', label:'Serving size (g)', step:0.01,
                  dist:'Lognormal(mean 37.26, SD 21.81); μ 3.47068, σ 0.54276',
                  src:'IUNA Irish Food Portion Sizes Database, cheese all types, adults 18-64, sexes pooled by eating occasion: men median 38 g (IQR 25-50, n=959), women median 27 g (IQR 20-40, n=917). Lyons, Walton and Flynn 2013, J Nutr Sci 2:e25, Table 3. Corrected 2026-12-21: the previous Lognormal(27.09, 20.99) reproduced none of the published statistics (it returns median 21.4 g, IQR 13.5-34.0 g) and used women only'},
  servingSd:     {v:21.81, cls:'lit', g:'cheese', label:'Serving size, standard deviation (g)', step:0.01,
                  dist:'Fitted to the published median and interquartile range', src:'As above'},
  servingsFixed: {v:217,   cls:'lit', g:'cheese', label:'Annual servings per consumer', step:0.1,
                  dist:'Fixed, or Poisson(1.8)/week × 52 when set to 0',
                  src:'NANS II 2024: 1,876 cheese eating occasions among 1,274 adults over 4 recording days = 134 per adult per year; divided by the 0.62 consumer fraction = 217 per consumer per year. Corrected 2026-12-21: 93.6 had no identified source'},
  consumers:     {v:89855, cls:'sce', g:'cheese', label:'Assumed consumer population (scenario input)', step:100,
                  dist:'Normal(89,855, 9,000) truncated [50,000, 150,000]',
                  src:'SCENARIO INPUT, not a literature parameter. No source for the size of the Irish population consuming unpasteurised semi-hard cheese was found in any of the 219 documents of the project library, and none is available from the Central Statistics Office, which does not disaggregate cheese consumption by milk heat treatment. The value is therefore declared as an explicit assumption rather than presented as sourced. It is used only to scale per-consumer risk to population-level expected infections and DALYs; the primary risk outputs of this assessment, probability of infection per serving and per consumer per year, do not depend on it. For orientation, Teagasc Factsheet Food 03 (p. 1) reports approximately 2,700 tonnes of Irish farmhouse cheese produced annually across over 60 producers, and the consumption parameters of this model imply 8.08 kg per consumer per year (37.26 g per serving, 217 servings per year), so the assumed population corresponds to roughly 27 per cent of total farmhouse cheese output being raw-milk semi-hard cheese. That share is not published. Population-scaled results should be read as conditional on this assumption and are reported with a sensitivity range across 50,000 to 150,000 consumers'},
  pConsume:      {v:0.62,  cls:'lit', g:'cheese', label:'Consumption probability', step:0.01,
                  dist:'Beta(62, 38), mean 0.62',
                  src:'NANS II 2024 Table 2, p.17: proportion of Irish adults consuming cheese. Corrected 2026-12-21 from 0.22, which had no identified source. Note no Irish survey distinguishes unpasteurised from pasteurised cheese'},

  /* --- farm distributions --- */
  nHerdMin:      {v:21.1,  cls:'cso', g:'farm', label:'Herd size, Pert minimum', step:0.1,
                  dist:'Pert(21.1, 62.6, 124.2)', src:'CSO DAA01, 29 RVOs, 2024'},
  nHerdMode:     {v:62.6,  cls:'cso', g:'farm', label:'Herd size, Pert mode', step:0.1},
  nHerdMax:      {v:124.2, cls:'cso', g:'farm', label:'Herd size, Pert maximum', step:0.1},
  pHerdA:        {v:58.0245, cls:'cso', g:'farm', label:'Herd incidence, Beta α', step:0.01,
                  dist:'Beta(58.02, 1394.92), mean 3.99%', src:'CSO DAA01 2010–2023, method of moments, KS p = 0.42'},
  pHerdB:        {v:1394.9237, cls:'cso', g:'farm', label:'Herd incidence, Beta β', step:0.01},
  pWithinA:      {v:2.8,   cls:'lit', g:'farm', label:'Within-herd prevalence, Beta α', step:0.1,
                  dist:'Beta(2.8, 25.7), mean 9.82%', src:'CSO reactors per restricted herd; Collins and More 2022'},
  pWithinB:      {v:25.7,  cls:'lit', g:'farm', label:'Within-herd prevalence, Beta β', step:0.1},
  yieldMin:      {v:16,    cls:'lit', g:'farm', label:'Milk yield, Pert minimum (L/day)', step:0.1,
                  dist:'Pert(16, 19, 24)', src:'Teagasc National Farm Survey 2023'},
  yieldMode:     {v:19,    cls:'lit', g:'farm', label:'Milk yield, Pert mode', step:0.1},
  yieldMax:      {v:24,    cls:'lit', g:'farm', label:'Milk yield, Pert maximum', step:0.1},

  /* The shedding terms are composite per-animal load terms, not concentrations in
     an individual animal's milk. In the bulk tank equation each term is multiplied
     by the number of infected animals, divided by the herd's daily milk volume in
     litres and multiplied by 1000, so it carries the units of a load contributed to
     the bulk tank by one animal over a milking day. Values are unchanged; only the
     labels, distribution text and source text are corrected. */
  shedPosMin:    {v:100,   cls:'lit', g:'shed', label:'Reactor load term, minimum (CFU per animal per milking day)', step:1,
                  dist:'Pert(100, 5000, 50000) CFU per animal per milking day, elicited composite per-animal load',
                  src:'Elicited composite term anchored on Collins systematic review and meta-analysis 2021. No measured estimate exists for the quantity of M. bovis shed in the milk of tuberculin-positive cattle, so this term combines shedding frequency and shedding level into a single per-animal daily load'},
  shedPosMode:   {v:5000,  cls:'lit', g:'shed', label:'Reactor load term, mode', step:10},
  shedPosMax:    {v:50000, cls:'lit', g:'shed', label:'Reactor load term, maximum', step:100},
  shedNegMin:    {v:0,     cls:'lit', g:'shed', label:'Non-reactor load term, minimum (CFU per animal per milking day)', step:1e-6,
                  dist:'Pert(0, 100, 1000) CFU per animal per milking day, elicited composite per-animal load',
                  src:'Elicited composite term informed by Nuñez-Garcia et al. 2017. No measured estimate exists for milk shedding by test-negative infected cattle'},
  shedNegMode:   {v:100,   cls:'lit', g:'shed', label:'Non-reactor load term, mode', step:1},
  shedNegMax:    {v:1000,  cls:'lit', g:'shed', label:'Non-reactor load term, maximum', step:10},

  /* --- processing distributions --- */
  curdMin:       {v:0.75,  cls:'lit', g:'proc', label:'Curd retention, minimum', step:0.01,
                  dist:'Pert(0.75, 0.84, 0.95)', src:'Forgrave et al. 2016'},
  curdMode:      {v:0.84,  cls:'lit', g:'proc', label:'Curd retention, mode', step:0.01},
  curdMax:       {v:0.97,  cls:'lit', g:'proc', label:'Curd retention, maximum', step:0.01},
  concMin:       {v:2.3,   cls:'lit', g:'proc', label:'Concentration factor, minimum', step:0.1,
                  dist:'Pert(2.3, 4.8, 5.8)',
                  src:'Forgrave et al. 2016, p.1462, measured concentration factors 2.3, 4.8, 5.4 and 5.8. Corrected 2026-12-21 from Pert(3, 6, 10), whose mode exceeded every measured value'},
  concMode:      {v:4.8,   cls:'lit', g:'proc', label:'Concentration factor, mode', step:0.1},
  concMax:       {v:5.8,   cls:'lit', g:'proc', label:'Concentration factor, maximum', step:0.1},
  dValue:        {v:58,    cls:'lit', g:'proc', label:'D-value, mean (days)', step:0.1,
                  dist:'Lognormal(mean 58.0, SD 27.15), bounded [5, 400] days',
                  src:'Forgrave et al. 2016, J Appl Microbiol 121:1457-1468, Table 2, p.1462. Pooled mean of the six high-inoculum cheese x genotype cells (Cheddar 43, 73, 56; Caerphilly 49, 63, 64 days). ANOVA found no significant difference between cheese types or between genotypes, so the cells pool; the paper reports overall values of 57 days for Cheddar and 59 for Caerphilly'},
  dValueSd:      {v:27.15, cls:'lit', g:'proc', label:'D-value, standard deviation (days)', step:0.01,
                  dist:'Total SD across cheeses, genotypes and replicates',
                  src:'Derived from Forgrave Table 2, p.1462: cell SDs 3, 5, 13, 12, 15 and 56 days. Total variance for a randomly drawn cheese = between-cell 119.2 + mean within-cell 618.0 = 737.2, so SD = 27.15 days. Corrected 2026-12-21 from 10, which is the between-cell spread alone and omits replicate variance. Sampled lognormally because a Normal with this SD places 3.9 per cent of its mass below 10 days and inflates the mean log10 reduction from 2.68 to 6.56'},
  matMin:        {v:30,    cls:'lit', g:'proc', label:'Maturation, Pert minimum (days)', step:1,
                  dist:'Pert(30, 120, 365)', src:'Irish farmhouse cheese range'},
  matMode:       {v:120,   cls:'lit', g:'proc', label:'Maturation, Pert mode', step:1},
  matMax:        {v:365,   cls:'lit', g:'proc', label:'Maturation, Pert maximum', step:1},
  pastLr:        {v:4.5,   cls:'lit', g:'proc', label:'Pasteurisation log reduction', step:0.1,
                  dist:'Normal(4.5, 0.2)', src:'Hammer et al. 2015; Collins and More 2022'},
  pastLrSd:      {v:0.2,   cls:'lit', g:'proc', label:'Pasteurisation, standard deviation', step:0.01},
  retailMin:     {v:3,     cls:'cal', g:'proc', label:'Retail storage, minimum (days)', step:1,
                  dist:'Pert(3, 14, 30)', src:'Supply chain estimate'},
  retailMode:    {v:14,    cls:'cal', g:'proc', label:'Retail storage, mode', step:1},
  retailMax:     {v:30,    cls:'cal', g:'proc', label:'Retail storage, maximum', step:1},
  domMin:        {v:1,     cls:'cal', g:'proc', label:'Domestic storage, minimum (days)', step:1,
                  dist:'Pert(1, 5, 14)', src:'Supply chain estimate'},
  domMode:       {v:5,     cls:'cal', g:'proc', label:'Domestic storage, mode', step:1},
  domMax:        {v:14,    cls:'cal', g:'proc', label:'Domestic storage, maximum', step:1},
  domTempMin:    {v:4.0,   cls:'lit', g:'proc', label:'Domestic temperature, minimum (°C)', step:0.1,
                  dist:'Pert(4.0, 6.2, 8.6); reproduces P(T>5 C) = 0.916 and a 75th percentile of 6.87 C',
                  src:'Evans and Redmond 2016, Time-temperature profiling of United Kingdom consumers domestic refrigerators, Journal of Food Protection 79(12):2119-2127, doi 10.4315/0362-028X.JFP-16-270. n = 43 UK consumer refrigerators logged continuously over 6.5 days: 91 per cent had mean operating temperatures above 5.0 C, none operated at or below 5.0 C for the whole study, and the 75th percentile of 24-hour mean values was 6.7 C. Fitted to those two published quantiles, which describe the bulk of the distribution; the reported extremes of -1.7 and 17.9 C are single units within a 43-refrigerator sample and are not used to set the shape. Corrected 2026-12-21, replacing an unsourced Pert(4, 7, 12) and an interim New Zealand substitution that put far too much mass below 5 C for a UK or Irish population'},
  domTempMode:   {v:6.2,   cls:'lit', g:'proc', label:'Domestic temperature, mode', step:0.1},
  domTempMax:    {v:8.6,   cls:'lit', g:'proc', label:'Domestic temperature, maximum', step:0.1},

  ccPMin:        {v:0.005, cls:'cal', g:'cc', label:'Post-process contamination probability, minimum', step:0.001,
                  dist:'Pert(0.005, 0.02, 0.08)', src:'Tiwari et al. 2014, tightened for HACCP-compliant Irish farmhouse dairies'},
  ccPMode:       {v:0.02,  cls:'cal', g:'cc', label:'Post-process contamination probability, mode', step:0.001},
  ccPMax:        {v:0.08,  cls:'cal', g:'cc', label:'Post-process contamination probability, maximum', step:0.001},
  ccCMin:        {v:0,     cls:'cal', g:'cc', label:'Post-process contamination level, minimum (CFU/g)', step:1e-5,
                  dist:'Pert(0, 3×10⁻⁴, 3×10⁻³)', src:'Elicited: no measured data for M. bovis in semi-hard cheese'},
  ccCMode:       {v:3e-4,  cls:'cal', g:'cc', label:'Post-process contamination level, mode', step:1e-5},
  ccCMax:        {v:3e-3,  cls:'cal', g:'cc', label:'Post-process contamination level, maximum', step:1e-4},
  ccPastFactor:  {v:0.10,  cls:'cal', g:'cc', label:'Post-process contamination factor, closed system', step:0.01,
                  dist:'Multiplier applied when milk is pasteurised', src:'Working assumption'},

  /* --- dose-response --- */
  rMean:         {v:2e-5,  cls:'cal', g:'dr', label:'Infectivity r, mean', step:1e-6,
                  dist:'Lognormal(2×10⁻⁵, 3×10⁻⁵) truncated [10⁻⁶, 10⁻³]',
                  src:'Re-centred 19 May 2026 from Lognormal(1×10⁻⁴, 1.5×10⁻⁴). Pérez-Lago 2014; EFSA BIOHAZ 2014'},
  rSd:           {v:3e-5,  cls:'cal', g:'dr', label:'Infectivity r, standard deviation', step:1e-6},
  rLo:           {v:1e-6,  cls:'cal', g:'dr', label:'Infectivity r, lower truncation', step:1e-7},
  rHi:           {v:1e-3,  cls:'cal', g:'dr', label:'Infectivity r, upper truncation', step:1e-5},
  suscA:         {v:25,    cls:'lit', g:'dr', label:'Host susceptibility, Beta α', step:1,
                  dist:'Beta(25, 75), mean 0.25', src:'Non-immune fraction, population estimate'},
  suscB:         {v:75,    cls:'lit', g:'dr', label:'Host susceptibility, Beta β', step:1},
  bcgA:          {v:21.5,  cls:'lit', g:'dr', label:'BCG vaccine efficacy, Beta α', step:0.1,
                  dist:'Beta(21.5, 6.8), mean 0.759, 95% 0.589-0.895',
                  src:'Fitted to Colditz et al. 1994, JAMA 271(9):700, odds ratio 0.22 (0.12-0.42) for disseminated tuberculosis, the relevant endpoint since human M. bovis disease is predominantly extrapulmonary. Corrected 2026-12-21 from Beta(75, 25), which was narrower than every published interval and had no source. CAUTION: Abubakar et al. 2013, p.136, gives efficacy decaying at RRR 1.14 per 5 years with evidence only to 10-15 years, and Ireland ceased universal neonatal BCG in April 2015, so adults vaccinated as neonates cannot be assumed protected'},
  bcgB:          {v:6.8,   cls:'lit', g:'dr', label:'BCG vaccine efficacy, Beta β', step:0.1},
  daly:          {v:5.0,   cls:'lit', g:'dr', label:'DALYs per case', step:0.1,
                  dist:'Triangular(3.5, 5.0, 6.8), mean 5.0',
                  src:'Kirk et al. 2015: 607,775 DALYs across 121,268 M. bovis illnesses = 5.01 per illness. NOTE: Kirk per-illness denominator; this model delivers infections, of which roughly 10 per cent progress to disease. A worked Irish case using the published disability weight 0.333 (Salomon et al. 2015, Table 2, p.e717) gives 1.67 DALYs, so 5.01 is conservative'},

  /* --- scenario linkage --- */
  herdFactor:    {v:1.0,   cls:'usr', g:'link', label:'Farm size factor', step:0.01,
                  dist:'Scenario multiplier on daily milk volume', src:'Scenario configuration'},
  procFactor:    {v:1.0,   cls:'usr', g:'link', label:'Processing risk factor', step:0.01,
                  dist:'Scenario multiplier on final cheese concentration', src:'Scenario configuration'},

  iters:         {v:10000, cls:'usr', g:'link', label:'Monte Carlo iterations', step:1000}
};

const CLS = {cso:'CSO surveillance', lit:'Literature', cal:'Calibrated', sce:'Scenario input', usr:'Case input'};

/* values recorded by the reference workbook for the base case */
const REF = {
  btm:1.0906e-4, dose:5.5183e-4, serving:3.4904e-9, annual:3.2670e-7,
  cases:6.4582e-3, dalys:9.6873e-2, lr:2.7044, p05:1.2998e-8,
  median:1.3608e-7, p95:1.2650e-6, cases95:2.4921e-2, infProxy:0.13017,
  ruf:1.50720, prevMult:1.50720, shedMult:1.22768
};

const TEXT_KEYS = new Set(['county','herdType','cheese','dateClear','dateMake','dateLoss','dateAssess']);

function gather(){
  const o={};
  for(const k in P) o[k] = TEXT_KEYS.has(k) ? String(P[k].v) : Number(P[k].v);
  const c = PROFILES.concat(COUNTIES).find(x=>x.n===P.county.v);
  o.countyMult = c ? c.mult : 1;
  o.herdSizeFixed = Number(P.herdSize.v);
  return o;
}
