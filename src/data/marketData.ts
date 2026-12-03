export type HullMaterialOption =
  | 'Aluminum'
  | 'Fiberglass / GRP'
  | 'Wood / Composite';

export type VesselLengthOption =
  | 'Under 7m'
  | '7m–10m'
  | '10m–15m'
  | 'Over 15m';

export type PropulsionSystemOption =
  | 'Outboard Gas'
  | 'Inboard Diesel'
  | 'Electric / Hybrid';

export type ExportPriorityOption =
  | 'Fastest Regulatory Entry'
  | 'Highest Unit Margin'
  | 'Strongest Dealer Network';

export interface ProfilerAnswers {
  hullMaterial: HullMaterialOption;
  vesselLength: VesselLengthOption;
  propulsionSystem: PropulsionSystemOption;
  exportPriority: ExportPriorityOption;
}

export type ProfilerQuestionId = keyof ProfilerAnswers;

export interface ProfilerOption<T extends string = string> {
  value: T;
  label: T;
  description: string;
}

export interface ProfilerQuestion<K extends ProfilerQuestionId = ProfilerQuestionId> {
  id: K;
  title: string;
  helperText: string;
  options: ProfilerOption<ProfilerAnswers[K]>[];
}

export const PROFILER_QUESTIONS: [
  ProfilerQuestion<'hullMaterial'>,
  ProfilerQuestion<'vesselLength'>,
  ProfilerQuestion<'propulsionSystem'>,
  ProfilerQuestion<'exportPriority'>,
] = [
  {
    id: 'hullMaterial',
    title: 'Hull material',
    helperText: 'Select the primary hull construction used in your export model line.',
    options: [
      {
        value: 'Aluminum',
        label: 'Aluminum',
        description: 'Welded marine-grade alloy hulls built for coastal and archipelago durability.',
      },
      {
        value: 'Fiberglass / GRP',
        label: 'Fiberglass / GRP',
        description: 'Series-produced composite hulls suited for day cruisers and offshore consoles.',
      },
      {
        value: 'Wood / Composite',
        label: 'Wood / Composite',
        description: 'Carbon-epoxy, cold-molded, or semi-custom performance and cruising yachts.',
      },
    ],
  },
  {
    id: 'vesselLength',
    title: 'Vessel length / LOA',
    helperText: 'Choose the primary length overall class targeted for international distribution.',
    options: [
      {
        value: 'Under 7m',
        label: 'Under 7m',
        description: 'Trailerable dayboats, runabouts, and coastal utility craft.',
      },
      {
        value: '7m–10m',
        label: '7m–10m',
        description: 'Weekend commuters, cabin boats, and adventure day cruisers.',
      },
      {
        value: '10m–15m',
        label: '10m–15m',
        description: 'Twin-engine offshore cruisers, pilothouse boats, and express yachts.',
      },
      {
        value: 'Over 15m',
        label: 'Over 15m',
        description: 'Flagship motor yachts and bluewater sailing yachts.',
      },
    ],
  },
  {
    id: 'propulsionSystem',
    title: 'Propulsion system',
    helperText: 'Indicate the primary propulsion architecture offered on this export vessel.',
    options: [
      {
        value: 'Outboard Gas',
        label: 'Outboard Gas',
        description: 'Single or multi-rig petrol outboard packages.',
      },
      {
        value: 'Inboard Diesel',
        label: 'Inboard Diesel',
        description: 'Stern-drive, shaft, or IPS diesel propulsion for extended cruising range.',
      },
      {
        value: 'Electric / Hybrid',
        label: 'Electric / Hybrid',
        description: 'Zero-emission battery-electric or serial hybrid marine powertrains.',
      },
    ],
  },
  {
    id: 'exportPriority',
    title: 'Primary export priority',
    helperText: 'Define the commercial objective carrying the highest weight in market selection.',
    options: [
      {
        value: 'Fastest Regulatory Entry',
        label: 'Fastest Regulatory Entry',
        description: 'Minimize homologation redesigns, customs friction, and time to first delivery.',
      },
      {
        value: 'Highest Unit Margin',
        label: 'Highest Unit Margin',
        description: 'Prioritize markets with strong retail price realization for Finnish craft.',
      },
      {
        value: 'Strongest Dealer Network',
        label: 'Strongest Dealer Network',
        description: 'Focus on established multi-branch importers, service yards, and boat shows.',
      },
    ],
  },
];

export interface RegulatoryChecklistItem {
  id: string;
  requirement: string;
  authority: string;
  typicalLeadWeeks: number;
  notes: string;
}

export type PartnerType =
  | 'Authorized Dealer'
  | 'Service & Commissioning Yard'
  | 'Import Distributor';

export type VesselSegmentCategory =
  | 'Day Cruisers & Outboards'
  | 'Pilothouse & All-Weather'
  | 'Offshore & Motor Yachts'
  | 'Electric & Composite';

export interface LocalDealerPartner {
  id: string;
  companyName: string;
  city: string;
  partnerType: PartnerType;
  vesselSegment: VesselSegmentCategory;
  boatSegment: string;
  contactPerson: string;
  contactRole: string;
  email: string;
  phone: string;
  website: string;
}

export type HomologationFramework =
  | 'USCG / ABYC'
  | 'EU RCD 2013/53/EU'
  | 'UKCA';

export interface MarketDemandProfile {
  preferredBoatLengths: string;
  seasonalBuyingWindow: string;
  regionalDistributionNorms: string;
  typicalDealerMarginRange: string;
  keyBoatShows: string;
}

export interface TargetExportMarket {
  id: string;
  isoCode: 'US' | 'NO' | 'DE' | 'SE' | 'GB';
  isoNumeric: '840' | '578' | '276' | '752' | '826';
  name: string;
  region: string;
  addressableMarketEurMillions: number;
  annualGrowthPercent: number;
  homologationFramework: HomologationFramework;
  tariffRatePercent: number;
  tariffNotes: string;
  vatOrSalesTaxPercent: number;
  vatLabel: string;
  estimatedEntryWeeks: number;
  shippingTransitDaysFromFinland: number;
  exportOverview: string;
  finnishBrandFit: string;
  marketDemand: MarketDemandProfile;
  regulatoryChecklist: RegulatoryChecklistItem[];
  dealers: LocalDealerPartner[];
  scoringWeights: {
    hullMaterial: Record<HullMaterialOption, number>;
    vesselLength: Record<VesselLengthOption, number>;
    propulsionSystem: Record<PropulsionSystemOption, number>;
    exportPriority: Record<ExportPriorityOption, number>;
  };
}

export const TARGET_EXPORT_MARKETS: TargetExportMarket[] = [
  {
    id: 'united-states',
    isoCode: 'US',
    isoNumeric: '840',
    name: 'United States',
    region: 'North America',
    addressableMarketEurMillions: 4850,
    annualGrowthPercent: 5.2,
    homologationFramework: 'USCG / ABYC',
    tariffRatePercent: 1.5,
    tariffNotes:
      '1.5% MFN customs duty under HTSUS 8903 for Finnish-built motorboats and sailboats; additional state sales tax applies at registration.',
    vatOrSalesTaxPercent: 6.5,
    vatLabel: 'Average state sales tax',
    estimatedEntryWeeks: 18,
    shippingTransitDaysFromFinland: 24,
    exportOverview:
      'Largest addressable market for Nordic adventure dayboats, offshore center consoles, and semi-custom bluewater yachts, led by Florida, the Northeast, and the Pacific Northwest.',
    finnishBrandFit:
      'Strong retail margin realization for Finnish twin-stepped hull designs and all-weather pilothouse models positioned above domestic volume builders.',
    marketDemand: {
      preferredBoatLengths:
        '8.5m–14m multi-outboard dayboats and offshore center consoles dominate Florida and Northeast demand, with 10m–15m enclosed pilothouse hulls leading the Pacific Northwest.',
      seasonalBuyingWindow:
        'Primary order intake runs from October (Fort Lauderdale) through February (Miami), with peak retail handovers between March and July.',
      regionalDistributionNorms:
        'Exclusive regional territories across multi-location dealer groups; dealers expect floorplan financing support, 20%–26% gross retail margin, and domestic spare-parts staging.',
      typicalDealerMarginRange: '20% to 26% gross margin on ex-works price (22%–28% on optional equipment)',
      keyBoatShows: 'Fort Lauderdale International Boat Show (Oct), Miami International Boat Show (Feb), Annapolis & Seattle Boat Shows',
    },
    regulatoryChecklist: [
      {
        id: 'us-mic',
        requirement: 'USCG Manufacturer Identification Code (MIC) and 12-character HIN format',
        authority: 'U.S. Coast Guard',
        typicalLeadWeeks: 4,
        notes: 'Required for all recreational craft imported into U.S. customs territory.',
      },
      {
        id: 'us-abyc',
        requirement: 'ABYC electrical (120V / 60Hz shore power), fuel, and ventilation compliance',
        authority: 'ABYC / NMMA',
        typicalLeadWeeks: 8,
        notes: 'European 230V / 50Hz installations must be converted and certified to ABYC E-11 standards.',
      },
      {
        id: 'us-epa',
        requirement: 'EPA marine engine exhaust and diurnal evaporative fuel system certification',
        authority: 'U.S. EPA',
        typicalLeadWeeks: 4,
        notes: 'Outboards and diesels must carry valid U.S. EPA emissions labels; CARB compliance required for California.',
      },
      {
        id: 'us-customs',
        requirement: 'CBP Form 7501 entry summary, ISF 10+2 filing, and Ro-Ro marine insurance',
        authority: 'U.S. Customs and Border Protection',
        typicalLeadWeeks: 2,
        notes: 'Most Finnish hulls ship via Ro-Ro from Kotka or Hanko to Jacksonville, Baltimore, or Savannah.',
      },
    ],
    dealers: [
      {
        id: 'us-nautical-ventures',
        companyName: 'Nautical Ventures Marine Group',
        city: 'Fort Lauderdale, FL',
        partnerType: 'Import Distributor',
        vesselSegment: 'Day Cruisers & Outboards',
        boatSegment: '7m–15m outboard adventure boats and day cruisers',
        contactPerson: 'Roger Moore',
        contactRole: 'VP of European Imports',
        email: 'imports@nauticalventures-example.com',
        phone: '+1 954-555-0142',
        website: 'https://nauticalventures-example.com',
      },
      {
        id: 'us-east-coast-yacht',
        companyName: 'East Coast Yacht Sales',
        city: 'Yarmouth, ME',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Offshore & Motor Yachts',
        boatSegment: '10m–18m pilothouse cruisers and bluewater yachts',
        contactPerson: 'Hannah Lindholm',
        contactRole: 'Managing Partner',
        email: 'partners@eastcoastyachtsales-example.com',
        phone: '+1 207-555-0188',
        website: 'https://eastcoastyachtsales-example.com',
      },
      {
        id: 'us-puget-sound-nordic',
        companyName: 'Puget Sound Nordic Marine',
        city: 'Seattle, WA',
        partnerType: 'Service & Commissioning Yard',
        vesselSegment: 'Pilothouse & All-Weather',
        boatSegment: '7m–14m aluminum and all-weather commuter craft',
        contactPerson: 'Erik Sorensen',
        contactRole: 'Commissioning & Sales Director',
        email: 'sales@psnordicmarine-example.com',
        phone: '+1 206-555-0194',
        website: 'https://psnordicmarine-example.com',
      },
      {
        id: 'us-great-lakes-yacht',
        companyName: 'Great Lakes Yacht Brokers',
        city: 'Traverse City, MI',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Electric & Composite',
        boatSegment: 'Under 10m GRP bowriders, electric dayboats, and cabin cruisers',
        contactPerson: 'Claire Dawson',
        contactRole: 'Dealer Principal',
        email: 'trade@greatlakesyacht-example.com',
        phone: '+1 231-555-0126',
        website: 'https://greatlakesyacht-example.com',
      },
    ],
    scoringWeights: {
      hullMaterial: {
        Aluminum: 74,
        'Fiberglass / GRP': 95,
        'Wood / Composite': 88,
      },
      vesselLength: {
        'Under 7m': 58,
        '7m–10m': 88,
        '10m–15m': 96,
        'Over 15m': 95,
      },
      propulsionSystem: {
        'Outboard Gas': 96,
        'Inboard Diesel': 78,
        'Electric / Hybrid': 62,
      },
      exportPriority: {
        'Fastest Regulatory Entry': 42,
        'Highest Unit Margin': 96,
        'Strongest Dealer Network': 94,
      },
    },
  },
  {
    id: 'norway',
    isoCode: 'NO',
    isoNumeric: '578',
    name: 'Norway',
    region: 'Northern Europe (EEA)',
    addressableMarketEurMillions: 1240,
    annualGrowthPercent: 5.4,
    homologationFramework: 'EU RCD 2013/53/EU',
    tariffRatePercent: 0.0,
    tariffNotes:
      '0.0% customs duty for EU-origin Finnish recreational craft under the EEA Agreement; 25.0% Norwegian import VAT (MVA) is collected at border clearance.',
    vatOrSalesTaxPercent: 25.0,
    vatLabel: 'Import VAT (MVA)',
    estimatedEntryWeeks: 4,
    shippingTransitDaysFromFinland: 3,
    exportOverview:
      'Historically the single highest-value export destination for Finnish boatbuilders per capita, driven by all-weather fjord commuting, aluminum utility craft, and rapid marine electrification.',
    finnishBrandFit:
      'Direct climate and sea-state alignment with Finland; Norwegian buyers readily pay a premium for Finnish aluminum, cabin, and electric boat engineering.',
    marketDemand: {
      preferredBoatLengths:
        '6.5m–10.5m enclosed commuter craft, walkaround day cruisers, and welded aluminum hulls account for the majority of annual unit volume.',
      seasonalBuyingWindow:
        'Dealer pre-orders close between September and November for spring delivery; consumer retail peaks from March through June ahead of summer fjord cruising.',
      regionalDistributionNorms:
        'Coastline-segmented dealer network covering Oslofjord, Sørlandet, and Vestland; dealers expect 16%–21% margin, turnkey rigging, and rapid warranty parts dispatch from Finland.',
      typicalDealerMarginRange: '16% to 21% gross margin (plus 25%–30% on dealer-fitted electronics and rigging)',
      keyBoatShows: 'Sjøen for Alle (Oslo, Mar) and Båter i Sjøen (Aker Brygge, Sep)',
    },
    regulatoryChecklist: [
      {
        id: 'no-rcd',
        requirement: 'EU Declaration of Conformity (RCD 2013/53/EU) and CE builder plate',
        authority: 'Norwegian Maritime Authority (Sjøfartsdirektoratet)',
        typicalLeadWeeks: 1,
        notes: 'CE certification completed in Finland is directly recognized across the EEA without re-testing.',
      },
      {
        id: 'no-origin',
        requirement: 'EUR.1 movement certificate or invoice declaration of EU preferential origin',
        authority: 'Norwegian Customs (Tolletaten)',
        typicalLeadWeeks: 1,
        notes: 'Required at the Swedish-Norwegian border to secure 0% EEA customs duty.',
      },
      {
        id: 'no-manual',
        requirement: 'Owner manual and safety placards in Norwegian (or accepted Scandinavian language)',
        authority: 'Norwegian Maritime Authority',
        typicalLeadWeeks: 1,
        notes: 'Norwegian or Swedish safety documentation is expected for consumer handover.',
      },
      {
        id: 'no-mva',
        requirement: 'Import VAT (25% MVA) deferral registration via Norwegian dealer',
        authority: 'Norwegian Tax Administration (Skatteetaten)',
        typicalLeadWeeks: 1,
        notes: 'Established Norwegian dealers account for import MVA through periodic VAT returns.',
      },
    ],
    dealers: [
      {
        id: 'no-oslofjord-marin',
        companyName: 'Oslofjord Marin AS',
        city: 'Asker',
        partnerType: 'Import Distributor',
        vesselSegment: 'Electric & Composite',
        boatSegment: '7m–12m day cruisers, cabin boats, and electric craft',
        contactPerson: 'Henrik Solberg',
        contactRole: 'Managing Director',
        email: 'import@oslofjordmarin-example.no',
        phone: '+47 66 55 01 20',
        website: 'https://oslofjordmarin-example.no',
      },
      {
        id: 'no-vestland-batsenter',
        companyName: 'Vestland Båtsenter AS',
        city: 'Bergen',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Pilothouse & All-Weather',
        boatSegment: 'Under 10m aluminum commuter and pilothouse vessels',
        contactPerson: 'Ingrid Halvorsen',
        contactRole: 'Commercial Sales Lead',
        email: 'forhandler@vestlandbatsenter-example.no',
        phone: '+47 55 55 01 44',
        website: 'https://vestlandbatsenter-example.no',
      },
      {
        id: 'no-sorlandet-yachting',
        companyName: 'Sørlandet Yachting AS',
        city: 'Kristiansand',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Offshore & Motor Yachts',
        boatSegment: '10m–16m offshore motor cruisers and composite yachts',
        contactPerson: 'Morten Bakke',
        contactRole: 'Head of Brokerage & New Sales',
        email: 'sales@sorlandetyachting-example.no',
        phone: '+47 38 55 01 75',
        website: 'https://sorlandetyachting-example.no',
      },
      {
        id: 'no-nordkyst-marine',
        companyName: 'Nordkyst Marine Service AS',
        city: 'Stavanger',
        partnerType: 'Service & Commissioning Yard',
        vesselSegment: 'Day Cruisers & Outboards',
        boatSegment: '7m–15m inboard diesel pilothouse and outboard day cruisers',
        contactPerson: 'Kari Nygård',
        contactRole: 'Technical Yard Manager',
        email: 'post@nordkystmarine-example.no',
        phone: '+47 51 55 01 89',
        website: 'https://nordkystmarine-example.no',
      },
    ],
    scoringWeights: {
      hullMaterial: {
        Aluminum: 97,
        'Fiberglass / GRP': 84,
        'Wood / Composite': 80,
      },
      vesselLength: {
        'Under 7m': 88,
        '7m–10m': 97,
        '10m–15m': 84,
        'Over 15m': 68,
      },
      propulsionSystem: {
        'Outboard Gas': 88,
        'Inboard Diesel': 89,
        'Electric / Hybrid': 98,
      },
      exportPriority: {
        'Fastest Regulatory Entry': 86,
        'Highest Unit Margin': 88,
        'Strongest Dealer Network': 82,
      },
    },
  },
  {
    id: 'germany',
    isoCode: 'DE',
    isoNumeric: '276',
    name: 'Germany',
    region: 'Central Europe (EU)',
    addressableMarketEurMillions: 2680,
    annualGrowthPercent: 4.1,
    homologationFramework: 'EU RCD 2013/53/EU',
    tariffRatePercent: 0.0,
    tariffNotes:
      '0.0% customs duty within the EU Single Market; intra-community B2B supply is zero-rated for Finnish VAT with 19.0% German VAT accounted on retail sale.',
    vatOrSalesTaxPercent: 19.0,
    vatLabel: 'VAT (MwSt)',
    estimatedEntryWeeks: 3,
    shippingTransitDaysFromFinland: 4,
    exportOverview:
      'Europe’s largest consumer boatbuilding import hub, serving Baltic and North Sea coastal buyers, alpine lake regions, and German owners berthing vessels in the Mediterranean.',
    finnishBrandFit:
      'High engineering trust in Finnish quality; boot Düsseldorf provides unmatched distributor visibility for 8m–18m cruisers and zero-emission lake boats.',
    marketDemand: {
      preferredBoatLengths:
        '7m–10m trailerable dayboats and electric lake craft in southern Germany, alongside 10m–16m coastal cruisers for Baltic and Mediterranean-berthing owners.',
      seasonalBuyingWindow:
        'boot Düsseldorf in January drives 40%–50% of annual dealer order books, followed by Hamburg and Friedrichshafen shows for spring and autumn commissioning.',
      regionalDistributionNorms:
        'Regional importers expect protected federal-state territories, 17%–22% dealer margin, German-language documentation, and co-funded boot Düsseldorf exhibition support.',
      typicalDealerMarginRange: '17% to 22% gross margin on base vessel (15%–18% on flagship models over 14m)',
      keyBoatShows: 'boot Düsseldorf (Jan), Interboot Friedrichshafen (Sep), hanseboot / Ancora Yachtfestival (May)',
    },
    regulatoryChecklist: [
      {
        id: 'de-rcd',
        requirement: 'EU RCD 2013/53/EU Declaration of Conformity and technical construction file',
        authority: 'Federal Maritime and Hydrographic Agency (BSH)',
        typicalLeadWeeks: 1,
        notes: 'No customs border formalities apply between Finland and Germany.',
      },
      {
        id: 'de-manual',
        requirement: 'German-language owner manual, CE warning labels, and warranty documentation',
        authority: 'Market Surveillance Authorities (Gewerbeaufsicht)',
        typicalLeadWeeks: 2,
        notes: 'Mandatory under German Product Safety Act (ProdSG) before retail handover.',
      },
      {
        id: 'de-bso',
        requirement: 'Lake Constance Shipping Ordinance (BSO II) emissions compliance (if inland-bound)',
        authority: 'Landratsamt Bodenseekreis',
        typicalLeadWeeks: 3,
        notes: 'Required for boats sold into the Bodensee region; electric propulsion receives streamlined approval.',
      },
      {
        id: 'de-vat',
        requirement: 'EU intra-community VAT ID verification and CMR road/ferry transport proof',
        authority: 'Federal Central Tax Office (BZSt)',
        typicalLeadWeeks: 1,
        notes: 'Direct Ro-Ro ferry links from Helsinki to Travemünde simplify dealer deliveries.',
      },
    ],
    dealers: [
      {
        id: 'de-ostsee-yachting',
        companyName: 'Ostsee Yachting GmbH',
        city: 'Kiel',
        partnerType: 'Import Distributor',
        vesselSegment: 'Offshore & Motor Yachts',
        boatSegment: '10m–18m GRP and composite coastal cruisers',
        contactPerson: 'Lukas Schneider',
        contactRole: 'Managing Director',
        email: 'vertrieb@ostseeyachting-example.de',
        phone: '+49 431 5550 112',
        website: 'https://ostseeyachting-example.de',
      },
      {
        id: 'de-hanseatic-marine',
        companyName: 'Hanseatic Marine Center GmbH',
        city: 'Hamburg',
        partnerType: 'Service & Commissioning Yard',
        vesselSegment: 'Pilothouse & All-Weather',
        boatSegment: '7m–14m all-weather pilothouse and aluminum boats',
        contactPerson: 'Katrin Weber',
        contactRole: 'Head of Commissioning & Imports',
        email: 'partner@hanseaticmarine-example.de',
        phone: '+49 40 5550 148',
        website: 'https://hanseaticmarine-example.de',
      },
      {
        id: 'de-bodensee-elektro',
        companyName: 'Bodensee Elektroboote & Yachthandel',
        city: 'Friedrichshafen',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Electric & Composite',
        boatSegment: 'Under 10m electric, hybrid, and day cruiser models',
        contactPerson: 'Stefan Keller',
        contactRole: 'Sales Director',
        email: 'info@bodensee-elektroboote-example.de',
        phone: '+49 7541 5550 190',
        website: 'https://bodensee-elektroboote-example.de',
      },
      {
        id: 'de-rhein-ruhr-bootshaus',
        companyName: 'Rhein-Ruhr Bootshaus GmbH',
        city: 'Düsseldorf',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Day Cruisers & Outboards',
        boatSegment: '7m–15m outboard dayboats and Mediterranean-spec cruisers',
        contactPerson: 'Julia Brandt',
        contactRole: 'Partner Acquisition Lead',
        email: 'haendler@rheinruhrboot-example.de',
        phone: '+49 211 5550 164',
        website: 'https://rheinruhrboot-example.de',
      },
    ],
    scoringWeights: {
      hullMaterial: {
        Aluminum: 78,
        'Fiberglass / GRP': 90,
        'Wood / Composite': 91,
      },
      vesselLength: {
        'Under 7m': 74,
        '7m–10m': 84,
        '10m–15m': 91,
        'Over 15m': 89,
      },
      propulsionSystem: {
        'Outboard Gas': 76,
        'Inboard Diesel': 90,
        'Electric / Hybrid': 91,
      },
      exportPriority: {
        'Fastest Regulatory Entry': 93,
        'Highest Unit Margin': 80,
        'Strongest Dealer Network': 92,
      },
    },
  },
  {
    id: 'sweden',
    isoCode: 'SE',
    isoNumeric: '752',
    name: 'Sweden',
    region: 'Northern Europe (EU)',
    addressableMarketEurMillions: 1180,
    annualGrowthPercent: 4.6,
    homologationFramework: 'EU RCD 2013/53/EU',
    tariffRatePercent: 0.0,
    tariffNotes:
      '0.0% customs duty within the EU Single Market; frictionless overnight ferry transport from Turku or Helsinki to Stockholm.',
    vatOrSalesTaxPercent: 25.0,
    vatLabel: 'VAT (Moms)',
    estimatedEntryWeeks: 2,
    shippingTransitDaysFromFinland: 1,
    exportOverview:
      'Natural first-step export market for Finnish yards, featuring dense Stockholm and Gothenburg archipelago ownership, shared cultural aesthetics, and pioneering electric boat adoption.',
    finnishBrandFit:
      'Highest logistical efficiency and fastest dealer onboarding for Finnish builders, particularly in sub-10m aluminum, outboard dayboats, and electric commuters.',
    marketDemand: {
      preferredBoatLengths:
        '5.5m–9.5m archipelago commuters, aluminum bowriders, and compact cabin boats dominate Stockholm and Gothenburg volume.',
      seasonalBuyingWindow:
        'Order intake clusters around Allt för sjön (March) and Gustavsberg floating show (September), with delivery concentrated in April and May.',
      regionalDistributionNorms:
        'High-volume full-service marinas act as dealers with winter storage and engine service; standard margins run 15%–19% with overnight Ro-Ro replenishment from Turku or Helsinki.',
      typicalDealerMarginRange: '15% to 19% gross margin (volume-backed rebates of 1%–2% for multi-unit pre-season stock)',
      keyBoatShows: 'Allt för sjön (Stockholm, Mar), Båtmässan (Gothenburg, Feb), Allt på Sjön (Gustavsberg, Sep)',
    },
    regulatoryChecklist: [
      {
        id: 'se-rcd',
        requirement: 'EU RCD 2013/53/EU Declaration of Conformity and CIN verification',
        authority: 'Swedish Transport Agency (Transportstyrelsen)',
        typicalLeadWeeks: 1,
        notes: 'Identical EU regulatory baseline to Finland with zero border customs processing.',
      },
      {
        id: 'se-manual',
        requirement: 'Swedish-language owner manual and safety notices',
        authority: 'Swedish Consumer Agency (Konsumentverket)',
        typicalLeadWeeks: 1,
        notes: 'Many Finnish yards already maintain bilingual Finnish/Swedish technical manuals.',
      },
      {
        id: 'se-antifouling',
        requirement: 'Baltic-compliant biocide-free or approved antifouling hull coating',
        authority: 'Swedish Chemicals Agency (KemI)',
        typicalLeadWeeks: 1,
        notes: 'East-coast Baltic marinas strictly enforce copper-leaching limits on recreational hulls.',
      },
    ],
    dealers: [
      {
        id: 'se-skargardsbatar',
        companyName: 'Skärgårdsbåtar Stockholm AB',
        city: 'Nacka, Stockholm',
        partnerType: 'Import Distributor',
        vesselSegment: 'Electric & Composite',
        boatSegment: 'Under 10m aluminum, outboard dayboats, and electric commuters',
        contactPerson: 'Anders Lindqvist',
        contactRole: 'Chief Executive Officer',
        email: 'inkop@skargardsbatar-example.se',
        phone: '+46 8 555 01 30',
        website: 'https://skargardsbatar-example.se',
      },
      {
        id: 'se-vastkust-marin',
        companyName: 'Västkust Marin & Yachts AB',
        city: 'Gothenburg',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Pilothouse & All-Weather',
        boatSegment: '7m–14m all-weather cabin boats and coastal cruisers',
        contactPerson: 'Sofia Bergström',
        contactRole: 'Head of New Boat Sales',
        email: 'sales@vastkustmarin-example.se',
        phone: '+46 31 555 01 58',
        website: 'https://vastkustmarin-example.se',
      },
      {
        id: 'se-marstrand-nordic',
        companyName: 'Marstrand Nordic Yachts AB',
        city: 'Marstrand',
        partnerType: 'Service & Commissioning Yard',
        vesselSegment: 'Offshore & Motor Yachts',
        boatSegment: '10m–18m composite performance cruisers and sailing yachts',
        contactPerson: 'Johan Ekman',
        contactRole: 'Yard & Handover Director',
        email: 'brokerage@marstrandnordic-example.se',
        phone: '+46 303 555 01 72',
        website: 'https://marstrandnordic-example.se',
      },
      {
        id: 'se-oresund-marin',
        companyName: 'Öresund Marin Center AB',
        city: 'Malmö',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Day Cruisers & Outboards',
        boatSegment: 'Under 10m GRP bowriders and weekend cruisers',
        contactPerson: 'Emma Sjöberg',
        contactRole: 'Commercial Manager',
        email: 'dealer@oresundmarin-example.se',
        phone: '+46 40 555 01 41',
        website: 'https://oresundmarin-example.se',
      },
    ],
    scoringWeights: {
      hullMaterial: {
        Aluminum: 94,
        'Fiberglass / GRP': 86,
        'Wood / Composite': 82,
      },
      vesselLength: {
        'Under 7m': 95,
        '7m–10m': 94,
        '10m–15m': 78,
        'Over 15m': 64,
      },
      propulsionSystem: {
        'Outboard Gas': 90,
        'Inboard Diesel': 76,
        'Electric / Hybrid': 94,
      },
      exportPriority: {
        'Fastest Regulatory Entry': 98,
        'Highest Unit Margin': 72,
        'Strongest Dealer Network': 87,
      },
    },
  },
  {
    id: 'united-kingdom',
    isoCode: 'GB',
    isoNumeric: '826',
    name: 'United Kingdom',
    region: 'Western Europe (Non-EU)',
    addressableMarketEurMillions: 2150,
    annualGrowthPercent: 4.3,
    homologationFramework: 'UKCA',
    tariffRatePercent: 0.0,
    tariffNotes:
      '0.0% preferential duty under the EU–UK Trade and Cooperation Agreement when accompanied by a Finnish REX Statement on Origin (2.0% MFN without origin proof); 20.0% UK VAT applies at import.',
    vatOrSalesTaxPercent: 20.0,
    vatLabel: 'UK VAT',
    estimatedEntryWeeks: 7,
    shippingTransitDaysFromFinland: 7,
    exportOverview:
      'Affluent coastal cruising market centered on the Solent, Poole, and Devon, with sustained demand for seaworthy Nordic pilothouse boats and 10m–18m motor yachts.',
    finnishBrandFit:
      'Choppy English Channel conditions highlight Finnish seakeeping; strong GBP pricing supports healthy ex-works margins on cabin cruisers and diesel motorboats.',
    marketDemand: {
      preferredBoatLengths:
        '9m–15m all-weather pilothouse cruisers and twin-diesel sports cruisers lead Solent and South Coast sales, supported by sub-9m aluminum commuter tenders.',
      seasonalBuyingWindow:
        'Southampton International Boat Show (September) anchors next-season build slots, with secondary spring demand between March and June.',
      regionalDistributionNorms:
        'National or Solent-anchored sole distributors typically handle UK customs clearance, commissioning, and berth handover, expecting 18%–23% gross dealer margin.',
      typicalDealerMarginRange: '18% to 23% gross margin (including UK import brokerage and Solent commissioning overhead)',
      keyBoatShows: 'Southampton International Boat Show (Sep) and British Motor Yacht Show (Swanwick, May)',
    },
    regulatoryChecklist: [
      {
        id: 'uk-ukca',
        requirement: 'UKCA or continued EU CE conformity under UK Recreational Craft Regulations',
        authority: 'UK Office for Product Safety and Standards (OPSS)',
        typicalLeadWeeks: 2,
        notes: 'UK indefinitely recognizes CE marking for recreational craft, while UKCA remains the domestic statutory framework.',
      },
      {
        id: 'uk-rex',
        requirement: 'EU–UK TCA Statement on Origin (Finnish REX registration for consignments over EUR 6,000)',
        authority: 'HM Revenue & Customs (HMRC)',
        typicalLeadWeeks: 2,
        notes: 'Essential to claim 0% preferential tariff instead of the 2.0% UK Global Tariff rate.',
      },
      {
        id: 'uk-cds',
        requirement: 'UK Customs Declaration Service (CDS) import entry and EORI verification',
        authority: 'HMRC Border Force',
        typicalLeadWeeks: 2,
        notes: 'Post-Brexit customs clearance typically runs through Immingham, Tilbury, or Southampton.',
      },
      {
        id: 'uk-vat',
        requirement: 'UK VAT paid evidence (C88 / SAD) retained with ship papers for resale value',
        authority: 'HMRC',
        typicalLeadWeeks: 1,
        notes: 'Brokers and surveyors strictly audit UK VAT-paid documentation on all imported vessels.',
      },
    ],
    dealers: [
      {
        id: 'gb-solent-nordic',
        companyName: 'Solent Nordic Yachts Ltd',
        city: 'Southampton',
        partnerType: 'Import Distributor',
        vesselSegment: 'Pilothouse & All-Weather',
        boatSegment: '10m–16m pilothouse cruisers and inboard diesel motorboats',
        contactPerson: 'Oliver Bennett',
        contactRole: 'Managing Director',
        email: 'enquiries@solentnordic-example.co.uk',
        phone: '+44 23 8055 0145',
        website: 'https://solentnordic-example.co.uk',
      },
      {
        id: 'gb-poole-harbour',
        companyName: 'Poole Harbour Marine Sales Ltd',
        city: 'Poole',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Day Cruisers & Outboards',
        boatSegment: '7m–14m GRP dayboats and coastal sports cruisers',
        contactPerson: 'Charlotte Hughes',
        contactRole: 'Brand Partnership Director',
        email: 'trade@pooleharbourmarine-example.co.uk',
        phone: '+44 1202 550 183',
        website: 'https://pooleharbourmarine-example.co.uk',
      },
      {
        id: 'gb-devon-offshore',
        companyName: 'Devon Offshore Craft Ltd',
        city: 'Plymouth',
        partnerType: 'Service & Commissioning Yard',
        vesselSegment: 'Electric & Composite',
        boatSegment: 'Under 10m aluminum all-weather and electric commuter craft',
        contactPerson: 'Gareth Davies',
        contactRole: 'Commissioning Operations Lead',
        email: 'sales@devonoffshore-example.co.uk',
        phone: '+44 1752 550 129',
        website: 'https://devonoffshore-example.co.uk',
      },
      {
        id: 'gb-clyde-performance',
        companyName: 'Clyde Performance Yachts Ltd',
        city: 'Largs',
        partnerType: 'Authorized Dealer',
        vesselSegment: 'Offshore & Motor Yachts',
        boatSegment: '12m–20m composite sailing and bluewater cruisers',
        contactPerson: 'Fiona MacLeod',
        contactRole: 'Senior Yacht Broker',
        email: 'partners@clydeperformance-example.co.uk',
        phone: '+44 1475 550 166',
        website: 'https://clydeperformance-example.co.uk',
      },
    ],
    scoringWeights: {
      hullMaterial: {
        Aluminum: 81,
        'Fiberglass / GRP': 88,
        'Wood / Composite': 90,
      },
      vesselLength: {
        'Under 7m': 66,
        '7m–10m': 83,
        '10m–15m': 93,
        'Over 15m': 91,
      },
      propulsionSystem: {
        'Outboard Gas': 79,
        'Inboard Diesel': 95,
        'Electric / Hybrid': 74,
      },
      exportPriority: {
        'Fastest Regulatory Entry': 72,
        'Highest Unit Margin': 87,
        'Strongest Dealer Network': 86,
      },
    },
  },
];

export interface RankedMarketResult {
  rank: 1 | 2 | 3;
  market: TargetExportMarket;
  matchScore: number;
  breakdown: {
    hullMaterial: number;
    vesselLength: number;
    propulsionSystem: number;
    exportPriority: number;
  };
  matchReasons: string[];
}

const SCORING_FACTORS = {
  hullMaterial: 0.24,
  vesselLength: 0.24,
  propulsionSystem: 0.24,
  exportPriority: 0.28,
} as const;

function buildMatchReasons(
  market: TargetExportMarket,
  answers: ProfilerAnswers,
  breakdown: RankedMarketResult['breakdown']
): string[] {
  const candidates: { score: number; text: string }[] = [
    {
      score: breakdown.exportPriority,
      text:
        answers.exportPriority === 'Fastest Regulatory Entry'
          ? `Estimated ${market.estimatedEntryWeeks}-week entry under ${market.homologationFramework} with ${market.tariffRatePercent.toFixed(1)}% base duty.`
          : answers.exportPriority === 'Highest Unit Margin'
            ? `EUR ${market.addressableMarketEurMillions.toLocaleString('en-US')}M addressable market supporting strong retail pricing for Finnish yards.`
            : `${market.dealers.length} vetted regional dealer partners positioned across key marine hubs.`,
    },
    {
      score: breakdown.propulsionSystem,
      text: `Strong buyer demand for ${answers.propulsionSystem.toLowerCase()} powertrains across local cruising grounds.`,
    },
    {
      score: breakdown.hullMaterial,
      text: `Proven distributor appetite for ${answers.hullMaterial.toLowerCase()} Finnish hull construction.`,
    },
    {
      score: breakdown.vesselLength,
      text: `High dealer absorption in the ${answers.vesselLength} length class.`,
    },
  ];

  return candidates
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((c) => c.text);
}

/**
 * Ranks all five target export markets for Finnish boatbuilders based on the
 * four Page 1 profiler answers and returns the top three recommendations.
 */
export function getTopThreeMarkets(answers: ProfilerAnswers): RankedMarketResult[] {
  const scored = TARGET_EXPORT_MARKETS.map((market) => {
    const breakdown = {
      hullMaterial: market.scoringWeights.hullMaterial[answers.hullMaterial],
      vesselLength: market.scoringWeights.vesselLength[answers.vesselLength],
      propulsionSystem: market.scoringWeights.propulsionSystem[answers.propulsionSystem],
      exportPriority: market.scoringWeights.exportPriority[answers.exportPriority],
    };

    const weightedScore =
      breakdown.hullMaterial * SCORING_FACTORS.hullMaterial +
      breakdown.vesselLength * SCORING_FACTORS.vesselLength +
      breakdown.propulsionSystem * SCORING_FACTORS.propulsionSystem +
      breakdown.exportPriority * SCORING_FACTORS.exportPriority;

    const matchScore = Math.round(weightedScore);

    return {
      market,
      matchScore,
      breakdown,
      matchReasons: buildMatchReasons(market, answers, breakdown),
    };
  });

  scored.sort((a, b) => {
    if (b.matchScore !== a.matchScore) {
      return b.matchScore - a.matchScore;
    }
    return b.market.addressableMarketEurMillions - a.market.addressableMarketEurMillions;
  });

  return scored.slice(0, 3).map((item, index) => ({
    rank: (index + 1) as 1 | 2 | 3,
    market: item.market,
    matchScore: item.matchScore,
    breakdown: item.breakdown,
    matchReasons: item.matchReasons,
  }));
}
