// Historical timeline data.
//
// RULES USED HERE (please keep them when you add data):
//  * `year` is a number used only for sorting. Negative = BCE.
//  * `approx: true` means the date is approximate or sources disagree; the page shows "c." and an "uncertain date" tag.
//  * Only widely documented milestones are listed (UNESCO listings, standard references). Before you submit this as
//    academic work, please verify each date against a source you can cite (UNESCO, ASI, Britannica, museum sites).
//
// type: 'construction' | 'ruler' | 'transformation' | 'restoration' | 'recognition' | 'event'

export const EVENT_TYPES = {
  construction: { label: 'Construction', color: '#C5A059' },
  ruler: { label: 'Ruler / dynasty', color: '#8fb4ff' },
  transformation: { label: 'Transformation', color: '#e58f6b' },
  restoration: { label: 'Restoration', color: '#7fd1a8' },
  recognition: { label: 'Recognition', color: '#d6a4ff' },
  event: { label: 'Event', color: '#cfc7b4' },
}

// Civilisation ribbons shown above the global timeline (start/end years, approximate where marked).
export const CIVILISATIONS = [
  { id: 'old-kingdom', label: 'Egypt: Old Kingdom', start: -2686, end: -2181, approx: true },
  { id: 'new-kingdom', label: 'Egypt: New Kingdom', start: -1550, end: -1069, approx: true },
  { id: 'rep', label: 'Roman Republic', start: -509, end: -27 },
  { id: 'empire', label: 'Roman Empire (West)', start: -27, end: 476 },
  { id: 'sultanate', label: 'Delhi Sultanate', start: 1206, end: 1526 },
  { id: 'mughal', label: 'Mughal Empire', start: 1526, end: 1857 },
]

export const TIMELINE = {
  'taj-mahal': {
    then: 'Completed around 1653 as a complex: the mausoleum, a mosque, a guest house, a great gateway and a formal garden beside the Yamuna.',
    now: 'A UNESCO World Heritage Site looked after by the Archaeological Survey of India, with pollution controls around it.',
    events: [
      { year: 1631, label: '1631 CE', type: 'event', title: 'Mumtaz Mahal dies', text: 'The death of Shah Jahan’s wife Mumtaz Mahal is the reason the mausoleum was commissioned.' },
      { year: 1632, label: 'c. 1632 CE', type: 'construction', approx: true, title: 'Construction begins', text: 'Work starts on the mausoleum at Agra. Some sources give 1631 or 1632.' },
      { year: 1643, label: 'c. 1643 CE', type: 'construction', approx: true, title: 'Main mausoleum finished', text: 'The tomb itself is generally dated to about 1643; the surrounding buildings and gardens took longer.' },
      { year: 1653, label: 'c. 1653 CE', type: 'construction', approx: true, title: 'Whole complex finished', text: 'The mosque, guest house, gateway and gardens are completed (about 22 years in total).' },
      { year: 1903, label: 'early 1900s', type: 'restoration', approx: true, title: 'Major restoration under Lord Curzon', text: 'Repairs and garden restoration were carried out in the early 1900s while Curzon was Viceroy of India.' },
      { year: 1983, label: '1983 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed on the World Heritage List.' },
      { year: 1996, label: '1996 CE', type: 'restoration', title: 'Pollution order for the Taj Trapezium Zone', text: 'India’s Supreme Court ordered industries near the monument to switch to cleaner fuel or move, to reduce air pollution.' },
    ],
  },
  'qutub-minar': {
    then: 'Begun in the late 12th century and extended by later rulers into a five-storey tower covered in carved inscriptions.',
    now: 'A UNESCO World Heritage Site in the Qutb complex at Mehrauli, with several centuries of repairs visible in its upper storeys.',
    events: [
      { year: 1193, label: 'c. 1193-1199 CE', type: 'construction', approx: true, title: 'Construction begins under Qutb ud-Din Aibak', text: 'Sources disagree on the start date (between about 1192 and 1199), so treat it as approximate.' },
      { year: 1220, label: 'c. 1220 CE', type: 'construction', approx: true, title: 'Upper storeys added by Iltutmish', text: 'Aibak’s successor Iltutmish is credited with completing the upper storeys.' },
      { year: 1369, label: 'c. 1369 CE', type: 'restoration', approx: true, title: 'Repairs after lightning damage', text: 'Firoz Shah Tughlaq repaired the top after lightning damage and rebuilt the upper storeys using marble as well as sandstone.' },
      { year: 1828, label: 'c. 1828 CE', type: 'restoration', approx: true, title: 'British-era repairs', text: 'After earthquake damage in the early 1800s, an engineer officer, Major Robert Smith, repaired the tower.' },
      { year: 1993, label: '1993 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed on the World Heritage List.' },
    ],
  },
  'red-fort': {
    then: 'Shah Jahan’s palace-fortress of Shahjahanabad, finished in 1648, with marble halls, gardens and a long red sandstone wall.',
    now: 'A UNESCO World Heritage Site and the place where the Prime Minister raises the flag on Independence Day.',
    events: [
      { year: 1638, label: '1638 CE', type: 'construction', title: 'Construction begins', text: 'Shah Jahan starts building his new capital’s fort-palace beside the Yamuna.' },
      { year: 1648, label: '1648 CE', type: 'construction', title: 'Fort completed', text: 'The Red Fort is completed after about ten years of work.' },
      { year: 1739, label: '1739 CE', type: 'event', title: 'Nader Shah’s invasion of Delhi', text: 'The Persian ruler Nader Shah sacked Delhi and carried away treasures, including the Peacock Throne.' },
      { year: 1857, label: '1857 CE', type: 'transformation', title: 'British take control after the 1857 rebellion', text: 'The fort became a British military garrison and many palace structures were altered or removed.' },
      { year: 1947, label: '1947 CE', type: 'event', title: 'Independence Day tradition begins', text: 'From 1947 the Prime Minister of India raises the national flag at the Red Fort on Independence Day.' },
      { year: 2007, label: '2007 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed as the Red Fort Complex.' },
    ],
  },
  'konark-sun-temple': {
    then: 'Built in the 13th century as a colossal stone chariot of the Sun god, with a tall main tower and a porch (jagamohana).',
    now: 'The main tower is lost and the porch survives; the site is UNESCO-listed and protected.',
    events: [
      { year: 1250, label: 'c. 13th century CE', type: 'construction', approx: true, title: 'Built under Narasimhadeva I', text: 'The temple was built by King Narasimhadeva I of the Eastern Ganga dynasty. The exact years are not certain.' },
      { year: 1903, label: 'early 1900s', type: 'restoration', approx: true, title: 'Porch stabilised', text: 'In the early 1900s the interior of the jagamohana was filled with sand to stabilise it. Conservation choices at the site are still discussed.' },
      { year: 1984, label: '1984 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed on the World Heritage List.' },
    ],
  },
  'great-pyramid': {
    then: 'Originally covered in smooth, pale limestone casing and about 146.6 m tall.',
    now: 'The casing is mostly gone and the pyramid is a little shorter, at roughly 138 m.',
    events: [
      { year: -2560, label: 'c. 2560 BCE', type: 'construction', approx: true, title: 'Built for Pharaoh Khufu', text: 'The Great Pyramid was built in Egypt’s Fourth Dynasty as a tomb for Khufu.' },
      { year: 1300, label: 'Middle Ages', type: 'transformation', approx: true, title: 'Casing stones removed', text: 'Much of the outer limestone casing was taken away over the centuries and reused for building in Cairo.' },
      { year: 1979, label: '1979 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed with the pyramid fields from Giza to Dahshur.' },
    ],
  },
  'great-sphinx': {
    then: 'Carved from the bedrock of the Giza plateau and often attributed to the reign of Khafre.',
    now: 'Weathered limestone, nose missing, cleared of the sand that long buried its body.',
    events: [
      { year: -2500, label: 'c. 2500 BCE', type: 'construction', approx: true, title: 'Carved from the bedrock', text: 'Usually attributed to the reign of Pharaoh Khafre in the Old Kingdom.' },
      { year: 1817, label: 'c. 1817 CE', type: 'restoration', approx: true, title: 'Early excavation', text: 'Giovanni Battista Caviglia partly cleared sand from the Sphinx’s chest.' },
      { year: 1925, label: '1925-1936 CE', type: 'restoration', title: 'Sand cleared and repairs made', text: 'Émile Baraize led a clearance of the sand and repairs to the body.' },
      { year: 1979, label: '1979 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed with the Giza pyramid fields.' },
    ],
  },
  'luxor-temple': {
    then: 'Founded under Amenhotep III and extended by Ramesses II; linked to Karnak by an avenue of sphinxes.',
    now: 'Partly built over by a mosque in its first court and lit at night; the avenue of sphinxes has been reopened.',
    events: [
      { year: -1400, label: 'c. 1400 BCE', type: 'construction', approx: true, title: 'Founded under Amenhotep III', text: 'The temple was dedicated to Amun, Mut and Khonsu.' },
      { year: -1250, label: 'c. 13th century BCE', type: 'construction', approx: true, title: 'Extended by Ramesses II', text: 'Ramesses II added a pylon and a court at the temple’s front.' },
      { year: 1979, label: '1979 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed as part of Ancient Thebes with its Necropolis.' },
      { year: 2021, label: '2021 CE', type: 'restoration', title: 'Avenue of Sphinxes reopened', text: 'The restored avenue linking Luxor Temple with Karnak was opened to the public in November 2021.' },
    ],
  },
  'abu-simbel': {
    then: 'Two temples cut into a cliff beside the Nile, carved for Ramesses II.',
    now: 'The whole complex stands on higher ground, rebuilt block by block after the move of the 1960s.',
    events: [
      { year: -1264, label: 'c. 1264 BCE', type: 'construction', approx: true, title: 'Temples carved for Ramesses II', text: 'Construction took roughly two decades.' },
      { year: 1964, label: '1964-1968 CE', type: 'transformation', title: 'Complex moved to higher ground', text: 'To save it from the waters of Lake Nasser, the temples were cut into blocks and rebuilt on a higher site.' },
      { year: 1979, label: '1979 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed as part of the Nubian Monuments.' },
    ],
  },
  colosseum: {
    then: 'A four-storey amphitheatre with a wooden arena floor, tunnels below and a canvas awning for shade.',
    now: 'A partly ruined ring: much of the outer wall is gone, and the underground passages are exposed.',
    events: [
      { year: 72, label: 'c. 70-72 CE', type: 'construction', approx: true, title: 'Construction begins under Vespasian', text: 'The Flavian dynasty built the Colosseum on the site of a former palace garden.' },
      { year: 80, label: '80 CE', type: 'construction', title: 'Opened under Titus', text: 'Opened with games lasting many days.' },
      { year: 90, label: 'late 1st century CE', type: 'construction', approx: true, title: 'Completed under Domitian', text: 'Domitian is credited with the upper level and the tunnels beneath the arena.' },
      { year: 1349, label: '1349 CE', type: 'transformation', title: 'Earthquake topples the outer wall', text: 'A major earthquake brought down much of the outer south wall; later stone was reused in other buildings.' },
      { year: 1980, label: '1980 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed as part of the Historic Centre of Rome.' },
      { year: 2015, label: 'c. 2013-2016 CE', type: 'restoration', approx: true, title: 'Façade cleaning and repair', text: 'A privately sponsored restoration cleaned and repaired the outer arcades.' },
    ],
  },
  pantheon: {
    then: 'Rebuilt under Hadrian around 126 CE as a temple to all the gods, with its great concrete dome.',
    now: 'Still standing and in use as a church since 609 CE, one of the best-preserved ancient Roman buildings.',
    events: [
      { year: -26, label: '27-25 BCE', type: 'construction', title: 'First temple built under Marcus Agrippa', text: 'The first Pantheon was built by Agrippa. The portico inscription still names him.' },
      { year: 126, label: 'c. 126 CE', type: 'construction', approx: true, title: 'Rebuilt under Hadrian', text: 'The present building, with its 43.3 m dome, dates to Hadrian’s reign.' },
      { year: 609, label: '609 CE', type: 'transformation', title: 'Became a Christian church', text: 'Given to Pope Boniface IV and consecrated as a church, which helped it survive.' },
      { year: 1980, label: '1980 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed as part of the Historic Centre of Rome.' },
    ],
  },
  'roman-forum': {
    then: 'The crowded civic heart of ancient Rome, ringed by temples, basilicas and monuments.',
    now: 'An archaeological area of ruins and standing columns, excavated mainly since the 19th century.',
    events: [
      { year: -600, label: 'c. 6th century BCE', type: 'construction', approx: true, title: 'Valley becomes the civic centre', text: 'Traditionally the area was drained and paved to become Rome’s public centre. Traditional dates are approximate.' },
      { year: -44, label: '44 BCE', type: 'event', title: 'Funeral of Julius Caesar', text: 'Caesar’s funeral was held in the Forum after his assassination.' },
      { year: -29, label: '29 BCE', type: 'construction', title: 'Temple of the deified Julius dedicated', text: 'Octavian dedicated a temple to Caesar at the Forum’s eastern end.' },
      { year: 1500, label: 'Middle Ages onward', type: 'transformation', approx: true, title: 'Decline and reuse', text: 'The Forum fell out of use, was partly buried and its stone reused. It was even used for grazing cattle.' },
      { year: 1850, label: '19th century CE onward', type: 'restoration', approx: true, title: 'Excavations', text: 'Systematic excavations uncovered much of the ancient pavement and buildings.' },
      { year: 1980, label: '1980 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed as part of the Historic Centre of Rome.' },
    ],
  },
  'arch-of-constantine': {
    then: 'Dedicated in 315 CE, decorated with reliefs taken from earlier imperial monuments.',
    now: 'Still stands beside the Colosseum, the largest surviving Roman triumphal arch.',
    events: [
      { year: 312, label: '312 CE', type: 'event', title: 'Battle of the Milvian Bridge', text: 'Constantine defeats Maxentius, the victory the arch celebrates.' },
      { year: 315, label: '315 CE', type: 'construction', title: 'Arch dedicated', text: 'Dedicated by the Senate. It reuses sculpture from earlier monuments of Trajan, Hadrian and Marcus Aurelius.' },
      { year: 1980, label: '1980 CE', type: 'recognition', title: 'UNESCO World Heritage Site', text: 'Inscribed as part of the Historic Centre of Rome.' },
    ],
  },
}

export const formatYear = y => (y < 0 ? Math.abs(y) + ' BCE' : y + ' CE')
