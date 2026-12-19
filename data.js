const BOAT_LENGTHS = [
  { label: "0m (Shore)", metres: 0 },
  { label: "3.5m", metres: 3.5 },
  { label: "4.5m", metres: 4.5 },
  { label: "5.5m", metres: 5.5 },
  { label: "7m+", metres: 7.0 }
];

const PROFILES = [
  {
    id: "bay45",
    label: "🚤 4.5m Bay Boat",
    settings: { boatIdx: 2, risk: 3, sheltered: false, surf: false, cruising: false, lightRainOk: false }
  },
  {
    id: "beach",
    label: "🏖️ Beach / Surf",
    settings: { boatIdx: 0, risk: 3, sheltered: false, surf: true, cruising: false, lightRainOk: true }
  },
  {
    id: "creek",
    label: "🌿 Creek / Sheltered",
    settings: { boatIdx: 1, risk: 3, sheltered: true, surf: false, cruising: false, lightRainOk: true }
  },
  {
    id: "offshore",
    label: "⚓ Offshore 6m+",
    settings: { boatIdx: 4, risk: 3, sheltered: false, surf: false, cruising: false, lightRainOk: false }
  }
];

const TARGET_SPECIES = [
  { id: "all", name: "All Species (General Forecast)", icon: "🎣" },
  {
    id: "whiting",
    name: "Sand Whiting",
    icon: "🐟",
    habitats: ["surf", "bay", "estuary"],
    peakMonths: [9, 10, 11, 12, 1, 2, 3],
    tidePref: "runin",
    windClarity: "clean",
    structure: "Shallow beach gutters, sandbanks, yabby beds & draining flats.",
    baitLure: "Live beach worms, bloodworms, pipis, yabbies; surface poppers in shallow flats.",
    legal: "Min 23cm · Bag limit 30 (combined)"
  },
  {
    id: "dart",
    name: "Dart",
    icon: "⚡",
    habitats: ["surf"],
    peakMonths: [10, 11, 12, 1, 2, 3, 4],
    tidePref: "runin",
    windClarity: "chop",
    structure: "Open surf gutters, broken whitewater & sandbank edges.",
    baitLure: "Pipis, beach worms, peeled prawns; 10–25g metal slugs cast into whitewater.",
    legal: "Min 30cm · Bag limit 30"
  },
  {
    id: "flathead",
    name: "Dusky Flathead",
    icon: "🦎",
    habitats: ["surf", "bay", "estuary"],
    peakMonths: [8, 9, 10, 11, 12, 1, 2, 3, 4],
    tidePref: "runout",
    windClarity: "any",
    structure: "Creek mouths, gutter exits, sandbank drop-offs & weed-edge pockets.",
    baitLure: "3–4\" paddle-tail soft plastics, vibes, whitebait or pilchard strips.",
    legal: "Slot 40–75cm (release >75cm) · Bag limit 5"
  },
  {
    id: "bream",
    name: "Bream",
    icon: "🪙",
    habitats: ["surf", "bay", "estuary", "reef"],
    peakMonths: [5, 6, 7, 8, 9],
    tidePref: "highSlack",
    windClarity: "any",
    structure: "Headland washes, rock walls, jetties, coffee rock & deep surf holes.",
    baitLure: "Mullet strips, prawns, chicken gut; small grub soft plastics & crankbaits.",
    legal: "Min 25cm · Bag limit 30 (combined w/ tarwhine)"
  },
  {
    id: "tailor",
    name: "Tailor",
    icon: "🦈",
    habitats: ["surf", "bay"],
    peakMonths: [6, 7, 8, 9, 10],
    tidePref: "dawnDusk",
    windClarity: "chop",
    structure: "Deep surf gutters, headland washes & seaway entrances at low light.",
    baitLure: "Ganged pilchards, garfish; 30–65g metal slugs retrieved fast.",
    legal: "Min 35cm · Bag limit 20"
  },
  {
    id: "snapper",
    name: "Snapper / Squire",
    icon: "🔴",
    habitats: ["bay", "reef"],
    peakMonths: [5, 6, 7, 8, 9],
    closedSeason: { startMonth: 7, startDay: 15, endMonth: 8, endDay: 15, note: "QLD closed season 15 Jul–15 Aug" },
    tidePref: "highSlack",
    windClarity: "any",
    structure: "Bay reefs, artificial reefs, island drop-offs & rubble patches.",
    baitLure: "Whole squid, pilchards, 4–5\" jerk shads & paddle tails on 1/4–1/2oz jigheads.",
    legal: "Min 35cm · Bag limit 4 (max 1 over 70cm)"
  },
  {
    id: "sweetlip",
    name: "Grass Sweetlip",
    icon: "🐠",
    habitats: ["bay", "reef"],
    peakMonths: [9, 10, 11, 12, 1, 2, 3, 4],
    tidePref: "dawnDusk",
    windClarity: "any",
    structure: "Shallow bay reef edges, coral bommies (Peel, Mud, Harrys) & rubble.",
    baitLure: "Squid strips, prawns, mullet fillets; 3–4\" prawn soft plastics hopped slow.",
    legal: "Min 30cm · Bag limit 10"
  },
  {
    id: "squid",
    name: "Tiger / Arrow Squid",
    icon: "🦑",
    habitats: ["bay", "estuary"],
    peakMonths: [4, 5, 6, 7, 8, 9],
    tidePref: "highSlack",
    windClarity: "clean",
    structure: "Clean eelgrass weed beds, 2–5m drop-offs & lit jetties at dusk.",
    baitLure: "Size 2.5–3.0 Egi squid jigs (natural in clear water, gold/glow in low light).",
    legal: "No min size · Bag limit 50"
  },
  {
    id: "jack",
    name: "Mangrove Jack",
    icon: "🔥",
    habitats: ["estuary"],
    peakMonths: [11, 12, 1, 2, 3, 4],
    tidePref: "runout",
    windClarity: "any",
    structure: "Bridge pylons, rock walls, pontoons & deep mangrove snags.",
    baitLure: "Live poddy mullet, herring, weedless 3–4\" paddle tails & suspending minnows.",
    legal: "Min 35cm · Bag limit 5"
  },
  {
    id: "jew",
    name: "Mulloway (Jewfish)",
    icon: "🥈",
    habitats: ["surf", "estuary", "reef"],
    peakMonths: [4, 5, 6, 7, 8, 9, 10],
    tidePref: "highSlack",
    windClarity: "any",
    structure: "Deep beach gutters at night, river mouth holes, rock walls & artificial reefs.",
    baitLure: "Live mullet/tailor, fresh squid slabs; 5–7\" paddle tails & soft vibes.",
    legal: "Min 75cm · Bag limit 2 (kept whole on boat)"
  }
];

// aspect = compass degrees the beach/shore faces (0=N, 45=NE, 90=E, 135=SE, 180=S, 270=W, null=open/360)
const LOCATIONS = [
  // Brisbane North & Redcliffe Beaches
  { id: "nudgee", group: "Brisbane North & Redcliffe Beaches", type: "bay", aspect: 45, name: "Nudgee Beach", lat: -27.345, lon: 153.100, note: "NE-facing bay flats; best on incoming tide for whiting & flathead." },
  { id: "sandgate", group: "Brisbane North & Redcliffe Beaches", type: "bay", aspect: 60, name: "Sandgate / Shorncliffe Beach", lat: -27.322, lon: 153.076, note: "ENE-facing pier & flats; sheltered in W–SW winds." },
  { id: "margate", group: "Brisbane North & Redcliffe Beaches", type: "bay", aspect: 90, name: "Margate Beach", lat: -27.246, lon: 153.112, note: "East-facing foreshore; bream & flathead along rock ledges." },
  { id: "suttons", group: "Brisbane North & Redcliffe Beaches", type: "bay", aspect: 90, name: "Suttons Beach (Redcliffe)", lat: -27.234, lon: 153.114, note: "East-facing bay beach; jetty & shallow weed edges." },
  { id: "queens", group: "Brisbane North & Redcliffe Beaches", type: "bay", aspect: 75, name: "Queens Beach (Scarborough)", lat: -27.211, lon: 153.116, note: "ENE-facing sandy stretch; whiting & flathead on rising tide." },
  { id: "scarboroughbeach", group: "Brisbane North & Redcliffe Beaches", type: "bay", aspect: 20, name: "Scarborough Beach", lat: -27.200, lon: 153.112, note: "North-facing peninsula foreshore; sheltered in S–SE winds." },

  // Bribie Island Beaches
  { id: "redbeach", group: "Bribie Island Beaches", type: "bay", aspect: 190, name: "Red Beach (Bribie)", lat: -27.090, lon: 153.168, note: "South-facing tip of Bribie; sheltered in N–NE winds." },
  { id: "bongaree", group: "Bribie Island Beaches", type: "estuary", aspect: 250, name: "Bongaree / Sylvan Beach", lat: -27.081, lon: 153.155, note: "West-facing Pumicestone Passage; sheltered in E–SE winds." },
  { id: "banksia", group: "Bribie Island Beaches", type: "estuary", aspect: 270, name: "Banksia Beach (Bribie)", lat: -27.048, lon: 153.144, note: "West-facing passage sandbanks; summer whiting & bream." },
  { id: "woorim", group: "Bribie Island Beaches", type: "surf", aspect: 95, name: "Woorim Beach (Bribie)", lat: -27.068, lon: 153.208, note: "East-facing open surf; dart, whiting & tailor gutters." },
  { id: "bribieocean", group: "Bribie Island Beaches", type: "surf", aspect: 85, name: "Bribie Ocean Beach (4WD)", lat: -26.970, lon: 153.175, note: "East-facing 4WD surf stretch; deep gutters for tailor, dart & jew." },

  // Sunshine Coast: Caloundra to Kawana
  { id: "golden", group: "Sunshine Coast: Caloundra – Kawana", type: "estuary", aspect: 100, name: "Golden Beach", lat: -26.822, lon: 153.123, note: "Protected northern Pumicestone Passage; flathead & whiting." },
  { id: "bulcock", group: "Sunshine Coast: Caloundra – Kawana", type: "estuary", aspect: 150, name: "Bulcock Beach", lat: -26.805, lon: 153.133, note: "SE-facing bar entrance & strong tidal flow; trevally, bream & flathead." },
  { id: "kings", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 155, name: "Kings Beach", lat: -26.803, lon: 153.143, note: "SSE-facing surf beach; sheltered in N–NW winds." },
  { id: "shelly", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 110, name: "Shelly Beach", lat: -26.798, lon: 153.148, note: "ESE-facing rocky reefs & tidal pools; great bream & dart spot." },
  { id: "moffat", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 45, name: "Moffat Beach", lat: -26.790, lon: 153.144, note: "NE-facing headland & Tooway Creek mouth; sheltered from S–SE." },
  { id: "dicky", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 80, name: "Dicky Beach", lat: -26.782, lon: 153.139, note: "East-facing surf beach; consistent whiting & dart gutters." },
  { id: "currimundi", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 90, name: "Currimundi Beach", lat: -26.768, lon: 153.136, note: "East-facing lake mouth entrance; prime flathead, whiting & dart." },
  { id: "wurtulla", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 90, name: "Wurtulla Beach", lat: -26.750, lon: 153.136, note: "East-facing open beach; reliable summer whiting gutters." },
  { id: "bokarina", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 90, name: "Bokarina Beach", lat: -26.737, lon: 153.136, note: "East-facing clean surf stretch; dart, whiting & winter tailor." },
  { id: "warana", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 90, name: "Warana Beach", lat: -26.723, lon: 153.136, note: "East-facing sandbank gutter system; great for gutter-spotting." },
  { id: "kawana", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 85, name: "Buddina / Kawana Beach", lat: -26.705, lon: 153.138, note: "East-facing prime Coast surf; whiting, dart, bream & jew." },
  { id: "cartwright", group: "Sunshine Coast: Caloundra – Kawana", type: "surf", aspect: 45, name: "Point Cartwright", lat: -26.680, lon: 153.139, note: "NE-facing headland & rockwall; tailor, bream & jew." },

  // Sunshine Coast: Mooloolaba to Coolum
  { id: "mooloolabaspit", group: "Sunshine Coast: Mooloolaba – Coolum", type: "estuary", aspect: 15, name: "Mooloolaba Spit", lat: -26.684, lon: 153.133, note: "North-facing rockwall-protected water; clean in SE winds." },
  { id: "mooloolaba", group: "Sunshine Coast: Mooloolaba – Coolum", type: "surf", aspect: 15, name: "Mooloolaba Beach", lat: -26.681, lon: 153.122, note: "North-facing; sheltered from SE swell & winds." },
  { id: "alexandra", group: "Sunshine Coast: Mooloolaba – Coolum", type: "surf", aspect: 45, name: "Alexandra Headland", lat: -26.670, lon: 153.109, note: "NE-facing headland & beach; bream & tailor early." },
  { id: "maroochydore", group: "Sunshine Coast: Mooloolaba – Coolum", type: "surf", aspect: 70, name: "Maroochydore / Cotton Tree", lat: -26.655, lon: 153.100, note: "ENE-facing river mouth sandbanks; top whiting & flathead." },
  { id: "mudjimba", group: "Sunshine Coast: Mooloolaba – Coolum", type: "surf", aspect: 90, name: "Mudjimba Beach", lat: -26.618, lon: 153.101, note: "East-facing north of Maroochy mouth; gutters facing Old Woman Island." },
  { id: "marcoola", group: "Sunshine Coast: Mooloolaba – Coolum", type: "surf", aspect: 90, name: "Marcoola Beach", lat: -26.592, lon: 153.099, note: "East-facing open surf; whiting, dart & evening jewfish." },
  { id: "yaroomba", group: "Sunshine Coast: Mooloolaba – Coolum", type: "surf", aspect: 90, name: "Yaroomba Beach", lat: -26.557, lon: 153.097, note: "East-facing under Mt Coolum; deep gutters & coffee rock." },
  { id: "coolum", group: "Sunshine Coast: Mooloolaba – Coolum", type: "surf", aspect: 85, name: "Coolum Beach", lat: -26.528, lon: 153.092, note: "East-facing Point Perry headland & open surf gutters." },

  // Sunshine Coast: Peregian to Noosa
  { id: "peregian", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 95, name: "Peregian Beach", lat: -26.481, lon: 153.096, note: "East-facing open surf gutters; top dart, whiting & tailor." },
  { id: "marcus", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 95, name: "Marcus Beach", lat: -26.453, lon: 153.102, note: "East-facing unpatrolled stretch; fewer crowds, clean gutters." },
  { id: "castaways", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 95, name: "Castaways Beach", lat: -26.439, lon: 153.105, note: "East-facing deep surf troughs; strong tailor & jew after dark." },
  { id: "sunrise", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 95, name: "Sunrise Beach", lat: -26.421, lon: 153.109, note: "Exposed east-facing surf; dart & whiting on rising tide." },
  { id: "sunshine", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 95, name: "Sunshine Beach", lat: -26.404, lon: 153.111, note: "East-facing headland corner at north end; bream & tailor wash." },
  { id: "alexandriabay", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 100, name: "Alexandria Bay (Noosa NP)", lat: -26.392, lon: 153.124, note: "East-facing walk-in national park surf beach; deep gutters." },
  { id: "granitebay", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 15, name: "Granite Bay (Noosa NP)", lat: -26.377, lon: 153.112, note: "North-facing boulder bay; sheltered from S–SE swells." },
  { id: "teatree", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 345, name: "Tea Tree Bay (Noosa NP)", lat: -26.378, lon: 153.105, note: "NNW-facing sheltered cove; clean water in SE–S winds." },
  { id: "littlecove", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 340, name: "Little Cove Beach (Noosa)", lat: -26.384, lon: 153.094, note: "NNW-facing protected corner beside Main Beach; fish dawn/dusk." },
  { id: "noosamain", group: "Sunshine Coast: Peregian – Noosa", type: "surf", aspect: 350, name: "Noosa Main Beach", lat: -26.386, lon: 153.089, note: "North-facing & sheltered in SE winds; best early near rock groin." },

  // Moreton Bay Boat Spots, Reefs & Islands
  { id: "wellington", group: "Moreton Bay & Redlands (Boat)", type: "bay", aspect: 30, name: "Wellington Point", lat: -27.468, lon: 153.242, note: "NNE-facing; protected in S–SW, exposed to N–NE chop." },
  { id: "cleveland", group: "Moreton Bay & Redlands (Boat)", type: "bay", aspect: 60, name: "Cleveland Point / Raby Bay", lat: -27.510, lon: 153.290, note: "ENE-facing; easy launch for Peel & Harry Atkinsons." },
  { id: "peel", group: "Moreton Bay & Redlands (Boat)", type: "reef", aspect: null, name: "Peel Island", lat: -27.498, lon: 153.356, note: "360° island lee shelter; snapper & sweetlip." },
  { id: "harryatkinson", group: "Moreton Bay & Redlands (Boat)", type: "reef", aspect: null, name: "Harry Atkinsons Reef", lat: -27.416, lon: 153.310, note: "Exposed mid-bay reef; short chop builds fast over 12kt." },
  { id: "mud", group: "Moreton Bay & Redlands (Boat)", type: "reef", aspect: null, name: "Mud Island", lat: -27.335, lon: 153.250, note: "Classic snapper grounds; lee side fishable up to 15kt." },
  { id: "tangalooma", group: "Moreton Bay & Redlands (Boat)", type: "bay", aspect: 270, name: "Tangalooma Wrecks", lat: -27.163, lon: 153.368, note: "West-facing island lee; sheltered in E–SE winds." },
  { id: "curtin", group: "Moreton Bay & Redlands (Boat)", type: "reef", aspect: null, name: "Curtin Artificial Reef", lat: -27.110, lon: 153.355, note: "Deep bay reef; strong current on spring tides." },
  { id: "pine", group: "Moreton Bay & Redlands (Boat)", type: "estuary", aspect: null, name: "Pine River", lat: -27.284, lon: 153.076, note: "Sheltered estuary; toggle 'Sheltered' if staying inside." }
];

const QLD_LIMITS = [
  { species: "Whiting (sand / summer)", min: "23cm", limit: "30", note: "combined" },
  { species: "Snapper", min: "35cm", limit: "4", note: "max 1 over 70cm; closed 15 Jul–15 Aug" },
  { species: "Sweetlip (grass emperor)", min: "30cm", limit: "10", note: "" },
  { species: "Dusky flathead", min: "40–75cm", limit: "5", note: "release if over 75cm" },
  { species: "Bream", min: "25cm", limit: "30", note: "combined w/ tarwhine" },
  { species: "Tailor", min: "35cm", limit: "20", note: "" },
  { species: "Dart", min: "30cm", limit: "30", note: "" },
  { species: "Squid", min: "—", limit: "50", note: "" },
  { species: "Mangrove jack", min: "35cm", limit: "5", note: "" },
  { species: "Mulloway (jewfish)", min: "75cm", limit: "2", note: "kept whole on boat" }
];
