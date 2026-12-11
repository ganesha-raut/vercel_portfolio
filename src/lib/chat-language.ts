export const CHAT_LANGUAGES = {
  english: 'English',
  hindi: 'हिंदी',
  marathi: 'मराठी',
  marathish: 'Marathi (Latin)',
} as const;

export type ChatLanguage = keyof typeof CHAT_LANGUAGES;
export const CHAT_LOCALES: Record<ChatLanguage, string> = {
  english: 'en',
  hindi: 'hi',
  marathi: 'mr',
  marathish: 'mr-Latn',
};

export function normalizeChatLanguage(value?: string): ChatLanguage {
  const key = value?.trim().toLowerCase() ?? '';
  return Object.hasOwn(CHAT_LANGUAGES, key) ? key as ChatLanguage : 'english';
}

export const CHAT_COPY = {
  english: {
    welcome: 'Ask about a project, compare services, or find out how to get in touch.',
    consultationWelcome: 'Tell me what you want to build, ask about services, or start a consultation request.',
    assistant: 'Portfolio assistant', secretary: 'Consultations', placeholder: 'Ask a question…', send: 'Send', language: 'Change language',
    openDetails: 'Explore details', details: 'Details', summary: 'Answer', matches: 'Related portfolio items', workspace: 'Explore the portfolio', copy: 'Copy', copied: 'Copied', close: 'Close',
    project: 'Project', service: 'Service', certificate: 'Certificate', live: 'Live demo', verify: 'Verify', contact: 'Get in touch',
    search: 'Find an item', all: 'All', highlights: 'Key points', working: 'Preparing your answer…',
    prompts: ['What do the projects do?', 'Which technologies does Ganesh use?', 'What services are available?', 'Book a consultation', 'Show services and prices', 'How can I contact Ganesh?'],
    overview: (names: string) => `These portfolio items relate to your question: ${names}. Open an item for details, examples, or a demo where available.`,
    noMatch: 'I couldn’t find a verified answer to that question. Try asking about a specific project, service, or skill.',
    contactAnswer: (name: string, phone: string, email: string) => `You can reach **${name}** at **${phone}** or **${email}**.`,
    uses: (stack: string) => `Technologies used include ${stack}.`,
    price: (value: string) => `Listed price: ${value}.`,
    issuedBy: (name: string) => `Issued by ${name}.`,
    sourceDetails: 'Portfolio description',
  },
  hindi: {
    welcome: 'किसी प्रोजेक्ट के बारे में पूछें, सेवाओं की तुलना करें या संपर्क की जानकारी लें।',
    consultationWelcome: 'अपना प्रोजेक्ट बताएँ, सेवाओं के बारे में पूछें या परामर्श का अनुरोध शुरू करें।',
    assistant: 'पोर्टफोलियो सहायक', secretary: 'परामर्श', placeholder: 'अपना सवाल लिखें…', send: 'भेजें', language: 'भाषा बदलें',
    openDetails: 'विवरण देखें', details: 'विवरण', summary: 'जवाब', matches: 'संबंधित पोर्टफोलियो आइटम', workspace: 'पोर्टफोलियो देखें', copy: 'कॉपी करें', copied: 'कॉपी हो गया', close: 'बंद करें',
    project: 'प्रोजेक्ट', service: 'सेवा', certificate: 'प्रमाणपत्र', live: 'लाइव डेमो', verify: 'सत्यापित करें', contact: 'संपर्क करें',
    search: 'नाम या तकनीक से खोजें', all: 'सभी', highlights: 'मुख्य बातें', working: 'जवाब तैयार हो रहा है…',
    prompts: ['प्रोजेक्ट किस काम आते हैं?', 'गणेश कौन-सी तकनीकें इस्तेमाल करते हैं?', 'कौन-सी सेवाएँ उपलब्ध हैं?', 'परामर्श बुक करें', 'सेवाएँ और कीमतें दिखाएँ', 'गणेश से कैसे संपर्क करें?'],
    overview: (names: string) => `आपके सवाल से ये पोर्टफोलियो आइटम जुड़े हैं: ${names}। उपलब्ध विवरण, उदाहरण या डेमो देखने के लिए किसी आइटम को खोलें।`,
    noMatch: 'इस सवाल का सत्यापित जवाब नहीं मिला। किसी खास प्रोजेक्ट, सेवा या तकनीक के बारे में पूछें।',
    contactAnswer: (name: string, phone: string, email: string) => `आप **${name}** से **${phone}** या **${email}** पर संपर्क कर सकते हैं।`,
    uses: (stack: string) => `इसमें ${stack} जैसी तकनीकों का इस्तेमाल हुआ है।`,
    price: (value: string) => `दर्ज कीमत: ${value}।`,
    issuedBy: (name: string) => `यह प्रमाणपत्र ${name} ने जारी किया है।`,
    sourceDetails: 'पोर्टफोलियो का मूल विवरण',
  },
  marathi: {
    welcome: 'एखाद्या प्रोजेक्टबद्दल विचारा, सेवांची तुलना करा किंवा संपर्काची माहिती घ्या.',
    consultationWelcome: 'तुम्हाला काय बनवायचे आहे ते सांगा, सेवांबद्दल विचारा किंवा सल्लामसलतीची विनंती सुरू करा.',
    assistant: 'पोर्टफोलिओ सहाय्यक', secretary: 'सल्लामसलत', placeholder: 'तुमचा प्रश्न लिहा…', send: 'पाठवा', language: 'भाषा बदला',
    openDetails: 'सविस्तर पाहा', details: 'तपशील', summary: 'उत्तर', matches: 'संबंधित पोर्टफोलिओ नोंदी', workspace: 'पोर्टफोलिओ पाहा', copy: 'कॉपी करा', copied: 'कॉपी झाले', close: 'बंद करा',
    project: 'प्रोजेक्ट', service: 'सेवा', certificate: 'प्रमाणपत्र', live: 'लाईव्ह डेमो', verify: 'पडताळा', contact: 'संपर्क साधा',
    search: 'नाव किंवा तंत्रज्ञान शोधा', all: 'सर्व', highlights: 'महत्त्वाचे मुद्दे', working: 'उत्तर तयार करत आहे…',
    prompts: ['प्रोजेक्ट नेमके काय करतात?', 'गणेश कोणते तंत्रज्ञान वापरतात?', 'कोणत्या सेवा उपलब्ध आहेत?', 'सल्लामसलत बुक करा', 'सेवा आणि किंमती दाखवा', 'गणेश यांच्याशी संपर्क कसा साधू?'],
    overview: (names: string) => `तुमच्या प्रश्नाशी या पोर्टफोलिओ नोंदी संबंधित आहेत: ${names}. उपलब्ध तपशील, उदाहरणे किंवा डेमो पाहण्यासाठी नोंद उघडा.`,
    noMatch: 'या प्रश्नाचे पडताळलेले उत्तर सापडले नाही. एखाद्या विशिष्ट प्रोजेक्ट, सेवा किंवा तंत्रज्ञानाबद्दल विचारा.',
    contactAnswer: (name: string, phone: string, email: string) => `**${name}** यांच्याशी **${phone}** किंवा **${email}** वर संपर्क साधता येईल.`,
    uses: (stack: string) => `यामध्ये ${stack} हे तंत्रज्ञान वापरले आहे.`,
    price: (value: string) => `नोंदवलेली किंमत: ${value}.`,
    issuedBy: (name: string) => `हे प्रमाणपत्र ${name} यांनी दिले आहे.`,
    sourceDetails: 'पोर्टफोलिओमधील मूळ वर्णन',
  },
  marathish: {
    welcome: 'Project baddal vichara, services compare kara, kiwa contact mahiti ghya.',
    consultationWelcome: 'Tumhala kay banvayche aahe te sanga, services baddal vichara kiwa consultation request suru kara.',
    assistant: 'Portfolio assistant', secretary: 'Consultation', placeholder: 'Tumcha prashna liha…', send: 'Pathva', language: 'Bhasha badla',
    openDetails: 'Savistar paha', details: 'Tapshil', summary: 'Uttar', matches: 'Sambandhit portfolio items', workspace: 'Portfolio paha', copy: 'Copy kara', copied: 'Copy zale', close: 'Band kara',
    project: 'Project', service: 'Service', certificate: 'Certificate', live: 'Live demo', verify: 'Padatala', contact: 'Sampark sadha',
    search: 'Nav kiwa technology shodha', all: 'Sarva', highlights: 'Mahatvache mudde', working: 'Uttar tayar karat aahe…',
    prompts: ['Projects nemke kay kartat?', 'Ganesh konte technology vapartat?', 'Kontya services uplabdha aahet?', 'Consultation book kara', 'Services ani prices dakhva', 'Ganesh yanchyashi sampark kasa sadhu?'],
    overview: (names: string) => `Tumchya prashnashi he portfolio items sambandhit aahet: ${names}. Tapshil, udaharane kiwa demo uplabdha asel tar item ughadun paha.`,
    noMatch: 'Ya prashnache padatallele uttar sapadle nahi. Ekadya project, service kiwa skill baddal vichara.',
    contactAnswer: (name: string, phone: string, email: string) => `**${name}** yanchyashi **${phone}** kiwa **${email}** var sampark sadhu shakta.`,
    uses: (stack: string) => `Yamadhe ${stack} he technology vaparle aahe.`,
    price: (value: string) => `Nondavleli kimmat: ${value}.`,
    issuedBy: (name: string) => `He certificate ${name} yanni dile aahe.`,
    sourceDetails: 'Portfolio madhil mul description',
  },
};

export const BOOKING_COPY = {
  english: {
    confirm: 'Confirm booking', cancel: 'Cancel booking', edit: 'Edit details', reviewButton: 'Review request', optional: 'optional',
    cancelled: 'Booking cancelled. What else can I help with?',
    detailsPrompt: 'Share your name, email, and preferred date and time together. You can also add your phone number and what you want to discuss.',
    timeHint: 'Include your time zone, for example Tuesday at 3 PM IST.',
    review: 'Review your details, then confirm the booking.',
    submitted: 'Your consultation request was submitted. Ganesh will get back to you using the email you provided.',
    failed: 'The request could not be submitted. Try confirming again or cancel the booking.',
    fields: ['Service', 'Name', 'Email', 'Phone', 'Discussion', 'Preferred date and time'],
  },
  hindi: {
    confirm: 'बुकिंग की पुष्टि करें', cancel: 'बुकिंग रद्द करें', edit: 'जानकारी बदलें', reviewButton: 'अनुरोध जाँचें', optional: 'वैकल्पिक',
    cancelled: 'बुकिंग रद्द कर दी गई। मैं और किस काम में मदद कर सकता हूँ?',
    detailsPrompt: 'अपना नाम, ईमेल और पसंदीदा तारीख व समय एक साथ लिखें। चाहें तो फ़ोन नंबर और चर्चा का विषय भी जोड़ें।',
    timeHint: 'समय क्षेत्र भी लिखें, जैसे मंगलवार दोपहर 3 बजे IST।',
    review: 'अपनी जानकारी जाँचें और बुकिंग की पुष्टि करें।',
    submitted: 'आपका परामर्श अनुरोध भेज दिया गया है। गणेश आपके दिए हुए ईमेल पर संपर्क करेंगे।',
    failed: 'अनुरोध भेजा नहीं जा सका। फिर से पुष्टि करें या बुकिंग रद्द करें।',
    fields: ['सेवा', 'नाम', 'ईमेल', 'फ़ोन', 'विषय', 'पसंदीदा तारीख और समय'],
  },
  marathi: {
    confirm: 'बुकिंग निश्चित करा', cancel: 'बुकिंग रद्द करा', edit: 'तपशील बदला', reviewButton: 'विनंती तपासा', optional: 'ऐच्छिक',
    cancelled: 'बुकिंग रद्द केली. आणखी कशात मदत करू?',
    detailsPrompt: 'तुमचे नाव, ईमेल आणि सोयीची तारीख व वेळ एकाच वेळी द्या. हवे असल्यास फोन नंबर आणि चर्चेचा विषयही लिहा.',
    timeHint: 'वेळेचे क्षेत्रही लिहा, उदा. मंगळवारी दुपारी ३ वाजता IST.',
    review: 'तपशील तपासा आणि बुकिंग निश्चित करा.',
    submitted: 'तुमची सल्लामसलतीची विनंती पाठवली आहे. गणेश तुम्ही दिलेल्या ईमेलवर संपर्क साधतील.',
    failed: 'विनंती पाठवता आली नाही. पुन्हा निश्चित करा किंवा बुकिंग रद्द करा.',
    fields: ['सेवा', 'नाव', 'ईमेल', 'फोन', 'चर्चेचा विषय', 'सोयीची तारीख आणि वेळ'],
  },
  marathish: {
    confirm: 'Booking confirm kara', cancel: 'Booking radd kara', edit: 'Tapshil badla', reviewButton: 'Request tapasa', optional: 'optional',
    cancelled: 'Booking radd keli. Aankhi kashat madat karu?',
    detailsPrompt: 'Tumche nav, email ani soyichi tarikh va vel ekatra dya. Hava asel tar phone number ani charcha kashabaddal aahe te pan liha.',
    timeHint: 'Time zone pan liha, uda. Mangalvari dupari 3 vajta IST.',
    review: 'Tapshil tapasa ani booking confirm kara.',
    submitted: 'Tumchi consultation request pathavli aahe. Ganesh tumhi dilelya email var sampark sadhtil.',
    failed: 'Request pathavta aali nahi. Punha confirm kara kiwa booking radd kara.',
    fields: ['Service', 'Nav', 'Email', 'Phone', 'Charcha', 'Soyichi tarikh ani vel'],
  },
};

export const VISUAL_COPY = {
  english: { preview: 'Preview', code: 'Code', download: 'Download', retry: 'Retry', failed: 'The preview could not load.', empty: 'No items match this view.', requestFailed: 'I couldn’t answer that just now. Please try again.' },
  hindi: { preview: 'पूर्वावलोकन', code: 'कोड', download: 'डाउनलोड', retry: 'फिर कोशिश करें', failed: 'पूर्वावलोकन लोड नहीं हो सका।', empty: 'इस दृश्य में कोई मिलती-जुलती जानकारी नहीं है।', requestFailed: 'अभी जवाब नहीं दे सका। कृपया फिर कोशिश करें।' },
  marathi: { preview: 'पूर्वदृश्य', code: 'कोड', download: 'डाउनलोड', retry: 'पुन्हा प्रयत्न करा', failed: 'पूर्वदृश्य लोड झाले नाही.', empty: 'या दृश्याशी जुळणाऱ्या नोंदी नाहीत.', requestFailed: 'आत्ता उत्तर देता आले नाही. कृपया पुन्हा प्रयत्न करा.' },
  marathish: { preview: 'Preview', code: 'Code', download: 'Download', retry: 'Punha prayatna kara', failed: 'Preview load zale nahi.', empty: 'Ya view madhe julnare items nahit.', requestFailed: 'Aatta uttar deta aale nahi. Punha prayatna kara.' },
};
