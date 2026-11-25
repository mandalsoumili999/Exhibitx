// Sample quiz questions (all answers come from the facts in places.js and timeline.js).
// The backend keeps its own copy in server/data/seed/quiz.json so scores can be checked on the server.
// If you edit questions here, edit them there too (or manage questions from the Admin dashboard).
//
// { id, slug, region, q, options[], answer (index into options), explain }

export const QUIZ_BANK = [
  { id: 'taj-1', slug: 'taj-mahal', region: 'India', q: 'Who commissioned the Taj Mahal?', options: ['Akbar', 'Shah Jahan', 'Aurangzeb', 'Humayun'], answer: 1, explain: 'Emperor Shah Jahan commissioned it in memory of his wife Mumtaz Mahal.' },
  { id: 'taj-2', slug: 'taj-mahal', region: 'India', q: 'On the banks of which river does the Taj Mahal stand?', options: ['Ganga', 'Yamuna', 'Narmada', 'Godavari'], answer: 1, explain: 'The Taj Mahal is in Agra on the banks of the Yamuna.' },
  { id: 'qutub-1', slug: 'qutub-minar', region: 'India', q: 'Qutub Minar is the world’s tallest minaret built of what?', options: ['Marble', 'Granite', 'Brick', 'Limestone'], answer: 2, explain: 'It is the tallest brick minaret in the world, 72.5 m high.' },
  { id: 'qutub-2', slug: 'qutub-minar', region: 'India', q: 'Who began building the Qutub Minar?', options: ['Qutb ud-Din Aibak', 'Shah Jahan', 'Ashoka', 'Babur'], answer: 0, explain: 'Qutb ud-Din Aibak began it, and his successors completed it.' },
  { id: 'fort-1', slug: 'red-fort', region: 'India', q: 'Which emperor built the Red Fort?', options: ['Akbar', 'Jahangir', 'Shah Jahan', 'Humayun'], answer: 2, explain: 'Shah Jahan built it as the palace-fortress of his capital, Shahjahanabad.' },
  { id: 'fort-2', slug: 'red-fort', region: 'India', q: 'What is the Red Fort mainly built from?', options: ['Red sandstone', 'White marble', 'Brick only', 'Granite'], answer: 0, explain: 'Its walls are red sandstone, which gives the fort its name.' },
  { id: 'konark-1', slug: 'konark-sun-temple', region: 'India', q: 'The Konark Sun Temple is designed as the chariot of which deity?', options: ['Shiva', 'Vishnu', 'Surya', 'Indra'], answer: 2, explain: 'It is shaped as the chariot of Surya, the Sun god.' },
  { id: 'konark-2', slug: 'konark-sun-temple', region: 'India', q: 'How many carved stone wheels does the temple have?', options: ['12', '24', '36', '48'], answer: 1, explain: 'The temple has 24 intricately carved wheels.' },
  { id: 'pyr-1', slug: 'great-pyramid', region: 'Egypt', q: 'For which pharaoh was the Great Pyramid built?', options: ['Khafre', 'Tutankhamun', 'Khufu', 'Ramesses II'], answer: 2, explain: 'The Great Pyramid was built for Khufu.' },
  { id: 'pyr-2', slug: 'great-pyramid', region: 'Egypt', q: 'Which of the Seven Wonders of the Ancient World still stands?', options: ['Colossus of Rhodes', 'Hanging Gardens', 'Great Pyramid of Giza', 'Lighthouse of Alexandria'], answer: 2, explain: 'The Great Pyramid is the only one still standing.' },
  { id: 'sph-1', slug: 'great-sphinx', region: 'Egypt', q: 'What body and head does the Great Sphinx have?', options: ['Lion body, human head', 'Bull body, human head', 'Human body, lion head', 'Falcon body, human head'], answer: 0, explain: 'It is a lion with a human head.' },
  { id: 'sph-2', slug: 'great-sphinx', region: 'Egypt', q: 'What was the Great Sphinx carved from?', options: ['Imported marble', 'Natural limestone bedrock', 'Mud brick', 'Granite blocks'], answer: 1, explain: 'It was carved from the natural limestone bedrock of the Giza plateau.' },
  { id: 'lux-1', slug: 'luxor-temple', region: 'Egypt', q: 'Luxor Temple was dedicated to which gods?', options: ['Ra, Isis and Osiris', 'Amun, Mut and Khonsu', 'Horus, Seth and Anubis', 'Ptah, Sekhmet and Nefertem'], answer: 1, explain: 'It was dedicated to the Theban triad Amun, Mut and Khonsu.' },
  { id: 'lux-2', slug: 'luxor-temple', region: 'Egypt', q: 'What once linked Luxor Temple to Karnak?', options: ['A canal', 'An avenue of sphinxes', 'A wall', 'A bridge'], answer: 1, explain: 'An avenue of sphinxes connected the two temples.' },
  { id: 'abu-1', slug: 'abu-simbel', region: 'Egypt', q: 'Whose colossal statues guard the temples of Abu Simbel?', options: ['Khufu', 'Akhenaten', 'Ramesses II', 'Thutmose III'], answer: 2, explain: 'Four colossal statues of Ramesses II sit at the entrance.' },
  { id: 'abu-2', slug: 'abu-simbel', region: 'Egypt', q: 'Why was Abu Simbel moved in the 1960s?', options: ['An earthquake', 'Rising waters of Lake Nasser', 'To build a road', 'A war'], answer: 1, explain: 'It was cut apart and moved to higher ground to save it from Lake Nasser.' },
  { id: 'col-1', slug: 'colosseum', region: 'Rome', q: 'Which emperor began the Colosseum?', options: ['Augustus', 'Vespasian', 'Nero', 'Trajan'], answer: 1, explain: 'Vespasian began it, and his son Titus opened it in 80 CE.' },
  { id: 'col-2', slug: 'colosseum', region: 'Rome', q: 'Roughly how many spectators could the Colosseum hold?', options: ['5,000', '15,000', '50,000', '150,000'], answer: 2, explain: 'It is usually said to have held around 50,000 people.' },
  { id: 'pan-1', slug: 'pantheon', region: 'Rome', q: 'The Pantheon’s dome is the largest unreinforced dome of what material?', options: ['Concrete', 'Marble', 'Brick', 'Stone blocks'], answer: 0, explain: 'It is the largest unreinforced concrete dome in the world.' },
  { id: 'pan-2', slug: 'pantheon', region: 'Rome', q: 'What lights the inside of the Pantheon?', options: ['Large windows', 'A central opening called the oculus', 'Torches only', 'Glass tiles'], answer: 1, explain: 'A single open oculus at the top of the dome lights the interior.' },
  { id: 'for-1', slug: 'roman-forum', region: 'Rome', q: 'The Roman Forum was the centre of what in ancient Rome?', options: ['Public life', 'Farming', 'Shipbuilding', 'Mining'], answer: 0, explain: 'Citizens gathered for elections, trials, ceremonies and processions.' },
  { id: 'for-2', slug: 'roman-forum', region: 'Rome', q: 'Which road ran through the Roman Forum?', options: ['Appian Way', 'Via Sacra', 'Silk Road', 'Via Aurelia'], answer: 1, explain: 'The Via Sacra (Sacred Way) ran through the Forum.' },
  { id: 'arc-1', slug: 'arch-of-constantine', region: 'Rome', q: 'Which victory does the Arch of Constantine celebrate?', options: ['Battle of Actium', 'Battle of Milvian Bridge', 'Battle of Zama', 'Battle of Cannae'], answer: 1, explain: 'It celebrates Constantine’s victory over Maxentius in 312 CE.' },
  { id: 'arc-2', slug: 'arch-of-constantine', region: 'Rome', q: 'In which year was the Arch of Constantine dedicated?', options: ['80 CE', '126 CE', '315 CE', '476 CE'], answer: 2, explain: 'It was dedicated in 315 CE.' },
]

// One clue per monument for the QR Treasure Hunt. `clue` is what you see BEFORE scanning (it names no monument).
// `reveal` is the historical note unlocked AFTER the QR code is scanned. All facts match places.js and timeline.js.
export const HUNT = {
  'taj-mahal': { clue: 'I was raised beside the Yamuna to remember an empress. My marble is white, my shape is symmetrical, and an emperor called Shah Jahan ordered me built.', reveal: 'The Taj Mahal was built in memory of Mumtaz Mahal and was finished around 1653, after about 22 years of work.' },
  'qutub-minar': { clue: 'I am the tallest of my kind: a brick minaret with five storeys, rising above Delhi.', reveal: 'Qutub Minar is 72.5 m tall. Qutb ud-Din Aibak began it and later rulers completed and repaired it.' },
  'red-fort': { clue: 'My walls are red, about 2.4 km around. Every Independence Day the Prime Minister raises the flag here.', reveal: 'Shah Jahan built the Red Fort between 1638 and 1648 as the palace-fortress of Shahjahanabad.' },
  'konark-sun-temple': { clue: 'I am a temple shaped like a chariot, with 24 carved wheels and galloping stone horses.', reveal: 'Konark was built for Surya, the Sun god, under King Narasimhadeva I in the 13th century.' },
  'great-pyramid': { clue: 'I am the oldest of my neighbours at Giza, built for a pharaoh named Khufu, and the only ancient wonder still standing.', reveal: 'The Great Pyramid was about 146.6 m tall when built, around 2560 BCE, and is roughly 138 m today.' },
  'great-sphinx': { clue: 'I have a lion’s body and a human head, and I was carved from the rock of the plateau I guard.', reveal: 'The Great Sphinx is about 73 m long and 20 m high, usually attributed to the reign of Khafre.' },
  'luxor-temple': { clue: 'An avenue of sphinxes once joined me to Karnak. I honour Amun, Mut and Khonsu.', reveal: 'Luxor Temple was founded under Amenhotep III and extended by Ramesses II.' },
  'abu-simbel': { clue: 'Four giant statues of the same pharaoh guard my doors. In the 1960s I was cut up and moved to higher ground.', reveal: 'Abu Simbel was moved to save it from the rising waters of Lake Nasser, then rebuilt on higher ground.' },
  colosseum: { clue: 'I am the largest amphitheatre of the Roman world. Around 50,000 people came to watch gladiators here.', reveal: 'Vespasian began the Colosseum and Titus opened it in 80 CE.' },
  pantheon: { clue: 'My dome is the largest of its kind in unreinforced concrete, and a single round opening lights my floor.', reveal: 'The Pantheon’s dome is 43.3 m wide and the oculus at its top is about 8.2 m across.' },
  'roman-forum': { clue: 'I was the centre of public life in ancient Rome. The Sacred Way ran through me.', reveal: 'Romans gathered in the Forum for elections, trials, religious ceremonies and triumphal processions.' },
  'arch-of-constantine': { clue: 'I stand near the Colosseum and I celebrate a victory at the Milvian Bridge.', reveal: 'The arch was dedicated in 315 CE and reuses sculpture from earlier imperial monuments.' },
}

// Hunt order (a suggested trail). Players can find monuments in any order; this is just the clue order.
export const HUNT_ORDER = ['taj-mahal', 'red-fort', 'qutub-minar', 'konark-sun-temple', 'great-pyramid', 'great-sphinx', 'luxor-temple', 'abu-simbel', 'colosseum', 'pantheon', 'roman-forum', 'arch-of-constantine']

export const POINTS = { quizCorrect: 10, huntFound: 100, huntChallenge: 50 }

// Badges: id, title, description, and a check function over the progress object (see services/progress.js).
export const BADGES = [
  { id: 'first-step', title: 'First Step', desc: 'Visit your first monument.', test: p => p.visitedCount >= 1 },
  { id: 'explorer', title: 'Explorer', desc: 'Visit 6 monuments.', test: p => p.visitedCount >= 6 },
  { id: 'heritage-master', title: 'Heritage Master', desc: 'Visit all 12 monuments.', test: p => p.visitedCount >= p.total },
  { id: 'india-complete', title: 'India Complete', desc: 'Visit all Indian monuments.', test: p => p.regionDone.India },
  { id: 'egypt-complete', title: 'Egypt Complete', desc: 'Visit all Egyptian monuments.', test: p => p.regionDone.Egypt },
  { id: 'rome-complete', title: 'Rome Complete', desc: 'Visit all Roman monuments.', test: p => p.regionDone.Rome },
  { id: 'hunter', title: 'Treasure Hunter', desc: 'Find 6 monuments in the treasure hunt.', test: p => p.huntCount >= 6 },
  { id: 'hunt-champion', title: 'Hunt Champion', desc: 'Complete the whole treasure hunt.', test: p => p.huntCount >= p.total },
  { id: 'quiz-starter', title: 'Quiz Starter', desc: 'Finish your first quiz.', test: p => p.quizzes >= 1 },
  { id: 'quiz-ace', title: 'Quiz Ace', desc: 'Score 80% or more in a quiz.', test: p => p.bestPct >= 80 },
]
