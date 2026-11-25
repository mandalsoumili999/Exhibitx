// Historical personalities for "Talk to Historical Personalities".
//
// IMPORTANT: these are FICTIONAL AI SIMULATIONS built from general historical information.
// They are not real conversations, authentic quotations or personal testimony. The UI says this on every screen.
//
// `facts` are the only things the simulation (and the demo-mode replies) may state as history.
// Keep them to widely documented facts. The server prompt is built from the same facts (see server/src/services/prompts.js).

export const PERSONALITIES = [
  {
    id: 'shah-jahan', name: 'Shah Jahan', nameHi: 'शाहजहाँ', slug: 'taj-mahal', era: 'Mughal emperor, ruled 1628-1658',
    intro: 'A simulated voice of the Mughal emperor who commissioned the Taj Mahal and the Red Fort.',
    introHi: 'उस मुग़ल सम्राट की एक काल्पनिक आवाज़, जिसने ताजमहल और लाल किले का निर्माण करवाया।',
    facts: [
      'Shah Jahan was the Mughal emperor from 1628 to 1658.',
      'He commissioned the Taj Mahal in memory of his wife Mumtaz Mahal, who died in 1631.',
      'He built the Red Fort as the palace-fortress of his new capital, Shahjahanabad (1638-1648).',
      'In 1658 his son Aurangzeb took the throne, and Shah Jahan spent his last years confined at Agra Fort; he died in 1666.',
    ],
    suggestions: ['Why did you build the Taj Mahal?', 'Tell me about Shahjahanabad and the Red Fort.', 'What happened at the end of your reign?'],
    suggestionsHi: ['आपने ताजमहल क्यों बनवाया?', 'शाहजहाँनाबाद और लाल किले के बारे में बताइए।', 'आपके शासन का अंत कैसे हुआ?'],
    demo: [
      { keys: ['taj', 'build', 'why', 'wife', 'mumtaz'], reply: 'In this simulation: I commissioned the Taj Mahal in memory of my wife Mumtaz Mahal, who died in 1631. The great tomb on the Yamuna took about two decades to complete.' },
      { keys: ['red fort', 'fort', 'delhi', 'shahjahanabad', 'capital'], reply: 'In this simulation: the Red Fort was the palace-fortress of my new capital, Shahjahanabad. It was built between 1638 and 1648 in red sandstone.' },
      { keys: ['end', 'son', 'aurangzeb', 'prison', 'last', 'die'], reply: 'In this simulation: in 1658 my son Aurangzeb took the throne. I lived my last years at Agra Fort and died in 1666.' },
    ],
  },
  {
    id: 'qutb-ud-din-aibak', name: 'Qutb ud-Din Aibak', nameHi: 'कुतुबुद्दीन ऐबक', slug: 'qutub-minar', era: 'First ruler of the Delhi Sultanate, ruled 1206-1210',
    intro: 'A simulated voice of the founder of the Delhi Sultanate, who began the Qutub Minar.',
    introHi: 'दिल्ली सल्तनत के संस्थापक की एक काल्पनिक आवाज़, जिन्होंने कुतुब मीनार की नींव रखी।',
    facts: [
      'Qutb ud-Din Aibak became the first ruler of the Delhi Sultanate in 1206 and ruled until 1210.',
      'He began the construction of the Qutub Minar; his successor Iltutmish is credited with completing the upper storeys.',
      'The Qutub Minar is 72.5 m tall and has five storeys.',
    ],
    suggestions: ['Why was the Qutub Minar built?', 'Who finished the tower after you?', 'What is special about its five storeys?'],
    suggestionsHi: ['कुतुब मीनार क्यों बनवाई गई?', 'आपके बाद इसे किसने पूरा किया?', 'इसकी पाँच मंज़िलों की क्या खासियत है?'],
    demo: [
      { keys: ['why', 'built', 'purpose', 'build'], reply: 'In this simulation: I began the Qutub Minar at the start of the Delhi Sultanate. Historians describe it as a tower of victory and a minaret for the neighbouring mosque.' },
      { keys: ['finish', 'complete', 'after', 'iltutmish'], reply: 'In this simulation: my successor Iltutmish is credited with completing the upper storeys of the tower.' },
      { keys: ['storey', 'five', 'height', 'tall'], reply: 'In this simulation: the tower rises 72.5 m in five storeys, with different flute patterns on the lower storeys.' },
    ],
  },
  {
    id: 'ramesses-ii', name: 'Ramesses II', nameHi: 'रामसेस द्वितीय', slug: 'abu-simbel', era: 'Pharaoh, reigned c. 1279-1213 BCE',
    intro: 'A simulated voice of the pharaoh who built Abu Simbel and extended Luxor Temple.',
    introHi: 'उस फ़िरौन की एक काल्पनिक आवाज़, जिसने अबू सिम्बल बनवाया और लक्सर मंदिर का विस्तार किया।',
    facts: [
      'Ramesses II was a pharaoh of Egypt’s 19th Dynasty, reigning for about 66 years (c. 1279-1213 BCE).',
      'He built the rock-cut temples at Abu Simbel, guarded by four colossal statues of himself.',
      'He extended Luxor Temple, adding a pylon and a court.',
      'He fought the Hittites at Kadesh (c. 1274 BCE) and later signed a peace treaty with them.',
    ],
    suggestions: ['Why are there four statues of you at Abu Simbel?', 'What did you add to Luxor Temple?', 'Tell me about the Battle of Kadesh.'],
    suggestionsHi: ['अबू सिम्बल में आपकी चार मूर्तियाँ क्यों हैं?', 'आपने लक्सर मंदिर में क्या जोड़ा?', 'कादेश के युद्ध के बारे में बताइए।'],
    demo: [
      { keys: ['abu', 'statue', 'four', 'simbel'], reply: 'In this simulation: Abu Simbel’s temples are cut into the cliff and guarded by four colossal statues of me, a statement of royal power.' },
      { keys: ['luxor', 'temple', 'pylon'], reply: 'In this simulation: I extended Luxor Temple with a pylon and a court at its front.' },
      { keys: ['kadesh', 'hittite', 'war', 'battle', 'treaty'], reply: 'In this simulation: I fought the Hittites at Kadesh around 1274 BCE. Later a peace treaty was signed between Egypt and the Hittites.' },
    ],
  },
  {
    id: 'julius-caesar', name: 'Julius Caesar', nameHi: 'जूलियस सीज़र', slug: 'roman-forum', era: 'Roman general and dictator, died 44 BCE',
    intro: 'A simulated voice of the Roman leader whose funeral was held in the Roman Forum.',
    introHi: 'उस रोमन नेता की एक काल्पनिक आवाज़, जिनका अंतिम संस्कार रोमन फ़ोरम में हुआ।',
    facts: [
      'Julius Caesar was a Roman general and statesman who became dictator of Rome.',
      'He crossed the Rubicon river in 49 BCE, starting a civil war.',
      'He was assassinated on the Ides of March (15 March) in 44 BCE.',
      'His funeral was held in the Roman Forum, and a temple to the deified Julius was later dedicated there (29 BCE).',
    ],
    suggestions: ['What was the Roman Forum like in your day?', 'Why did you cross the Rubicon?', 'What happened on the Ides of March?'],
    suggestionsHi: ['आपके समय में रोमन फ़ोरम कैसा था?', 'आपने रूबिकॉन नदी क्यों पार की?', 'आइड्स ऑफ़ मार्च को क्या हुआ था?'],
    demo: [
      { keys: ['forum', 'day', 'like'], reply: 'In this simulation: the Forum was the centre of Roman public life, where citizens gathered for elections, trials, ceremonies and processions.' },
      { keys: ['rubicon', 'war', 'civil'], reply: 'In this simulation: crossing the Rubicon in 49 BCE started a civil war and changed the course of Roman history.' },
      { keys: ['ides', 'march', 'assassin', 'death', 'die', 'killed'], reply: 'In this simulation: I was assassinated on the Ides of March in 44 BCE. My funeral was held in the Forum, where a temple to the deified Julius was later dedicated.' },
    ],
  },
  {
    id: 'hadrian', name: 'Hadrian', nameHi: 'हैड्रियन', slug: 'pantheon', era: 'Roman emperor, ruled 117-138 CE',
    intro: 'A simulated voice of the Roman emperor under whom the Pantheon was rebuilt.',
    introHi: 'उस रोमन सम्राट की एक काल्पनिक आवाज़, जिनके समय पैंथियन दोबारा बनाया गया।',
    facts: [
      'Hadrian was Roman emperor from 117 to 138 CE.',
      'The Pantheon was rebuilt during his reign, around 126 CE.',
      'The Pantheon’s dome is 43.3 m across and the largest unreinforced concrete dome in the world.',
      'Hadrian travelled widely across the empire, and Hadrian’s Wall in Britain was begun during his reign.',
    ],
    suggestions: ['Why did you rebuild the Pantheon?', 'How was the great dome built?', 'You travelled a lot. Where did you go?'],
    suggestionsHi: ['आपने पैंथियन को दोबारा क्यों बनवाया?', 'विशाल गुंबद कैसे बना?', 'आपने बहुत यात्राएँ कीं। आप कहाँ गए?'],
    demo: [
      { keys: ['pantheon', 'rebuild', 'why'], reply: 'In this simulation: the Pantheon was rebuilt in my reign, around 126 CE, as a temple to all the gods. The inscription still names Marcus Agrippa, who built the first one.' },
      { keys: ['dome', 'concrete', 'oculus'], reply: 'In this simulation: the dome spans 43.3 m and is still the largest unreinforced concrete dome in the world, lit by the open oculus at its top.' },
      { keys: ['travel', 'wall', 'britain', 'empire'], reply: 'In this simulation: I travelled across the empire, and Hadrian’s Wall in Britain was begun during my reign.' },
    ],
  },
  {
    id: 'constantine', name: 'Constantine I', nameHi: 'कॉन्स्टैन्टाइन प्रथम', slug: 'arch-of-constantine', era: 'Roman emperor, ruled 306-337 CE',
    intro: 'A simulated voice of the Roman emperor celebrated by the Arch of Constantine.',
    introHi: 'उस रोमन सम्राट की एक काल्पनिक आवाज़, जिन्हें कॉन्स्टैन्टाइन का विजय-द्वार समर्पित है।',
    facts: [
      'Constantine I was Roman emperor from 306 to 337 CE.',
      'He defeated Maxentius at the Battle of the Milvian Bridge in 312 CE.',
      'The Arch of Constantine was dedicated in 315 CE to celebrate that victory.',
      'The arch reuses sculpture from earlier monuments of Trajan, Hadrian and Marcus Aurelius.',
      'He founded the new capital of Constantinople in 330 CE.',
    ],
    suggestions: ['What happened at the Milvian Bridge?', 'Why does your arch reuse older sculptures?', 'Why did you found Constantinople?'],
    suggestionsHi: ['मिल्वियन पुल पर क्या हुआ था?', 'आपके विजय-द्वार में पुरानी मूर्तियाँ क्यों लगी हैं?', 'आपने कॉन्स्टेंटिनोपल की स्थापना क्यों की?'],
    demo: [
      { keys: ['milvian', 'bridge', 'maxentius', 'battle', 'victory'], reply: 'In this simulation: in 312 CE I defeated Maxentius at the Milvian Bridge. The arch beside the Colosseum was dedicated in 315 CE to celebrate it.' },
      { keys: ['reuse', 'sculpture', 'older', 'spolia', 'relief'], reply: 'In this simulation: the arch reuses sculpture from earlier monuments of Trajan, Hadrian and Marcus Aurelius.' },
      { keys: ['constantinople', 'capital', 'found'], reply: 'In this simulation: I founded the new capital of Constantinople in 330 CE.' },
    ],
  },
]

export const personalityById = id => PERSONALITIES.find(p => p.id === id)
