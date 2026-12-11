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

const LOCATIONS = [
  // Redlands & Southern Bay
  { id: "wellington", group: "Redlands & Southern Bay", name: "Wellington Point", lat: -27.468, lon: 153.242, note: "Protected in W–SW; exposed to N–NE chop." },
  { id: "cleveland", group: "Redlands & Southern Bay", name: "Cleveland Point / Raby Bay", lat: -27.510, lon: 153.290, note: "Easy launch for Peel & Harry Atkinsons." },
  { id: "peel", group: "Redlands & Southern Bay", name: "Peel Island", lat: -27.498, lon: 153.356, note: "Great lee shelter on opposite side of wind." },
  { id: "victoria", group: "Redlands & Southern Bay", name: "Victoria Point / Coochiemudlo", lat: -27.580, lon: 153.320, note: "Sheltered southern bay waters." },
  { id: "dunwich", group: "Redlands & Southern Bay", name: "Dunwich / Amity Point", lat: -27.450, lon: 153.430, note: "Strong tidal run near Amity & Rainbow Channel." },

  // Moreton Island
  { id: "tangalooma", group: "Moreton Island", name: "Tangalooma Wrecks", lat: -27.163, lon: 153.368, note: "Open bay crossing; watch afternoon NE sea breeze." },
  { id: "bulwer", group: "Moreton Island", name: "Bulwer / Cowan", lat: -27.082, lon: 153.363, note: "Deep drop-offs; sheltered in E–SE winds." },
  { id: "kooringal", group: "Moreton Island", name: "Kooringal (South Moreton)", lat: -27.345, lon: 153.402, note: "Watch sandbanks on low tide." },

  // Reefs & Beacons
  { id: "harryatkinson", group: "Reefs & Beacons", name: "Harry Atkinsons Reef", lat: -27.416, lon: 153.310, note: "Exposed mid-bay reef; short chop builds fast over 12kt." },
  { id: "curtin", group: "Reefs & Beacons", name: "Curtin Artificial Reef", lat: -27.110, lon: 153.355, note: "Deep bay reef; strong current on spring tides." },
  { id: "mud", group: "Reefs & Beacons", name: "Mud Island", lat: -27.335, lon: 153.250, note: "Classic snapper grounds; lee side fishable up to 15kt." },
  { id: "sthelena", group: "Reefs & Beacons", name: "St Helena Island", lat: -27.386, lon: 153.235, note: "Good shallow reef edges around high slack." },
  { id: "fourbeacons", group: "Reefs & Beacons", name: "The Four Beacons", lat: -27.140, lon: 153.290, note: "Open northern bay; watch wind-against-tide." },

  // Northern Bay & Bribie
  { id: "pine", group: "Northern Bay & Bribie", name: "Pine River", lat: -27.284, lon: 153.076, note: "Sheltered estuary; toggle 'Sheltered' if staying inside." },
  { id: "scarborough", group: "Northern Bay & Bribie", name: "Scarborough Reef", lat: -27.195, lon: 153.120, note: "Close to ramp; best early before sea breeze." },
  { id: "bongaree", group: "Northern Bay & Bribie", name: "Bribie / Pumicestone Passage", lat: -27.080, lon: 153.155, note: "Sheltered channel; great whiting & flathead flats." },
  { id: "woorim", group: "Northern Bay & Bribie", name: "Woorim Beach (Bribie)", lat: -27.068, lon: 153.208, note: "Open surf beach; switch to Beach / Surf profile." },

  // Sunshine Coast
  { id: "caloundra", group: "Sunshine Coast", name: "Caloundra Bar / Currimundi", lat: -26.808, lon: 153.145, note: "Beach gutters & bar; watch swell period & SE winds." },
  { id: "kawana", group: "Sunshine Coast", name: "Kawana / Buddina Beach", lat: -26.715, lon: 153.138, note: "Prime summer sand whiting & dart surf gutters." },
  { id: "mooloolaba", group: "Sunshine Coast", name: "Mooloolaba River & Rockwall", lat: -26.683, lon: 153.132, note: "Safe all-tide entrance; good estuary & close reefs." },
  { id: "maroochy", group: "Sunshine Coast", name: "Maroochy River & Mudjimba", lat: -26.645, lon: 153.100, note: "Great flats & beach whiting on incoming tide." },
  { id: "noosa", group: "Sunshine Coast", name: "Noosa River & North Shore", lat: -26.382, lon: 153.072, note: "Sheltered river mouth or open beach fishing." }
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