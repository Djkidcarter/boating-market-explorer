import type {
  HomologationFramework,
  ProfilerAnswers,
  RankedMarketResult,
} from '../data/marketData';

export function formatEurMarketSize(eurMillions: number): string {
  if (eurMillions >= 1000) {
    return `€${(eurMillions / 1000).toFixed(2)}B`;
  }
  return `€${eurMillions.toLocaleString('en-US')}M`;
}

export function formatHomologationStandard(framework: HomologationFramework): string {
  switch (framework) {
    case 'USCG / ABYC':
      return 'USCG & ABYC Standards';
    case 'EU RCD 2013/53/EU':
      return 'EU RCD 2013/53/EU';
    case 'UKCA':
      return 'UKCA Standards';
  }
}

export const SUGGESTED_ADVISOR_QUESTIONS = [
  'Summarize homologation steps',
  'Explain import duties and VAT',
  'What margin do local dealers expect?',
] as const;

export function buildInitialAdvisorMessage(
  ranked: RankedMarketResult,
  answers: ProfilerAnswers
): string {
  const { market, rank } = ranked;
  const standard = formatHomologationStandard(market.homologationFramework);
  return `Ready to advise on exporting your ${answers.vesselLength} ${answers.hullMaterial} vessel (${answers.propulsionSystem}) from Finland to ${market.name} (Rank #${rank}). Key baseline: ${formatEurMarketSize(market.addressableMarketEurMillions)} addressable market, ${standard}, ${market.tariffRatePercent.toFixed(1)}% import duty, and ${market.estimatedEntryWeeks} weeks estimated homologation lead time. Select a prompt below or ask a specific question.`;
}

export function generateAdvisorReply(
  question: string,
  ranked: RankedMarketResult,
  answers: ProfilerAnswers
): string {
  const q = question.toLowerCase();
  const { market } = ranked;
  const standard = formatHomologationStandard(market.homologationFramework);

  // 1. Homologation / compliance / certification / CE / USCG / ABYC / UKCA
  if (
    q.includes('homologation') ||
    q.includes('compliance') ||
    q.includes('certif') ||
    q.includes('standard') ||
    q.includes('rcd') ||
    q.includes('uscg') ||
    q.includes('abyc') ||
    q.includes('ukca') ||
    q.includes('regulatory') ||
    q.includes('steps')
  ) {
    const stepsList = market.regulatoryChecklist
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.requirement} (${item.authority}, ~${item.typicalLeadWeeks} ${
            item.typicalLeadWeeks === 1 ? 'week' : 'weeks'
          }).`
      )
      .join('\n');

    const propulsionNote =
      answers.propulsionSystem === 'Electric / Hybrid'
        ? `For your Electric / Hybrid powertrain, verify high-voltage marine battery and shore-charging documentation early in the ${standard} technical file.`
        : `For your ${answers.propulsionSystem} package, ensure OEM engine exhaust emissions certificates are included in the handover dossier.`;

    return `Homologation summary for ${market.name} (${standard}, ~${market.estimatedEntryWeeks} weeks total):\n${stepsList}\n\n${propulsionNote}`;
  }

  // 2. Import duties / tariffs / VAT / GST / tax / customs / landed cost
  if (
    q.includes('duty') ||
    q.includes('duties') ||
    q.includes('tariff') ||
    q.includes('vat') ||
    q.includes('tax') ||
    q.includes('gst') ||
    q.includes('mva') ||
    q.includes('customs') ||
    q.includes('rex')
  ) {
    return `Import duties and tax structure for Finnish-built vessels entering ${market.name}:\n- Base import tariff: ${market.tariffRatePercent.toFixed(
      1
    )}%\n- Indirect tax: ${market.vatOrSalesTaxPercent.toFixed(1)}% (${market.vatLabel})\n- Transit from Finland: ~${
      market.shippingTransitDaysFromFinland
    } days\n\nDetails: ${market.tariffNotes}`;
  }

  // 3. Dealer margins / commission / distribution / partners / floorplan
  if (
    q.includes('margin') ||
    q.includes('dealer') ||
    q.includes('partner') ||
    q.includes('distributor') ||
    q.includes('commission') ||
    q.includes('discount') ||
    q.includes('network')
  ) {
    const sampleDealers = market.dealers
      .slice(0, 3)
      .map((d) => `${d.companyName} (${d.city})`)
      .join(', ');

    return `Dealer economics and distribution in ${market.name}:\n- Typical dealer margin: ${market.marketDemand.typicalDealerMarginRange}.\n- Distribution norms: ${market.marketDemand.regionalDistributionNorms}\n- Example vetted partners: ${sampleDealers} (${market.dealers.length} total available on Page 4).`;
  }

  // 4. Shipping / transit / logistics / lead time / timeline
  if (
    q.includes('ship') ||
    q.includes('transit') ||
    q.includes('logistic') ||
    q.includes('transport') ||
    q.includes('timeline') ||
    q.includes('long') ||
    q.includes('weeks')
  ) {
    return `Export timeline from Finland to ${market.name}:\n- Homologation and compliance lead time: ~${market.estimatedEntryWeeks} weeks (${standard}).\n- Marine/Ro-Ro transit from Finland: ~${market.shippingTransitDaysFromFinland} days.\n- Recommended order window: ${market.marketDemand.seasonalBuyingWindow}`;
  }

  // 5. Boat shows / seasons / buying window / demand / length / hull
  if (
    q.includes('season') ||
    q.includes('show') ||
    q.includes('when') ||
    q.includes('demand') ||
    q.includes('buyer') ||
    q.includes('length') ||
    q.includes('hull') ||
    q.includes('propulsion') ||
    q.includes('electric') ||
    q.includes('diesel') ||
    q.includes('outboard')
  ) {
    return `Market demand and timing in ${market.name} for your ${answers.vesselLength} ${answers.hullMaterial} (${answers.propulsionSystem}) profile:\n- Preferred lengths: ${market.marketDemand.preferredBoatLengths}\n- Seasonal buying window: ${market.marketDemand.seasonalBuyingWindow}\n- Key boat shows: ${market.marketDemand.keyBoatShows}\n- Brand fit: ${market.finnishBrandFit}`;
  }

  // 6. General fallback with grounded country facts
  return `Export snapshot for ${market.name} (${market.isoCode}) tailored to your ${answers.vesselLength} ${answers.hullMaterial} model:\n- Addressable market: ${formatEurMarketSize(
    market.addressableMarketEurMillions
  )} (+${market.annualGrowthPercent.toFixed(1)}% annual growth)\n- Homologation: ${standard} (~${
    market.estimatedEntryWeeks
  } weeks)\n- Import duty & tax: ${market.tariffRatePercent.toFixed(1)}% duty, ${market.vatOrSalesTaxPercent.toFixed(
    1
  )}% ${market.vatLabel}\n- Typical dealer margin: ${
    market.marketDemand.typicalDealerMarginRange
  }\n\nYou can also ask specifically about homologation steps, duties and VAT, dealer margins, boat shows, or shipping lead times from Finland.`;
}
