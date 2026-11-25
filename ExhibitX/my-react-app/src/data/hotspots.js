// AR / 3D information hotspots, configured PER MODEL.
//
// `position` and `normal` are in the GLB's own coordinate space (the models are scaled to roughly -1..+1).
// They were measured from the real vertices of each GLB file (not typed in by guesswork), by finding the surface
// point at the feature's location. If you replace a GLB file, these numbers must be re-measured.
// In model-viewer you can find new positions by clicking the model in the editor at modelviewer.dev/editor.
//
// Models without an entry here simply show no hotspots (the viewer says so).

export const HOTSPOTS = {
  'taj-mahal': [
    { id: 'dome', label: 'Main dome', position: [0.055, 0.522, 0.286], normal: [0, 0.4, 1],
      text: 'The central onion dome is built as a double shell, an inner and an outer dome. It is topped by a finial and is the focal point of the whole composition.' },
    { id: 'entrance', label: 'Main entrance (iwan)', position: [0.05, -0.407, 0.498], normal: [0, 0, 1],
      text: 'Each side of the tomb has a great pointed arch called an iwan, set inside a rectangular frame (pishtaq). This one frames the way in to the central chamber.' },
    { id: 'calligraphy', label: 'Calligraphy panels', position: [-0.144, -0.202, 0.759], normal: [0, 0, 1],
      text: 'Verses from the Quran in black stone are inlaid in the white marble around the great arches. The lettering grows larger towards the top so it looks even from the ground.' },
    { id: 'minaret', label: 'Minaret', position: [-0.884, 0.024, 0.934], normal: [0, 0, 1],
      text: 'Four minarets stand at the corners of the platform, each roughly 40 m tall. They lean very slightly outward, which is commonly explained as protecting the tomb if one ever fell.' },
    { id: 'chhatri', label: 'Chhatri (domed pavilion)', position: [-0.396, 0.054, 0.512], normal: [0, 0.4, 1],
      text: 'Small domed pavilions called chhatris surround the main dome. They echo its shape and give the roofline a rhythm.' },
  ],
  'qutub-minar': [
    { id: 'first-balcony', label: 'First balcony', position: [0.092, -0.312, 0.171], normal: [0, 0, 1],
      text: 'Each storey ends in a projecting balcony supported on carved stone brackets. This is the balcony that ends the first storey.' },
    { id: 'inscriptions', label: 'Inscription bands', position: [0.118, -0.476, 0.144], normal: [0, 0, 1],
      text: 'Bands of Arabic inscriptions, including verses from the Quran and records of the builders, wrap around the shaft between the fluted sections.' },
    { id: 'balcony', label: 'Second balcony', position: [0.123, 0.15, 0.138], normal: [0, 0, 1],
      text: 'The storeys use different flute patterns: alternating rounded and angular in the first, rounded in the second and star-shaped in the third.' },
    { id: 'upper', label: 'Upper storeys', position: [0.113, 0.779, 0.058], normal: [0, 0, 1],
      text: 'The two top storeys use marble as well as sandstone. They are traditionally linked to repairs by Firoz Shah Tughlaq in the 14th century.' },
    { id: 'iron-pillar', label: 'Iron Pillar of Delhi', position: [-0.239, -0.73, 0.034], normal: [0, 0, 1],
      text: 'The iron pillar in the Qutb complex dates to roughly the 4th-5th century CE (Gupta period). It is famous for resisting rust for about 1,600 years.' },
  ],
  colosseum: [
    { id: 'outer-arcades', label: 'Outer arcades', position: [-0.757, -0.039, -0.128], normal: [-1, 0, 0],
      text: 'The outer wall has three tiers of arches topped by a solid upper storey. The columns decorating the tiers follow the Doric, Ionic and Corinthian styles from bottom to top.' },
    { id: 'upper-wall', label: 'Tallest surviving wall', position: [-0.768, 0.338, -0.128], normal: [-1, 0, 0],
      text: 'On this side the outer wall still stands to nearly its full height. On the opposite side the outer wall has fallen.' },
    { id: 'lower-ring', label: 'Where the outer wall fell', position: [0.759, 0.039, -0.16], normal: [1, 0, 0],
      text: 'Earthquakes and the later reuse of its stone removed much of the outer wall on this side, leaving the inner ring visible.' },
    { id: 'seating', label: 'Seating (cavea)', position: [0.579, -0.045, 0.008], normal: [-1, 0, 0],
      text: 'Tiers of seats rose around the arena, with places arranged by social rank. The Colosseum is usually said to have held around 50,000 spectators.' },
    { id: 'arena', label: 'Arena floor', position: [0, -0.33, 0], normal: [0, 1, 0],
      text: 'The oval arena had a wooden floor covered with sand. Beneath it ran the hypogeum, a network of tunnels and chambers. This scan does not include the floor.' },
  ],
  pantheon: [
    { id: 'portico', label: 'Portico', position: [0.029, -0.254, 0.872], normal: [0, 0, 1],
      text: 'The entrance porch has a row of monolithic granite columns with Corinthian capitals, carrying a triangular pediment.' },
    { id: 'pediment', label: 'Pediment inscription', position: [-0.029, 0.15, 0.897], normal: [0, 0.3, 1],
      text: 'The inscription names Marcus Agrippa, builder of the first Pantheon, even though the present building was rebuilt under Hadrian.' },
    { id: 'dome', label: 'Dome and oculus', position: [-0.029, 0.499, -0.212], normal: [0, 1, 0],
      text: 'The dome is 43.3 m across and is still the largest unreinforced concrete dome in the world. At its crown is the oculus, an opening about 8.2 m wide that lights the interior.' },
    { id: 'rotunda-wall', label: 'Rotunda wall', position: [0.491, -0.102, 0.177], normal: [1, 0, 0],
      text: 'The cylindrical wall is very thick and built with hidden relieving arches that help carry the weight of the dome.' },
  ],
}

export const hotspotsFor = slug => HOTSPOTS[slug] || []
