export interface FlightRouteAirline {
  name: string;
  type: 'Direct' | '1-Stop';
  baggage: string;
  duration: string;
  note: string;
}

export interface FlightRouteFaq {
  question: string;
  answer: string;
}

export interface FlightRouteData {
  slug: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  originCity: string;
  originCode: string;
  originAirport: string;
  destCity: string;
  destCode: string;
  destAirport: string;
  category: 'gulf' | 'umrah' | 'uk' | 'domestic';
  flightDuration: string;
  distanceKm: number;
  cheapestMonths: string;
  peakMonths: string;
  airlines: FlightRouteAirline[];
  baggageSummary: string;
  visaAndEntryNote: string;
  airportTips: string;
  zamzamNote?: string;
  faqs: FlightRouteFaq[];
  relatedRouteSlugs: string[];
  relatedGuidePath: string;
  relatedGuideLabel: string;
}

export const FLIGHT_ROUTES: FlightRouteData[] = [
  {
    slug: 'islamabad-to-dubai',
    seoTitle: 'Islamabad to Dubai Flights (ISB–DXB) | Decent Aviation',
    metaDescription:
      'Compare direct Islamabad to Dubai (ISB to DXB) flights on PIA, Emirates, Airblue & flydubai with baggage rules, cheapest months & live WhatsApp fare quotes.',
    quickAnswer:
      'Direct flights from Islamabad (ISB) to Dubai (DXB) take roughly 3 hours 20 minutes on Emirates, PIA, Airblue, and flydubai. Book 4–6 weeks early for lower Economy fares, especially in February, May, and September. Always confirm whether checked baggage (20–30 kg) is bundled before ticketing.',
    originCity: 'Islamabad',
    originCode: 'ISB',
    originAirport: 'Islamabad International Airport',
    destCity: 'Dubai',
    destCode: 'DXB',
    destAirport: 'Dubai International Airport',
    category: 'gulf',
    flightDuration: '~3h 20m direct',
    distanceKm: 1930,
    cheapestMonths: 'February, May & September',
    peakMonths: 'Eid holidays, June–August & late December',
    airlines: [
      { name: 'Emirates', type: 'Direct', baggage: '25–35 kg Economy · 7 kg cabin', duration: '3h 25m', note: 'Multiple daily wide-body flights into DXB Terminal 3' },
      { name: 'PIA', type: 'Direct', baggage: '30 kg checked · 7 kg cabin', duration: '3h 20m', note: 'Direct service into DXB Terminal 1 with meal included' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '3h 25m', note: 'Check fare tier; lowest Basic tier may exclude checked bag' },
      { name: 'flydubai', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Flex', duration: '3h 20m', note: 'Operates to DXB Terminal 2 with codeshare connections' },
    ],
    baggageSummary: 'Full-service Economy fares typically include 25–35 kg checked baggage; low-cost Lite/Basic fares only include 7 kg cabin luggage unless upgraded.',
    visaAndEntryNote: 'Pakistani passport holders require a pre-approved UAE visa (tourist, transit, or residence) plus confirmed return ticket and hotel/host address for immigration checks.',
    airportTips: 'Arrive at Islamabad International Airport (ISB) at least 3 hours before departure. Emirates operates from DXB Terminal 3 while flydubai uses Terminal 2.',
    faqs: [
      {
        question: 'How long is a direct flight from Islamabad to Dubai?',
        answer: 'A non-stop flight from Islamabad (ISB) to Dubai (DXB) takes approximately 3 hours 20 to 3 hours 30 minutes.',
      },
      {
        question: 'Which airlines fly non-stop from Islamabad to Dubai?',
        answer: 'Emirates, PIA, Airblue, and flydubai operate regular direct flights between Islamabad and Dubai.',
      },
      {
        question: 'What is the cheapest month to fly from Islamabad to Dubai?',
        answer: 'February, May, and September usually offer the lowest fares outside Eid holidays, school vacations, and New Year travel peaks.',
      },
    ],
    relatedRouteSlugs: ['lahore-to-dubai', 'karachi-to-dubai', 'peshawar-to-dubai', 'islamabad-to-abu-dhabi'],
    relatedGuidePath: '/blog/low-cost-airlines-from-pakistan-compared',
    relatedGuideLabel: 'Low-Cost Airlines from Pakistan Compared',
  },
  {
    slug: 'lahore-to-dubai',
    seoTitle: 'Lahore to Dubai Flights (LHE–DXB) | Decent Aviation',
    metaDescription:
      'Find cheap Lahore to Dubai (LHE to DXB) flights on Emirates, PIA, Airblue & flydubai. Check flight times, baggage limits, cheapest months & live quotes.',
    quickAnswer:
      'Direct flights from Lahore (LHE) to Dubai (DXB) take around 3 hours 35 minutes on Emirates, PIA, Airblue, and flydubai. Lower Economy fares are most common in February, May, and September–October. Compare total price with 20–30 kg checked baggage before choosing between budget and full-service carriers.',
    originCity: 'Lahore',
    originCode: 'LHE',
    originAirport: 'Allama Iqbal International Airport',
    destCity: 'Dubai',
    destCode: 'DXB',
    destAirport: 'Dubai International Airport',
    category: 'gulf',
    flightDuration: '~3h 35m direct',
    distanceKm: 1990,
    cheapestMonths: 'February, May & September–October',
    peakMonths: 'Eid, July–August & December',
    airlines: [
      { name: 'Emirates', type: 'Direct', baggage: '25–35 kg Economy · 7 kg cabin', duration: '3h 40m', note: 'Daily wide-body flights to DXB Terminal 3 with full meal' },
      { name: 'PIA', type: 'Direct', baggage: '30 kg checked · 7 kg cabin', duration: '3h 35m', note: 'Direct route with complimentary checked baggage' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '3h 40m', note: 'Competitive mid-week Economy fares from Lahore' },
      { name: 'flydubai', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Flex', duration: '3h 35m', note: 'Ideal for onward Terminal 2/3 connections' },
    ],
    baggageSummary: 'Compare baggage carefully: Value/Flex tickets bundle 20–30 kg checked bags, whereas lowest promotional fares may be hand-carry only.',
    visaAndEntryNote: 'Carry a printed copy of your UAE visa, confirmed return ticket, hotel booking or host details, and sufficient travel funds for immigration clearance.',
    airportTips: 'Allama Iqbal International Airport (LHE) can be busy during late-night Gulf waves; complete online check-in 24 hours prior and arrive 3 hours early.',
    faqs: [
      {
        question: 'How long is the flight from Lahore to Dubai?',
        answer: 'Non-stop flights from Lahore (LHE) to Dubai (DXB) take around 3 hours 35 to 3 hours 45 minutes.',
      },
      {
        question: 'Is Airblue or Emirates better for Lahore to Dubai?',
        answer: 'Emirates includes meals, entertainment, and wide-body comfort, while Airblue and flydubai often offer lower base fares if you travel light or mid-week.',
      },
      {
        question: 'When should I book Lahore to Dubai tickets for the best rate?',
        answer: 'Aim to book 4–6 weeks ahead and prefer Tuesday or Wednesday departures for lower class fares.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-dubai', 'karachi-to-dubai', 'sialkot-to-dubai', 'lahore-to-riyadh'],
    relatedGuidePath: '/blog/cheapest-month-to-fly-from-pakistan',
    relatedGuideLabel: 'Cheapest Months to Fly from Pakistan',
  },
  {
    slug: 'karachi-to-dubai',
    seoTitle: 'Karachi to Dubai Flights (KHI–DXB) | Decent Aviation',
    metaDescription:
      'Compare cheap Karachi to Dubai (KHI to DXB) flights on Emirates, flydubai, PIA & Airblue. See direct flight duration, baggage allowance & request live quotes.',
    quickAnswer:
      'Karachi (KHI) to Dubai (DXB) is Pakistan’s shortest major international corridor at roughly 2 hours 15 minutes direct on Emirates, flydubai, PIA, and Airblue. Off-peak months like February, May, and September yield the lowest fares; always check terminal details (DXB Terminal 1, 2, or 3) before ground pickup.',
    originCity: 'Karachi',
    originCode: 'KHI',
    originAirport: 'Jinnah International Airport',
    destCity: 'Dubai',
    destCode: 'DXB',
    destAirport: 'Dubai International Airport',
    category: 'gulf',
    flightDuration: '~2h 15m direct',
    distanceKm: 1185,
    cheapestMonths: 'February, May & September',
    peakMonths: 'Eid holidays, summer school breaks & December',
    airlines: [
      { name: 'Emirates', type: 'Direct', baggage: '25–35 kg Economy · 7 kg cabin', duration: '2h 15m', note: 'Frequent daily flights into DXB Terminal 3' },
      { name: 'flydubai', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Flex', duration: '2h 20m', note: 'Multiple daily rotations; strong for business travellers' },
      { name: 'PIA', type: 'Direct', baggage: '30 kg checked · 7 kg cabin', duration: '2h 15m', note: 'Generous standard checked baggage allowance' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '2h 20m', note: 'Frequent affordable Economy options' },
    ],
    baggageSummary: 'Because the route is short, travellers flying hand-carry only can save on Lite/Basic fares; families should bundle 25–30 kg checked luggage upfront.',
    visaAndEntryNote: 'Ensure your passport has at least 6 months validity and keep your valid UAE visa, return ticket, and hotel reservation ready at Karachi immigration.',
    airportTips: 'Confirm which Dubai terminal your airline arrives at—Emirates uses Terminal 3, PIA/Airblue typically use Terminal 1, and flydubai uses Terminal 2.',
    faqs: [
      {
        question: 'How long is the direct flight from Karachi to Dubai?',
        answer: 'Non-stop flights from Karachi (KHI) to Dubai (DXB) take roughly 2 hours 10 to 2 hours 20 minutes.',
      },
      {
        question: 'Which airline has the most daily flights from Karachi to Dubai?',
        answer: 'Emirates and flydubai operate the highest combined daily frequency between Karachi and Dubai.',
      },
      {
        question: 'Can I book a same-day return ticket from Karachi to Dubai?',
        answer: 'Yes, the short 2h 15m flight duration and multiple daily departures make quick business trips practical.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-dubai', 'lahore-to-dubai', 'karachi-to-jeddah', 'karachi-to-riyadh'],
    relatedGuidePath: '/blog/fare-families-explained-basic-saver-flex',
    relatedGuideLabel: 'Airline Fare Families Explained',
  },
  {
    slug: 'peshawar-to-dubai',
    seoTitle: 'Peshawar to Dubai Flights (PEW–DXB) | Decent Aviation',
    metaDescription:
      'Book Peshawar to Dubai (PEW to DXB) flights on Emirates, PIA, Airblue & flydubai. Review baggage allowances, direct durations & request live fare quotes.',
    quickAnswer:
      'Direct flights from Peshawar (PEW) to Dubai (DXB) take about 3 hours 15 minutes on Emirates, PIA, Airblue, and flydubai. Families and overseas workers should compare 30 kg vs. 20 kg checked bag bundles carefully—pre-buying extra luggage during ticketing costs far less than airport excess baggage fees.',
    originCity: 'Peshawar',
    originCode: 'PEW',
    originAirport: 'Bacha Khan International Airport',
    destCity: 'Dubai',
    destCode: 'DXB',
    destAirport: 'Dubai International Airport',
    category: 'gulf',
    flightDuration: '~3h 15m direct',
    distanceKm: 1850,
    cheapestMonths: 'February, May & September',
    peakMonths: 'Eid-ul-Fitr, Eid-ul-Adha & December',
    airlines: [
      { name: 'Emirates', type: 'Direct', baggage: '25–35 kg Economy · 7 kg cabin', duration: '3h 20m', note: 'Direct service connecting to 140+ global destinations' },
      { name: 'PIA', type: 'Direct', baggage: '30 kg checked · 7 kg cabin', duration: '3h 15m', note: 'Popular for family visits with full checked bag included' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '3h 20m', note: 'Check fare tier for exact checked baggage weight' },
      { name: 'flydubai', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Flex', duration: '3h 20m', note: 'Direct rotations into DXB Terminal 2' },
    ],
    baggageSummary: 'Pre-purchase additional kilograms at booking time if carrying extra gifts or worker luggage; airport counter excess fees are significantly higher.',
    visaAndEntryNote: 'Residence visa holders should double-check Emirates ID validity; visit visa travellers need a confirmed return ticket, hotel booking, and adequate funds.',
    airportTips: 'Arrive 3 hours early at Bacha Khan International Airport (PEW) as peak Gulf departure waves can lengthen security and immigration queues.',
    faqs: [
      {
        question: 'How long is the flight from Peshawar to Dubai?',
        answer: 'Direct flights from Peshawar (PEW) to Dubai (DXB) take around 3 hours 15 to 3 hours 25 minutes.',
      },
      {
        question: 'Do Peshawar to Dubai flights include 30 kg baggage?',
        answer: 'Emirates, PIA, and Value/Flex tiers on Airblue or flydubai commonly offer 25–35 kg, while Lite/Basic fares may exclude checked luggage.',
      },
      {
        question: 'Are Sharjah flights an alternative to Dubai from Peshawar?',
        answer: 'Yes. Air Arabia flights into Sharjah (SHJ) can sometimes be cheaper and are roughly 25–40 minutes by road from northern Dubai.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-dubai', 'peshawar-to-jeddah', 'lahore-to-dubai', 'sialkot-to-dubai'],
    relatedGuidePath: '/blog/airline-baggage-allowance-rules-guide',
    relatedGuideLabel: 'Airline Baggage Allowance Rules',
  },
  {
    slug: 'multan-to-dubai',
    seoTitle: 'Multan to Dubai Flights (MUX–DXB) | Decent Aviation',
    metaDescription:
      'Check Multan to Dubai (MUX to DXB) direct flights on flydubai, PIA, Airblue & Emirates. Compare baggage, flight times, cheapest months & get live quotes.',
    quickAnswer:
      'Direct flights from Multan (MUX) to Dubai (DXB) average 3 hours 5 minutes on flydubai, PIA, Airblue, and AirSial/Emirates schedules depending on season. Booking 4–6 weeks ahead in February, May, or September delivers lower fares; also compare Sharjah (SHJ) options when travelling on a tight budget.',
    originCity: 'Multan',
    originCode: 'MUX',
    originAirport: 'Multan International Airport',
    destCity: 'Dubai',
    destCode: 'DXB',
    destAirport: 'Dubai International Airport',
    category: 'gulf',
    flightDuration: '~3h 05m direct',
    distanceKm: 1685,
    cheapestMonths: 'February, May & September',
    peakMonths: 'Eid holidays, June–August & December',
    airlines: [
      { name: 'flydubai', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Flex', duration: '3h 10m', note: 'Reliable direct connections into DXB Terminal 2' },
      { name: 'PIA', type: 'Direct', baggage: '30 kg checked · 7 kg cabin', duration: '3h 05m', note: 'Direct route with standard checked bag included' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '3h 10m', note: 'Value bundles suitable for South Punjab families' },
      { name: 'Emirates / Partner', type: '1-Stop', baggage: '25–35 kg Economy · 7 kg cabin', duration: '5h 30m+', note: 'Available via seasonal direct or hub connections' },
    ],
    baggageSummary: 'Most South Punjab Gulf travellers benefit from 30 kg Value/Saver tiers rather than Basic hand-carry-only fares.',
    visaAndEntryNote: 'Visit visa holders should carry valid UAE visa printouts, return ticket, hotel confirmation, and minimum required travel currency or bank cards.',
    airportTips: 'Multan International Airport (MUX) is compact and efficient, though arriving 3 hours prior is still recommended for international check-in and FIA clearance.',
    faqs: [
      {
        question: 'How long is a direct flight from Multan to Dubai?',
        answer: 'A non-stop flight from Multan (MUX) to Dubai (DXB) takes roughly 3 hours to 3 hours 15 minutes.',
      },
      {
        question: 'Which budget carriers fly from Multan to UAE?',
        answer: 'flydubai serves Dubai (DXB) directly, while Air Arabia offers direct services to nearby Sharjah (SHJ).',
      },
      {
        question: 'Can I change my Multan to Dubai ticket date later?',
        answer: 'Yes on Value/Flex and standard Economy tiers, subject to airline reissue fee plus any fare difference before departure.',
      },
    ],
    relatedRouteSlugs: ['lahore-to-dubai', 'karachi-to-dubai', 'sialkot-to-dubai', 'islamabad-to-dubai'],
    relatedGuidePath: '/blog/ticket-reissue-date-change-guide',
    relatedGuideLabel: 'Ticket Reissue & Date Change Guide',
  },
  {
    slug: 'sialkot-to-dubai',
    seoTitle: 'Sialkot to Dubai Flights (SKT–DXB) | Decent Aviation',
    metaDescription:
      'Compare direct Sialkot to Dubai (SKT to DXB) flights on Emirates, flydubai, PIA & Airblue. Review baggage, schedules & request live WhatsApp fare quotes.',
    quickAnswer:
      'Direct flights from Sialkot (SKT) to Dubai (DXB) take around 3 hours 35 minutes on Emirates, flydubai, PIA, and Airblue. Sialkot serves both business exporters and overseas families, so comparing baggage weight (30–40 kg) and flexible change rules helps avoid unexpected reissue fees.',
    originCity: 'Sialkot',
    originCode: 'SKT',
    originAirport: 'Sialkot International Airport',
    destCity: 'Dubai',
    destCode: 'DXB',
    destAirport: 'Dubai International Airport',
    category: 'gulf',
    flightDuration: '~3h 35m direct',
    distanceKm: 2045,
    cheapestMonths: 'February, May & September–October',
    peakMonths: 'Eid holidays, July–August & late December',
    airlines: [
      { name: 'Emirates', type: 'Direct', baggage: '25–35 kg Economy · 40 kg Business', duration: '3h 40m', note: 'Direct wide-body service ideal for exporters & onward EU/US routes' },
      { name: 'flydubai', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Flex', duration: '3h 35m', note: 'Frequent direct schedules into DXB Terminal 2' },
      { name: 'PIA', type: 'Direct', baggage: '30 kg checked · 7 kg cabin', duration: '3h 35m', note: 'Full-service Economy with standard checked baggage' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '3h 40m', note: 'Check fare family for baggage & date-change terms' },
    ],
    baggageSummary: 'Exporters carrying sample cargo or families should verify checked bag weight and maximum single-piece limits (32 kg max per bag at DXB).',
    visaAndEntryNote: 'Ensure your UAE tourist, business, or residence visa is valid before arrival at Sialkot airport, alongside a confirmed return ticket for visit visas.',
    airportTips: 'Sialkot International Airport (SKT) also handles strong trade traffic; allow extra buffer during winter fog months (December–January) when visibility delays can occur.',
    faqs: [
      {
        question: 'How long is the flight from Sialkot to Dubai?',
        answer: 'Direct flights from Sialkot (SKT) to Dubai (DXB) take approximately 3 hours 35 to 3 hours 45 minutes.',
      },
      {
        question: 'Does winter fog affect Sialkot to Dubai flights?',
        answer: 'Yes, dense fog in December and January can occasionally delay late-night or early-morning departures from SKT, so check flight status before leaving home.',
      },
      {
        question: 'Which airline is best for onward Europe or US flights from Sialkot?',
        answer: 'Emirates via Dubai offers seamless single-ticket connections from Sialkot to Europe, UK, and North America.',
      },
    ],
    relatedRouteSlugs: ['lahore-to-dubai', 'islamabad-to-dubai', 'multan-to-dubai', 'peshawar-to-dubai'],
    relatedGuidePath: '/blog/how-to-check-pnr-verify-e-ticket-online-check-in',
    relatedGuideLabel: 'How to Check PNR & Verify E-Ticket',
  },
  {
    slug: 'islamabad-to-jeddah',
    seoTitle: 'Islamabad to Jeddah Flights (ISB–JED) | Decent Aviation',
    metaDescription:
      'Compare Islamabad to Jeddah (ISB to JED) Umrah & work flights on Saudia, PIA, AirSial & flynas. Check Zamzam water rules, baggage & live WhatsApp quotes.',
    quickAnswer:
      'Direct flights from Islamabad (ISB) to Jeddah (JED) take around 4 hours 50 minutes on Saudia, PIA, AirSial, and flynas. Full-service carriers like Saudia and PIA generally include 5L Zamzam water on Umrah returns, while low-cost carriers may charge separately. Book early outside Ramadan and school holidays.',
    originCity: 'Islamabad',
    originCode: 'ISB',
    originAirport: 'Islamabad International Airport',
    destCity: 'Jeddah',
    destCode: 'JED',
    destAirport: 'King Abdulaziz International Airport',
    category: 'umrah',
    flightDuration: '~4h 50m direct',
    distanceKm: 3320,
    cheapestMonths: 'January (late), May & September–October',
    peakMonths: 'Ramadan, Rabi-ul-Awwal, winter holidays & Hajj season',
    airlines: [
      { name: 'Saudia', type: 'Direct', baggage: '23 kg × 1 or 2 pieces · 5L Zamzam', duration: '4h 55m', note: 'Direct into modern JED Terminal 1; ideal for Haramain rail' },
      { name: 'PIA', type: 'Direct', baggage: '30–40 kg checked · 5L Zamzam', duration: '4h 50m', note: 'Strong family & Umrah group baggage allowance' },
      { name: 'AirSial', type: 'Direct', baggage: '20–30 kg checked · 7 kg cabin', duration: '4h 55m', note: 'Competitive Economy fares; confirm Zamzam allowance before ticketing' },
      { name: 'flynas', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Plus', duration: '4h 55m', note: 'Budget carrier; Zamzam & meals often sold as add-ons' },
    ],
    baggageSummary: 'Umrah and worker travellers should verify piece vs. weight limits (23 kg × 2 vs. 30 kg) and check whether 5L Zamzam is included free on return.',
    visaAndEntryNote: 'Umrah pilgrims must carry a valid Umrah/tourist visa, hotel voucher, return ticket, and comply with current Nusuk app booking rules. Work visa holders need Protector stamping.',
    airportTips: 'Arrive at JED Terminal 1 for fast access to the Haramain High-Speed Railway station connecting directly to Makkah (~55 mins) and Madinah (~2 hours).',
    zamzamNote: 'Saudia and PIA typically permit one officially sealed 5-liter Zamzam bottle per Umrah passenger free of charge on return flights; confirm exact carrier rules at booking.',
    faqs: [
      {
        question: 'Should I land in Jeddah or Madinah for Umrah from Islamabad?',
        answer: 'Land in Jeddah (JED) if performing Umrah first in Makkah; land in Madinah (MED) if you prefer a calmer arrival near Masjid an-Nabawi first.',
      },
      {
        question: 'Is 5L Zamzam free on Islamabad to Jeddah return flights?',
        answer: 'Full-service airlines such as Saudia and PIA generally include one sealed 5L Zamzam bottle on eligible Umrah tickets, whereas low-cost carriers may charge an extra fee.',
      },
      {
        question: 'How long is the direct flight from Islamabad to Jeddah?',
        answer: 'Non-stop flights take roughly 4 hours 50 minutes to 5 hours.',
      },
    ],
    relatedRouteSlugs: ['karachi-to-jeddah', 'lahore-to-jeddah', 'peshawar-to-jeddah', 'islamabad-to-riyadh'],
    relatedGuidePath: '/blog/umrah-flights-jeddah-or-madinah',
    relatedGuideLabel: 'Umrah Flights: Jeddah vs. Madinah Guide',
  },
  {
    slug: 'karachi-to-jeddah',
    seoTitle: 'Karachi to Jeddah Flights (KHI–JED) | Decent Aviation',
    metaDescription:
      'Find cheap Karachi to Jeddah (KHI to JED) Umrah & direct flights on Saudia, PIA, Airblue & flynas. Verify Zamzam allowance, baggage & get live quotes.',
    quickAnswer:
      'Direct flights from Karachi (KHI) to Jeddah (JED) take around 4 hours 10 minutes on Saudia, PIA, Airblue, and flynas. It is Pakistan’s busiest Umrah air corridor—booking 4–8 weeks ahead in May or September yields significant savings, and full-service fares often beat budget tickets once bags and Zamzam are added.',
    originCity: 'Karachi',
    originCode: 'KHI',
    originAirport: 'Jinnah International Airport',
    destCity: 'Jeddah',
    destCode: 'JED',
    destAirport: 'King Abdulaziz International Airport',
    category: 'umrah',
    flightDuration: '~4h 10m direct',
    distanceKm: 2860,
    cheapestMonths: 'Late January, May & September–October',
    peakMonths: 'Ramadan, winter school break & Hajj season',
    airlines: [
      { name: 'Saudia', type: 'Direct', baggage: '23 kg × 1 or 2 pieces · 5L Zamzam', duration: '4h 15m', note: 'Multiple daily departures into JED Terminal 1' },
      { name: 'PIA', type: 'Direct', baggage: '30–40 kg checked · 5L Zamzam', duration: '4h 10m', note: 'Dedicated Umrah capacity and family baggage limits' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '4h 15m', note: 'Check fare tier for Zamzam & checked bag inclusion' },
      { name: 'flynas', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Plus', duration: '4h 15m', note: 'Lower base fare; add bags & meals in advance' },
    ],
    baggageSummary: 'Compare total return cost including 30 kg checked bags and 5L Zamzam—low-cost add-ons at the airport can make a budget ticket cost more than Saudia or PIA.',
    visaAndEntryNote: 'Carry printed Umrah/tourist visa, return ticket, hotel confirmation, and Nusuk permit details. Single-entry work visa travellers must complete Protector formalities.',
    airportTips: 'For pilgrims wearing Ihram from Karachi, prepare Ihram clothing before boarding as the Miqat is announced mid-flight roughly 30–45 minutes before landing in Jeddah.',
    zamzamNote: 'Only officially sealed 5-liter Zamzam bottles purchased at authorized airport kiosks are accepted for check-in; never pack unsealed water inside luggage.',
    faqs: [
      {
        question: 'How long is the flight from Karachi to Jeddah?',
        answer: 'Non-stop flights from Karachi (KHI) to Jeddah (JED) take around 4 hours 5 to 4 hours 20 minutes.',
      },
      {
        question: 'Which airlines include free Zamzam from Karachi to Jeddah?',
        answer: 'Saudia and PIA typically include one 5-liter sealed Zamzam bottle free for eligible Umrah passengers; always verify your exact ticket rule.',
      },
      {
        question: 'Can I book an open-jaw Jeddah arrival and Madinah return?',
        answer: 'Yes. Ask our Umrah desk for a multi-city ISB/KHI → JED / MED → KHI ticket to avoid backtracking to Jeddah by road.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-jeddah', 'lahore-to-jeddah', 'karachi-to-riyadh', 'karachi-to-dubai'],
    relatedGuidePath: '/blog/umrah-preparation-checklist-makkah-madinah',
    relatedGuideLabel: 'First-Time Umrah Planning Checklist',
  },
  {
    slug: 'lahore-to-jeddah',
    seoTitle: 'Lahore to Jeddah Flights (LHE–JED) | Decent Aviation',
    metaDescription:
      'Compare Lahore to Jeddah (LHE to JED) direct flights on Saudia, PIA, AirSial & Airblue. Review baggage, Zamzam water rules & request live WhatsApp quotes.',
    quickAnswer:
      'Direct flights from Lahore (LHE) to Jeddah (JED) take approximately 5 hours on Saudia, PIA, AirSial, and Airblue. Off-peak departures in February, May, and September offer the best rates. Umrah travellers should compare open-jaw tickets (land Jeddah, depart Madinah) to save an extra 5-hour road transfer.',
    originCity: 'Lahore',
    originCode: 'LHE',
    originAirport: 'Allama Iqbal International Airport',
    destCity: 'Jeddah',
    destCode: 'JED',
    destAirport: 'King Abdulaziz International Airport',
    category: 'umrah',
    flightDuration: '~5h 00m direct',
    distanceKm: 3440,
    cheapestMonths: 'February, May & September–October',
    peakMonths: 'Ramadan, Eid-ul-Adha & December winter break',
    airlines: [
      { name: 'Saudia', type: 'Direct', baggage: '23 kg × 1 or 2 pieces · 5L Zamzam', duration: '5h 05m', note: 'Direct flights to JED Terminal 1 with Haramain train link' },
      { name: 'PIA', type: 'Direct', baggage: '30–40 kg checked · 5L Zamzam', duration: '5h 00m', note: 'Popular for family and elderly Umrah groups' },
      { name: 'AirSial', type: 'Direct', baggage: '20–30 kg checked · 7 kg cabin', duration: '5h 05m', note: 'Modern A320 fleet serving Jeddah & Madinah routes' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '5h 05m', note: 'Competitive seasonal Economy fares from Lahore' },
    ],
    baggageSummary: 'Check whether your ticket uses Weight Concept (e.g., 30 kg total) or Piece Concept (e.g., 23 kg × 2), especially on Saudia.',
    visaAndEntryNote: 'Umrah pilgrims need a valid visa, confirmed return ticket, and accommodation bookings. Elderly travellers can pre-request wheelchair assistance at booking.',
    airportTips: 'From JED Terminal 1, the Haramain High-Speed Railway reaches Makkah in under an hour, avoiding peak highway traffic for families and seniors.',
    zamzamNote: 'Verify free 5L Zamzam allowance on your fare family prior to payment; low-cost promotional fares may require a separate handling charge.',
    faqs: [
      {
        question: 'How long is a non-stop flight from Lahore to Jeddah?',
        answer: 'Direct flights from Lahore (LHE) to Jeddah (JED) take around 4 hours 55 to 5 hours 10 minutes.',
      },
      {
        question: 'Can Decent Aviation arrange wheelchair service for elderly Umrah pilgrims?',
        answer: 'Yes. Request WCHR/wheelchair assistance when submitting your quote so it is logged on the airline PNR well before departure.',
      },
      {
        question: 'Are Umrah promotional tickets refundable?',
        answer: 'Many discounted Umrah group fares are non-refundable or carry strict change penalties. Always review fare rules before confirming.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-jeddah', 'karachi-to-jeddah', 'lahore-to-riyadh', 'lahore-to-dubai'],
    relatedGuidePath: '/blog/umrah-flights-jeddah-or-madinah',
    relatedGuideLabel: 'Umrah Flights: Jeddah vs. Madinah Guide',
  },
  {
    slug: 'peshawar-to-jeddah',
    seoTitle: 'Peshawar to Jeddah Flights (PEW–JED) | Decent Aviation',
    metaDescription:
      'Book Peshawar to Jeddah (PEW to JED) direct & 1-stop Umrah or work flights on Saudia, PIA & flynas. Check baggage, Zamzam rules & live fare quotes.',
    quickAnswer:
      'Direct flights from Peshawar (PEW) to Jeddah (JED) take roughly 4 hours 45 minutes on Saudia, PIA, and flynas, with additional 1-stop Gulf connections via Dubai, Doha, or Sharjah. Verify whether your ticket includes 30 kg checked luggage and 5L Zamzam water before issuing.',
    originCity: 'Peshawar',
    originCode: 'PEW',
    originAirport: 'Bacha Khan International Airport',
    destCity: 'Jeddah',
    destCode: 'JED',
    destAirport: 'King Abdulaziz International Airport',
    category: 'umrah',
    flightDuration: '~4h 45m direct',
    distanceKm: 3240,
    cheapestMonths: 'Late January, May & September',
    peakMonths: 'Ramadan, December holidays & Hajj season',
    airlines: [
      { name: 'Saudia', type: 'Direct', baggage: '23 kg × 1 or 2 pieces · 5L Zamzam', duration: '4h 50m', note: 'Direct wide-body comfort into JED Terminal 1' },
      { name: 'PIA', type: 'Direct', baggage: '30–40 kg checked · 5L Zamzam', duration: '4h 45m', note: 'Consistent direct option for KP families & workers' },
      { name: 'flynas', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Plus', duration: '4h 50m', note: 'Budget direct fares; add checked bag & Zamzam early' },
      { name: 'Gulf Carriers', type: '1-Stop', baggage: '25–35 kg Economy · 7 kg cabin', duration: '7h–10h', note: 'Emirates/Air Arabia options if direct seats are sold out' },
    ],
    baggageSummary: 'Check single-bag weight caps (max 32 kg per suitcase at Saudi airports) even if your total allowance is 40 kg or 46 kg.',
    visaAndEntryNote: 'Work visa passengers departing Pakistan must carry valid Protector clearance stamped on their passport and an issued e-ticket with confirmed return/entry details.',
    airportTips: 'For direct Umrah flights from Peshawar, pack Ihram in your hand-carry and ask the cabin crew for the exact Miqat announcement time.',
    zamzamNote: 'Saudia and PIA typically honor 5L sealed Zamzam free for eligible Umrah passengers; budget carriers often apply an airport fee.',
    faqs: [
      {
        question: 'How long is the direct flight from Peshawar to Jeddah?',
        answer: 'Direct flights from Peshawar (PEW) to Jeddah (JED) take around 4 hours 40 to 4 hours 55 minutes.',
      },
      {
        question: 'Is Islamabad airport a good backup for Peshawar to Jeddah flights?',
        answer: 'Yes. Islamabad (ISB) is roughly 2–2.5 hours by motorway and often has more daily direct frequencies and promotional fares.',
      },
      {
        question: 'What documents do work visa travellers need from Peshawar?',
        answer: 'Carry a valid passport, Saudi work visa, confirmed ticket, medical clearance (where required), and Bureau of Emigration Protector stamp.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-jeddah', 'peshawar-to-dubai', 'lahore-to-jeddah', 'karachi-to-jeddah'],
    relatedGuidePath: '/blog/airline-ticket-refund-rules-pakistan',
    relatedGuideLabel: 'Airline Ticket Refund Rules Pakistan',
  },
  {
    slug: 'islamabad-to-riyadh',
    seoTitle: 'Islamabad to Riyadh Flights (ISB–RUH) | Decent Aviation',
    metaDescription:
      'Compare Islamabad to Riyadh (ISB to RUH) direct flights on Saudia, PIA, AirSial & flynas. Check baggage, cheapest months & request live WhatsApp quotes.',
    quickAnswer:
      'Direct flights from Islamabad (ISB) to Riyadh (RUH) take around 4 hours on Saudia, PIA, AirSial, and flynas. It is a major business, family visit, and workforce corridor—book 4–6 weeks ahead in February, May, or September for lower fares, and check exact terminal arrivals at RUH.',
    originCity: 'Islamabad',
    originCode: 'ISB',
    originAirport: 'Islamabad International Airport',
    destCity: 'Riyadh',
    destCode: 'RUH',
    destAirport: 'King Khalid International Airport',
    category: 'gulf',
    flightDuration: '~4h 00m direct',
    distanceKm: 2630,
    cheapestMonths: 'February, May & September',
    peakMonths: 'Eid holidays, summer school break & December',
    airlines: [
      { name: 'Saudia', type: 'Direct', baggage: '23 kg × 1 or 2 pieces · 7 kg cabin', duration: '4h 05m', note: 'Direct full-service flights into Riyadh RUH' },
      { name: 'PIA', type: 'Direct', baggage: '30–40 kg checked · 7 kg cabin', duration: '4h 00m', note: 'Direct routing with generous standard baggage' },
      { name: 'AirSial', type: 'Direct', baggage: '20–30 kg checked · 7 kg cabin', duration: '4h 05m', note: 'Reliable mid-tier option for families & professionals' },
      { name: 'flynas', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Plus', duration: '4h 05m', note: 'Frequent budget flights; add luggage online early' },
    ],
    baggageSummary: 'Value/Flex and full-service fares include 23–40 kg checked baggage; Lite tickets cover cabin bag only.',
    visaAndEntryNote: 'Family visit and tourist visa holders must carry valid medical insurance linked to their visa, confirmed return ticket, and host Iqama/address details.',
    airportTips: 'King Khalid International Airport (RUH) spans multiple terminals—confirm whether your airline uses Terminal 2, 3, or 4 for meet-and-greet pickups.',
    faqs: [
      {
        question: 'How long is a direct flight from Islamabad to Riyadh?',
        answer: 'Non-stop flights from Islamabad (ISB) to Riyadh (RUH) take roughly 3 hours 55 to 4 hours 10 minutes.',
      },
      {
        question: 'Which airlines fly direct from Islamabad to Riyadh?',
        answer: 'Saudia, PIA, AirSial, and flynas operate regular direct services between Islamabad and Riyadh.',
      },
      {
        question: 'What is the cheapest way to fly Islamabad to Riyadh?',
        answer: 'Book 4–6 weeks early on Tuesday or Wednesday departures and compare total price including checked baggage across AirSial, flynas, PIA, and Saudia.',
      },
    ],
    relatedRouteSlugs: ['lahore-to-riyadh', 'karachi-to-riyadh', 'islamabad-to-jeddah', 'islamabad-to-dubai'],
    relatedGuidePath: '/blog/cheapest-month-to-fly-from-pakistan',
    relatedGuideLabel: 'Cheapest Months to Fly from Pakistan',
  },
  {
    slug: 'lahore-to-riyadh',
    seoTitle: 'Lahore to Riyadh Flights (LHE–RUH) | Decent Aviation',
    metaDescription:
      'Find Lahore to Riyadh (LHE to RUH) direct flights on Saudia, PIA, AirSial & flynas. Compare baggage, flight duration, cheapest months & get live quotes.',
    quickAnswer:
      'Direct flights from Lahore (LHE) to Riyadh (RUH) take around 4 hours 10 minutes on Saudia, PIA, AirSial, and flynas, with extra 1-stop Gulf options via Doha, Dubai, or Abu Dhabi. Off-peak travel in February, May, and September offers the best Economy rates.',
    originCity: 'Lahore',
    originCode: 'LHE',
    originAirport: 'Allama Iqbal International Airport',
    destCity: 'Riyadh',
    destCode: 'RUH',
    destAirport: 'King Khalid International Airport',
    category: 'gulf',
    flightDuration: '~4h 10m direct',
    distanceKm: 2770,
    cheapestMonths: 'February, May & September–October',
    peakMonths: 'Eid-ul-Fitr, Eid-ul-Adha & late December',
    airlines: [
      { name: 'Saudia', type: 'Direct', baggage: '23 kg × 1 or 2 pieces · 7 kg cabin', duration: '4h 15m', note: 'Direct flagship flights with strong punctuality' },
      { name: 'PIA', type: 'Direct', baggage: '30–40 kg checked · 7 kg cabin', duration: '4h 10m', note: 'Direct Economy option with full baggage' },
      { name: 'AirSial', type: 'Direct', baggage: '20–30 kg checked · 7 kg cabin', duration: '4h 15m', note: 'Well-priced direct connections for Punjab travellers' },
      { name: 'flynas', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Plus', duration: '4h 15m', note: 'Low base fare when booking hand-carry or Value bundle' },
    ],
    baggageSummary: 'Always verify whether your fare includes 23 kg × 2 (common on Saudia higher tiers) or a single 20–30 kg weight limit.',
    visaAndEntryNote: 'Carry a printed copy of your Saudi eVisa or family visit visa, valid insurance, confirmed return ticket, and ensure passport validity exceeds 6 months.',
    airportTips: 'Arrive 3 hours early at Lahore (LHE) and complete online check-in 24–48 hours prior to secure preferred aisle or family seating.',
    faqs: [
      {
        question: 'How long is the direct flight from Lahore to Riyadh?',
        answer: 'Non-stop flights from Lahore (LHE) to Riyadh (RUH) take around 4 hours 5 to 4 hours 20 minutes.',
      },
      {
        question: 'Can I book a family visit visa return ticket from Lahore to Riyadh?',
        answer: 'Yes. We recommend choosing a refundable/changeable fare or verifiable itinerary if your travel window may shift.',
      },
      {
        question: 'Which airline offers the best baggage allowance from Lahore to Riyadh?',
        answer: 'Saudia (piece concept on eligible fares) and PIA typically offer the most generous checked baggage allowance.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-riyadh', 'karachi-to-riyadh', 'lahore-to-jeddah', 'lahore-to-dubai'],
    relatedGuidePath: '/blog/fare-families-explained-basic-saver-flex',
    relatedGuideLabel: 'Airline Fare Families Explained',
  },
  {
    slug: 'karachi-to-riyadh',
    seoTitle: 'Karachi to Riyadh Flights (KHI–RUH) | Decent Aviation',
    metaDescription:
      'Compare Karachi to Riyadh (KHI to RUH) direct flights on Saudia, PIA & flynas. View baggage allowances, flight times & request live WhatsApp fare quotes.',
    quickAnswer:
      'Direct flights from Karachi (KHI) to Riyadh (RUH) take roughly 3 hours 25 minutes on Saudia, PIA, and flynas. Booking 4–6 weeks prior in February, May, or September delivers lower fares; 1-stop flights via Dubai, Doha, or Bahrain also expand daily timing choices.',
    originCity: 'Karachi',
    originCode: 'KHI',
    originAirport: 'Jinnah International Airport',
    destCity: 'Riyadh',
    destCode: 'RUH',
    destAirport: 'King Khalid International Airport',
    category: 'gulf',
    flightDuration: '~3h 25m direct',
    distanceKm: 2050,
    cheapestMonths: 'February, May & September',
    peakMonths: 'Eid holidays, June–August & December',
    airlines: [
      { name: 'Saudia', type: 'Direct', baggage: '23 kg × 1 or 2 pieces · 7 kg cabin', duration: '3h 30m', note: 'Direct flagship flights for corporate & family travel' },
      { name: 'PIA', type: 'Direct', baggage: '30–40 kg checked · 7 kg cabin', duration: '3h 25m', note: 'Direct flights with meal & full checked baggage' },
      { name: 'flynas', type: 'Direct', baggage: '7 kg Lite · 20–30 kg Value/Plus', duration: '3h 30m', note: 'Budget direct option with add-on bag bundles' },
      { name: 'Gulf Air / Qatar', type: '1-Stop', baggage: '25–35 kg Economy · 7 kg cabin', duration: '6h–9h', note: 'Useful alternatives when direct flights are full' },
    ],
    baggageSummary: 'Keep power banks, laptops, and prescription medicines inside your 7 kg cabin bag; never pack lithium batteries in checked luggage.',
    visaAndEntryNote: 'Business, tourist, and family visit visa travellers must carry valid Saudi visa printouts, linked medical insurance, and confirmed return flights.',
    airportTips: 'Confirm your Riyadh arrival terminal on your boarding pass and pre-arrange ride-hailing or hotel transfer if landing after midnight.',
    faqs: [
      {
        question: 'How long is the flight from Karachi to Riyadh?',
        answer: 'Direct flights from Karachi (KHI) to Riyadh (RUH) take approximately 3 hours 20 to 3 hours 35 minutes.',
      },
      {
        question: 'Are there daily direct flights between Karachi and Riyadh?',
        answer: 'Yes. Combined weekly schedules across Saudia, PIA, and flynas provide frequent direct departures throughout the week.',
      },
      {
        question: 'How do I verify my Karachi to Riyadh e-ticket?',
        answer: 'Enter your 6-character PNR and last name on the airline’s official Manage Booking page to confirm your 13-digit e-ticket number.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-riyadh', 'lahore-to-riyadh', 'karachi-to-jeddah', 'karachi-to-dubai'],
    relatedGuidePath: '/blog/how-to-check-pnr-verify-e-ticket-online-check-in',
    relatedGuideLabel: 'How to Check PNR & Verify E-Ticket',
  },
  {
    slug: 'islamabad-to-abu-dhabi',
    seoTitle: 'Islamabad to Abu Dhabi Flights (ISB–AUH) | Decent Aviation',
    metaDescription:
      'Compare direct Islamabad to Abu Dhabi (ISB to AUH) flights on Etihad, PIA, Airblue & Air Arabia Abu Dhabi. Check baggage & request live WhatsApp quotes.',
    quickAnswer:
      'Direct flights from Islamabad (ISB) to Abu Dhabi (AUH) take around 3 hours 25 minutes on Etihad Airways, PIA, Airblue, and Air Arabia Abu Dhabi. Compare total cost with checked bags—Etihad offers world-class Terminal A transit for Europe/US routes, while Air Arabia serves budget travellers.',
    originCity: 'Islamabad',
    originCode: 'ISB',
    originAirport: 'Islamabad International Airport',
    destCity: 'Abu Dhabi',
    destCode: 'AUH',
    destAirport: 'Zayed International Airport',
    category: 'gulf',
    flightDuration: '~3h 25m direct',
    distanceKm: 2010,
    cheapestMonths: 'February, May & September',
    peakMonths: 'Eid holidays, July–August & late December',
    airlines: [
      { name: 'Etihad Airways', type: 'Direct', baggage: '25–35 kg Economy · 40 kg Business', duration: '3h 30m', note: 'Operates into new AUH Terminal A; US preclearance available on US routes' },
      { name: 'Air Arabia Abu Dhabi', type: 'Direct', baggage: '10 kg cabin Lite · 20–30 kg Value', duration: '3h 25m', note: 'Strong low-cost direct fares for Abu Dhabi & nearby emirates' },
      { name: 'PIA', type: 'Direct', baggage: '30 kg checked · 7 kg cabin', duration: '3h 25m', note: 'Direct route with complimentary checked bag' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '3h 30m', note: 'Check fare tier for exact baggage inclusion' },
    ],
    baggageSummary: 'Etihad Value/Comfort tiers include 25–35 kg checked luggage; Basic and Air Arabia Lite tiers keep fares low by excluding checked bags.',
    visaAndEntryNote: 'Pakistani nationals require a valid UAE visa before boarding, plus confirmed return ticket and accommodation details on visit visas.',
    airportTips: 'Zayed International Airport (AUH) Terminal A features fast e-gates and US Customs Preclearance if you are connecting onward to New York, Chicago, or Boston with Etihad.',
    faqs: [
      {
        question: 'How long is the direct flight from Islamabad to Abu Dhabi?',
        answer: 'Non-stop flights from Islamabad (ISB) to Abu Dhabi (AUH) take approximately 3 hours 20 to 3 hours 35 minutes.',
      },
      {
        question: 'Does Abu Dhabi offer US Immigration Preclearance for Pakistani travellers?',
        answer: 'Yes. Eligible passengers flying Etihad Airways onward to the United States clear US Customs & Immigration at Abu Dhabi Terminal A before boarding.',
      },
      {
        question: 'Is flying to Abu Dhabi cheaper than Dubai from Islamabad?',
        answer: 'Occasionally yes, especially on Air Arabia Abu Dhabi promotions—compare both airports plus ground transfer cost (~60–90 min to Dubai).',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-dubai', 'lahore-to-dubai', 'islamabad-to-london', 'karachi-to-dubai'],
    relatedGuidePath: '/blog/low-cost-airlines-from-pakistan-compared',
    relatedGuideLabel: 'Low-Cost Airlines from Pakistan Compared',
  },
  {
    slug: 'islamabad-to-london',
    seoTitle: 'Islamabad to London Flights (ISB–LHR) | Decent Aviation',
    metaDescription:
      'Compare Islamabad to London (ISB to LHR) flights on British Airways, Emirates, Qatar Airways, Etihad & Turkish Airlines. Check baggage, eVisa tips & quotes.',
    quickAnswer:
      'Islamabad (ISB) to London Heathrow (LHR) takes ~8 hours 30 minutes on direct services or 11–14 hours via Gulf/Istanbul hubs (Qatar Airways, Emirates, Etihad, Saudia, Turkish Airlines). Book 6–10 weeks ahead in February, May, or October for lower fares, and verify UK eVisa passport linking before check-in.',
    originCity: 'Islamabad',
    originCode: 'ISB',
    originAirport: 'Islamabad International Airport',
    destCity: 'London',
    destCode: 'LHR',
    destAirport: 'London Heathrow Airport',
    category: 'uk',
    flightDuration: '~8h 30m direct / 11–14h 1-stop',
    distanceKm: 6045,
    cheapestMonths: 'February, May & October–mid-November',
    peakMonths: 'July–September (student intake) & December',
    airlines: [
      { name: 'Qatar Airways', type: '1-Stop', baggage: '25–35 kg or 2×23 kg · 7 kg cabin', duration: '11h 30m+', note: 'Fast Doha Hamad (DOH) transit into LHR Terminal 4' },
      { name: 'Emirates', type: '1-Stop', baggage: '25–35 kg Economy · 40 kg Business', duration: '12h 00m+', note: 'Multiple daily LHR, Gatwick (LGW) & Stansted (STN) banks' },
      { name: 'Turkish Airlines', type: '1-Stop', baggage: '30 kg or 2×23 kg · 8 kg cabin', duration: '12h 30m+', note: 'Flexible Istanbul stopover & strong student/family bags' },
      { name: 'Etihad / Saudia', type: '1-Stop', baggage: '25–35 kg / 2×23 kg · 7 kg cabin', duration: '12h 00m+', note: 'Competitive seasonal Economy and Business promo fares' },
    ],
    baggageSummary: 'Student and migrating family fares often qualify for 2×23 kg (46 kg total) or extra kilograms—ask our Airfare Desk to check student tariffs.',
    visaAndEntryNote: 'All UK BRP/visa holders must ensure their current passport is linked to their digital UKVI eVisa account prior to departure, as airlines verify status electronically.',
    airportTips: 'Check whether your London arrival is Heathrow (LHR), Gatwick (LGW), or Stansted (STN) before booking onward UK trains or airport taxis.',
    faqs: [
      {
        question: 'Which airlines offer the best Islamabad to London fares?',
        answer: 'Qatar Airways, Emirates, Etihad, Saudia, and Turkish Airlines frequently offer competitive 1-stop fares, with direct availability varying by airline schedule.',
      },
      {
        question: 'How early should I book Pakistan to UK flights?',
        answer: 'Book 6–10 weeks ahead for off-peak months and 3–4 months ahead for peak July–September student travel or December holidays.',
      },
      {
        question: 'Do I still need a physical BRP to board a flight to London?',
        answer: 'No. The UK has transitioned to digital UK eVisas; ensure your valid passport is linked inside your UKVI account before check-in.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-abu-dhabi', 'islamabad-to-dubai', 'lahore-to-dubai', 'karachi-to-islamabad'],
    relatedGuidePath: '/blog/pakistan-to-uk-flights-pia-british-airways-gulf-carriers',
    relatedGuideLabel: 'Pakistan to UK Flights Comparison Guide',
  },
  {
    slug: 'karachi-to-islamabad',
    seoTitle: 'Karachi to Islamabad Flights (KHI–ISB) | Decent Aviation',
    metaDescription:
      'Compare cheap Karachi to Islamabad (KHI to ISB) domestic flights on PIA, Airblue, AirSial & Fly Jinnah. Check baggage, timings & request live quotes.',
    quickAnswer:
      'Direct domestic flights from Karachi (KHI) to Islamabad (ISB) take roughly 2 hours on PIA, Airblue, AirSial, and Fly Jinnah. Book 2–3 weeks in advance for lower Economy rates; Fly Jinnah keeps base fares low with hand-carry-only Lite tiers, while full-service Value fares include 20–30 kg checked bags.',
    originCity: 'Karachi',
    originCode: 'KHI',
    originAirport: 'Jinnah International Airport',
    destCity: 'Islamabad',
    destCode: 'ISB',
    destAirport: 'Islamabad International Airport',
    category: 'domestic',
    flightDuration: '~2h 00m direct',
    distanceKm: 1130,
    cheapestMonths: 'January–February, May & September',
    peakMonths: 'Eid holidays, long weekends & summer northern tourism',
    airlines: [
      { name: 'Fly Jinnah', type: 'Direct', baggage: '10 kg cabin Lite · 20–30 kg Value', duration: '2h 00m', note: 'Lowest base fare for hand-carry business travellers' },
      { name: 'Airblue', type: 'Direct', baggage: '20–30 kg (Value/Flex) · 7 kg cabin', duration: '2h 00m', note: 'Multiple daily morning, afternoon & evening banks' },
      { name: 'AirSial', type: 'Direct', baggage: '20–30 kg checked · 7 kg cabin', duration: '2h 00m', note: 'Modern A320 cabins with reliable on-time schedule' },
      { name: 'PIA', type: 'Direct', baggage: '20–30 kg checked · 7 kg cabin', duration: '2h 00m', note: 'Classic domestic carrier with flexible booking classes' },
    ],
    baggageSummary: 'Domestic Economy fares typically include 20 kg checked luggage plus 7 kg cabin bag (except Lite/Basic tiers on budget airlines).',
    visaAndEntryNote: 'Adult Pakistani citizens must carry an original valid CNIC (or valid Pakistani passport) matching the exact passenger name on the e-ticket.',
    airportTips: 'Arrive at least 90–120 minutes before domestic departures. Check weather advisories in winter (fog) and monsoon months for occasional schedule shifts.',
    faqs: [
      {
        question: 'How long is the flight from Karachi to Islamabad?',
        answer: 'Direct domestic flights from Karachi (KHI) to Islamabad (ISB) take approximately 1 hour 55 minutes to 2 hours 10 minutes.',
      },
      {
        question: 'Which airline is cheapest from Karachi to Islamabad?',
        answer: 'Fly Jinnah often offers the lowest hand-carry base fare, while Airblue, AirSial, and PIA compete closely when 20 kg checked baggage is included.',
      },
      {
        question: 'What ID is required for domestic flights in Pakistan?',
        answer: 'Adults must present an original valid CNIC or passport at check-in; children need a B-Form (CRC) or passport.',
      },
    ],
    relatedRouteSlugs: ['islamabad-to-dubai', 'islamabad-to-london', 'karachi-to-dubai', 'karachi-to-jeddah'],
    relatedGuidePath: '/blog/low-cost-airlines-from-pakistan-compared',
    relatedGuideLabel: 'Low-Cost Airlines from Pakistan Compared',
  },
];

export const FLIGHT_ROUTE_BY_SLUG = new Map(FLIGHT_ROUTES.map((r) => [r.slug, r]));
