// Monument Disassembly Mode configuration.
//
// IMPORTANT, HONEST NOTE ABOUT THE ASSETS
// Every monument GLB in this project is a single photogrammetry mesh (one mesh, one material). None of them contains
// separately modelled architectural components. So this mode does NOT use authored parts. Instead it cuts the single
// mesh into regions (by the position of each triangle) and moves the regions apart. The region boundaries were checked
// against the geometry, but they are approximations of real architectural parts, and the page says so.
//
// Models that have no `parts` list below are marked "Requires Additional 3D Assets". To support them properly, export
// the monument from a modelling tool with each component as its own named node (dome, drum, columns, etc.).
//
// Each part: { id, label, text, offset: [x, y, z] (explode distance in model units), test: (x, y, z) => boolean }
// Parts are tested in order and the first match wins. The last part with no `test` catches everything else.

const sx = v => (v < 0 ? -1 : 1)

export const DISASSEMBLY = {
  'taj-mahal': {
    note: 'The platform, tomb body, dome, four chhatris and four minarets are separated by location in the scan.',
    parts: [
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([cx, cz], i) => ({
        id: 'minaret-' + i, label: 'Minaret ' + (i + 1), offset: [cx * 0.55, 0.15, cz * 0.55],
        text: 'One of four minarets at the corners of the platform, each roughly 40 m tall. They frame the tomb and lean very slightly outward.',
        test: (x, y, z) => Math.abs(x) > 0.78 && Math.abs(z) > 0.78 && y > -0.72 && sx(x) === cx && sx(z) === cz,
      })),
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([cx, cz], i) => ({
        id: 'chhatri-' + i, label: 'Chhatri ' + (i + 1), offset: [cx * 0.45, 0.45, cz * 0.45],
        text: 'A small domed pavilion beside the main dome. Four chhatris echo the dome’s shape and rhythm.',
        test: (x, y, z) => Math.abs(x) > 0.27 && Math.abs(x) < 0.62 && Math.abs(z) > 0.27 && Math.abs(z) < 0.62 && y > -0.1 && sx(x) === cx && sx(z) === cz,
      })),
      { id: 'dome', label: 'Main dome', offset: [0, 0.75, 0],
        text: 'The central onion dome with its finial, built as a double shell (an inner and outer dome).',
        test: (x, y, z) => Math.hypot(x - 0.04, z) < 0.42 && y > -0.06 },
      { id: 'platform', label: 'Platform (plinth)', offset: [0, -0.5, 0],
        text: 'The raised platform that carries the tomb and its minarets.',
        test: (x, y) => y < -0.72 },
      { id: 'body', label: 'Tomb body', offset: [0, 0, 0],
        text: 'The main square structure with its great arches (iwans), the part visitors walk up to.' },
    ],
  },
  'qutub-minar': {
    note: 'The five storeys are separated at the balconies, and the Iron Pillar is moved aside.',
    parts: [
      { id: 'iron-pillar', label: 'Iron Pillar', offset: [-0.45, 0, 0],
        text: 'The Iron Pillar of Delhi, in the Qutb complex, dates to roughly the 4th-5th century CE and is known for resisting rust.',
        test: (x, y) => x < -0.19 && y < -0.55 },
      { id: 'storey-5', label: 'Fifth storey', offset: [0, 1.0, 0],
        text: 'The topmost storey, finished in marble and sandstone, crowned by a small cupola.', test: (x, y) => y >= 0.705 },
      { id: 'storey-4', label: 'Fourth storey', offset: [0, 0.75, 0],
        text: 'A slender storey that uses marble as well as sandstone, linked to repairs in the 14th century.', test: (x, y) => y >= 0.545 },
      { id: 'storey-3', label: 'Third storey', offset: [0, 0.5, 0],
        text: 'The third storey uses star-shaped (angular) flutes.', test: (x, y) => y >= 0.2 },
      { id: 'storey-2', label: 'Second storey', offset: [0, 0.25, 0],
        text: 'The second storey has rounded flutes and ends in a balcony on carved brackets.', test: (x, y) => y >= -0.27 },
      { id: 'storey-1', label: 'First storey (base)', offset: [0, 0, 0],
        text: 'The widest storey, with alternating rounded and angular flutes and bands of inscriptions.' },
    ],
  },
}

// What each remaining model needs before a true disassembly can be offered.
export const DISASSEMBLY_NEEDS = {
  'red-fort': 'A model with the walls, gates (Lahori and Delhi), Diwan-i-Aam and Diwan-i-Khas as separate nodes.',
  'konark-sun-temple': 'A model with the porch (jagamohana), platform, wheels and horses as separate nodes.',
  'great-pyramid': 'A model with the casing, core, internal chambers and passages as separate nodes. (The current file has 4 meshes, but they are terrain layers, not architectural parts.)',
  'great-sphinx': 'A model with the head, body, paws and surrounding enclosure as separate nodes.',
  'luxor-temple': 'A model with the pylon, obelisk, colonnade and courts as separate nodes.',
  'abu-simbel': 'A model with the four colossi, the facade and the inner chambers as separate nodes.',
  colosseum: 'A model with the three arcade tiers, the attic, the cavea (seating), the arena and the hypogeum as separate nodes.',
  pantheon: 'A model with the portico, rotunda wall, dome and oculus ring as separate nodes.',
  'roman-forum': 'A model of the Forum buildings (no 3D model exists in this project yet).',
  'arch-of-constantine': 'A model of the arch with its reliefs and columns (no 3D model exists in this project yet).',
}

export const supportsDisassembly = slug => Boolean(DISASSEMBLY[slug])
