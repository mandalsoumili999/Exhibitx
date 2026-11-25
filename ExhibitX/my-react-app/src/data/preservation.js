// Heritage preservation content (educational, NOT live data).
// This app is not connected to any heritage authority and shows no live conservation statistics.
// Threat lists are commonly cited, general challenges for each type of site. Milestones come from timeline.js.

export const GENERAL_THREATS = [
  { id: 'pollution', title: 'Air pollution', text: 'Particles and acidic gases can dirty and slowly eat into stone and marble, causing discolouration and surface loss.' },
  { id: 'weathering', title: 'Weathering and salt', text: 'Rain, wind, temperature swings and salts carried by groundwater or sea air break down stone over time.' },
  { id: 'overcrowding', title: 'Overcrowding', text: 'Heavy footfall wears floors and steps, adds humidity indoors and increases the risk of accidental damage.' },
  { id: 'vibration', title: 'Traffic and vibration', text: 'Nearby roads and construction send vibrations through old structures that were never designed for them.' },
  { id: 'climate', title: 'Climate and water', text: 'Floods, rising groundwater and extreme heat or cold are growing pressures for monuments in many regions.' },
  { id: 'vandalism', title: 'Vandalism and neglect', text: 'Graffiti, littering and lack of maintenance cause damage that is often avoidable.' },
]

// Commonly cited challenges per monument. Keep these general and verifiable.
export const SITE_THREATS = {
  'taj-mahal': ['Air pollution and the yellowing of marble', 'Large numbers of visitors', 'Pressure from industry and traffic around the city'],
  'qutub-minar': ['Weathering of sandstone and pollution in a dense city', 'Visitor wear in the Qutb complex'],
  'red-fort': ['Traffic and pollution in Old Delhi', 'Heavy visitor numbers', 'Wear on exposed sandstone walls'],
  'konark-sun-temple': ['Salt-laden sea air and a coastal climate', 'Stability of the porch structure (the interior was sand-filled)'],
  'great-pyramid': ['Weathering of limestone', 'Visitor pressure, including humidity inside the pyramid', 'Urban growth near the plateau'],
  'great-sphinx': ['Weathering of soft limestone layers', 'Salts and groundwater near the base', 'Wind erosion'],
  'luxor-temple': ['Salts and groundwater at the base of the walls', 'A busy urban setting beside the Nile'],
  'abu-simbel': ['Humidity and heat at the relocated site', 'Visitor pressure in a remote location'],
  colosseum: ['Air pollution and traffic vibration', 'Heavy tourist numbers', 'Earthquake risk in the region'],
  pantheon: ['Rain falling through the oculus (drained by the floor)', 'Pollution and heavy visitor numbers'],
  'roman-forum': ['Exposure of excavated ruins to rain and vegetation', 'Large visitor numbers across an open site'],
  'arch-of-constantine': ['Traffic pollution next to a busy road', 'Weathering of marble reliefs'],
}

export const AWARENESS = [
  'Stay on marked paths and never touch carved or painted surfaces; oils from hands cause damage.',
  'Do not climb on, lean on or write on monuments.',
  'Carry your rubbish out, and follow the rules about flash photography and drones.',
  'Choose official guides and tickets, and report damage to the site authority.',
  'Use virtual visits like this one to reduce pressure on fragile sites, and still support real conservation.',
]

export const SOURCES = [
  { label: 'UNESCO World Heritage Centre', url: 'https://whc.unesco.org' },
  { label: 'Archaeological Survey of India', url: 'https://asi.nic.in' },
  { label: 'ICOMOS: International Council on Monuments and Sites', url: 'https://www.icomos.org' },
]
