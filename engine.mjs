// Demo-only operational routing rules. These are not tax eligibility rules.
export const plans = {
  auto: { title: 'Auto-assisted', price: 199, turnaround: 'Light review', minutes: 20 },
  cpa: { title: 'CPA assessment', price: 499, turnaround: 'Full CPA review', minutes: 90 },
  complex: { title: 'Specialist assessment', price: 1500, turnaround: 'Custom scope', minutes: 240 }
};
export const fields = [
  ['foreign', 'Foreign income or overseas residence', 'cpa'],
  ['selfEmployed', 'Self-employment or business income', 'cpa'],
  ['investments', 'Investments or capital transactions', 'cpa'],
  ['credits', 'Unresolved credits, deductions or household details', 'cpa'],
  ['accounts', 'Foreign financial accounts or assets', 'complex'],
  ['entity', 'Foreign entity, partnership or trust ownership', 'complex'],
  ['priorYears', 'Unfiled prior years or amended returns', 'complex'],
  ['uncertain', 'Missing records or uncertain facts', 'cpa']
];
export const samples = {
  simple: {title:'Domestic employee', description:'One employer, complete records', foreign:false,selfEmployed:false,investments:false,credits:false,accounts:false,entity:false,priorYears:false,uncertain:false, documents:true, income:68000, withholding:9200, mockLiability:8400},
  standard: {title:'US taxpayer abroad',description:'Overseas income, additional review',foreign:true,selfEmployed:false,investments:false,credits:false,accounts:false,entity:false,priorYears:false,uncertain:false,documents:true,income:85000,withholding:6000,mockLiability:0},
  complex: {title:'Cross-border business owner',description:'Foreign assets and prior years',foreign:true,selfEmployed:true,investments:true,credits:false,accounts:true,entity:true,priorYears:true,uncertain:true,documents:false,income:125000,withholding:11000,mockLiability:0}
};
export function assess(input) {
  const flags = fields.filter(([id]) => input[id] === true);
  const unknown = fields.filter(([id]) => typeof input[id] !== 'boolean');
  const invalidAmounts = !Number.isFinite(input.income) || input.income < 0 || !Number.isFinite(input.withholding) || input.withholding < 0;
  const specialist = flags.filter(f => f[2] === 'complex');
  const review = flags.filter(f => f[2] === 'cpa');
  const goodDocs = input.documents === true;
  const tier = specialist.length ? 'complex' : (review.length || unknown.length || !goodDocs || invalidAmounts) ? 'cpa' : 'auto';
  const reasons = [...specialist,...review].map(f => f[1]);
  if (!goodDocs) reasons.push('Document set is incomplete or unconfirmed');
  if (unknown.length) reasons.push('One or more intake answers are missing');
  if (invalidAmounts) reasons.push('Reported amounts must be verified');
  if (!reasons.length) reasons.push('No demo escalation flags; records marked complete');
  // This represents an example result from a hypothetical validated tax engine,
  // not an actual calculation. Never infer a tax liability from reported income.
  const mockReady = tier === 'auto' && Number.isFinite(input.mockLiability) && input.mockLiability >= 0;
  return { tier, plan:plans[tier], reasons, flags:flags.length, mockReady,
    mockBalance:mockReady ? input.withholding - input.mockLiability : null,
    status:tier === 'auto' ? 'Awaiting light reviewer sign-off' : tier === 'cpa' ? 'Awaiting CPA review' : 'Awaiting specialist scope' };
}
