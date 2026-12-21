const ENGLISH = {
  signs: ['Mesham', 'Rishabam', 'Mithunam', 'Kadagam', 'Simmam', 'Kanni', 'Thulam', 'Viruchigam', 'Dhanusu', 'Magaram', 'Kumbam', 'Meenam'],
  planets: { Lag: 'Lag', Sun: 'Sun', Moo: 'Moo', Mar: 'Mar', Mer: 'Mer', Jup: 'Jup', Ven: 'Ven', Sat: 'Sat', Rah: 'Rah', Ket: 'Ket', Man: 'Man' },
  selectedRasi: 'Selected Rasi',
  clearChart: 'Clear chart',
  tapToToggle: 'Select a box, then toggle planets below',
  planetsIn: 'Planets in',
};

const DEVANAGARI = {
  signs: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
  planets: { Lag: 'ल', Sun: 'सू', Moo: 'चं', Mar: 'मं', Mer: 'बु', Jup: 'गु', Ven: 'शु', Sat: 'श', Rah: 'रा', Ket: 'के', Man: 'मा' },
  selectedRasi: 'चयनित राशि',
  clearChart: 'कुंडली साफ़ करें',
  tapToToggle: 'नीचे ग्रह चुनने के लिए खाने पर टैप करें',
  planetsIn: 'ग्रह',
};

const BENGALI = {
  signs: ['মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'],
  planets: { Lag: 'ল', Sun: 'সূ', Moo: 'চং', Mar: 'মং', Mer: 'বু', Jup: 'গু', Ven: 'শু', Sat: 'শ', Rah: 'রা', Ket: 'কে', Man: 'মা' },
  selectedRasi: 'নির্বাচিত রাশি',
  clearChart: 'ছক মুছুন',
  tapToToggle: 'নিচে গ্রহ বাছতে ঘরে ট্যাপ করুন',
  planetsIn: 'গ্রহ',
};

const TELUGU = {
  signs: ['మేషం', 'వృషభం', 'మిథునం', 'కర్కాటకం', 'సింహం', 'కన్య', 'తుల', 'వృశ్చికం', 'ధనుస్సు', 'మకరం', 'కుంభం', 'మీనం'],
  planets: { Lag: 'ల', Sun: 'సూ', Moo: 'చం', Mar: 'కు', Mer: 'బు', Jup: 'గు', Ven: 'శు', Sat: 'శ', Rah: 'రా', Ket: 'కే', Man: 'మా' },
  selectedRasi: 'ఎంచుకున్న రాశి',
  clearChart: 'చార్ట్‌ను క్లియర్ చేయండి',
  tapToToggle: 'గ్రహాలను ఎంచుకోవడానికి కింద పెట్టెను నొక్కండి',
  planetsIn: 'గ్రహాలు',
};

const KANNADA = {
  signs: ['ಮೇಷ', 'ವೃಷಭ', 'ಮಿಥುನ', 'ಕರ್ಕಾಟಕ', 'ಸಿಂಹ', 'ಕನ್ಯಾ', 'ತುಲಾ', 'ವೃಶ್ಚಿಕ', 'ಧನು', 'ಮಕರ', 'ಕುಂಭ', 'ಮೀನ'],
  planets: { Lag: 'ಲ', Sun: 'ಸೂ', Moo: 'ಚಂ', Mar: 'ಕು', Mer: 'ಬು', Jup: 'ಗು', Ven: 'ಶು', Sat: 'ಶ', Rah: 'ರಾ', Ket: 'ಕೆ', Man: 'ಮಾ' },
  selectedRasi: 'ಆಯ್ದ ರಾಶಿ',
  clearChart: 'ಚಕ್ರ ತೆರವುಗೊಳಿಸಿ',
  tapToToggle: 'ಗ್ರಹಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಲು ಕೆಳಗಿನ ಕೋಶವನ್ನು ಒತ್ತಿ',
  planetsIn: 'ಗ್ರಹಗಳು',
};

const MALAYALAM = {
  signs: ['മേടം', 'ഇടവം', 'മിഥുനം', 'കർക്കടകം', 'ചിങ്ങം', 'കന്നി', 'തുലാം', 'വൃശ്ചികം', 'ധനു', 'മകരം', 'കുംഭം', 'മീനം'],
  planets: { Lag: 'ല', Sun: 'സൂ', Moo: 'ചം', Mar: 'ചൊ', Mer: 'ബു', Jup: 'ഗു', Ven: 'ശു', Sat: 'ശ', Rah: 'രാ', Ket: 'കേ', Man: 'മാ' },
  selectedRasi: 'തിരഞ്ഞെടുത്ത രാശി',
  clearChart: 'ചാർട്ട് മായ്ക്കുക',
  tapToToggle: 'ഗ്രഹങ്ങൾ തിരഞ്ഞെടുക്കാൻ താഴെയുള്ള സെൽ തൊടുക',
  planetsIn: 'ഗ്രഹങ്ങൾ',
};

const TAMIL = {
  signs: ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'],
  planets: { Lag: 'ல', Sun: 'சூ', Moo: 'சந்', Mar: 'செ', Mer: 'பு', Jup: 'கு', Ven: 'சு', Sat: 'ச', Rah: 'ரா', Ket: 'கே', Man: 'மா' },
  selectedRasi: 'தேர்ந்தெடுத்த ராசி',
  clearChart: 'கட்டத்தை அழி',
  tapToToggle: 'கீழே கிரகங்களைத் தேர்ந்தெடுக்க கட்டத்தைத் தொடவும்',
  planetsIn: 'கிரகங்கள்',
};

const GUJARATI = {
  signs: ['મેષ', 'વૃષભ', 'મિથુન', 'કર્ક', 'સિંહ', 'કન્યા', 'તુલા', 'વૃશ્ચિક', 'ધન', 'મકર', 'કુંભ', 'મીન'],
  planets: { Lag: 'લ', Sun: 'સૂ', Moo: 'ચં', Mar: 'મં', Mer: 'બુ', Jup: 'ગુ', Ven: 'શુ', Sat: 'શ', Rah: 'રા', Ket: 'કે', Man: 'મા' },
  selectedRasi: 'પસંદ કરેલી રાશિ',
  clearChart: 'કુંડળી સાફ કરો',
  tapToToggle: 'ગ્રહો પસંદ કરવા નીચેના ખાનાને દબાવો',
  planetsIn: 'ગ્રહો',
};

const PUNJABI = {
  signs: ['ਮੇਖ', 'ਬ੍ਰਿਖ', 'ਮਿਥੁਨ', 'ਕਰਕ', 'ਸਿੰਘ', 'ਕੰਨਿਆ', 'ਤੁਲਾ', 'ਬ੍ਰਿਸ਼ਚਕ', 'ਧਨੁ', 'ਮਕਰ', 'ਕੁੰਭ', 'ਮੀਨ'],
  planets: { Lag: 'ਲ', Sun: 'ਸੂ', Moo: 'ਚੰ', Mar: 'ਮੰ', Mer: 'ਬੁ', Jup: 'ਗੁ', Ven: 'ਸ਼ੁ', Sat: 'ਸ਼', Rah: 'ਰਾ', Ket: 'ਕੇ', Man: 'ਮਾ' },
  selectedRasi: 'ਚੁਣੀ ਹੋਈ ਰਾਸ਼ੀ',
  clearChart: 'ਕੁੰਡਲੀ ਸਾਫ਼ ਕਰੋ',
  tapToToggle: 'ਗ੍ਰਹਿ ਚੁਣਨ ਲਈ ਹੇਠਾਂ ਖਾਨੇ ਨੂੰ ਛੂਹੋ',
  planetsIn: 'ਗ੍ਰਹਿ',
};

const ODIA = {
  signs: ['ମେଷ', 'ବୃଷ', 'ମିଥୁନ', 'କର୍କଟ', 'ସିଂହ', 'କନ୍ୟା', 'ତୁଳା', 'ବିଛା', 'ଧନୁ', 'ମକର', 'କୁମ୍ଭ', 'ମୀନ'],
  planets: { Lag: 'ଲ', Sun: 'ସୂ', Moo: 'ଚଂ', Mar: 'ମଂ', Mer: 'ବୁ', Jup: 'ଗୁ', Ven: 'ଶୁ', Sat: 'ଶ', Rah: 'ରା', Ket: 'କେ', Man: 'ମା' },
  selectedRasi: 'ଚୟନିତ ରାଶି',
  clearChart: 'ଚାର୍ଟ ସଫା କରନ୍ତୁ',
  tapToToggle: 'ଗ୍ରହ ବାଛିବାକୁ ତଳ ଘରକୁ ଛୁଅନ୍ତୁ',
  planetsIn: 'ଗ୍ରହ',
};

const ASSAMESE = {
  signs: ['মেষ', 'বৃষ', 'মিথুন', 'কৰ্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকৰ', 'কুম্ভ', 'মীন'],
  planets: { Lag: 'ল', Sun: 'সূ', Moo: 'চং', Mar: 'মং', Mer: 'বু', Jup: 'গু', Ven: 'শু', Sat: 'শ', Rah: 'ৰা', Ket: 'কে', Man: 'মা' },
  selectedRasi: 'নিৰ্বাচিত ৰাশি',
  clearChart: 'চাৰ্ট পৰিষ্কাৰ কৰক',
  tapToToggle: 'গ্ৰহ বাছিবলৈ তলৰ ঘৰটো স্পৰ্শ কৰক',
  planetsIn: 'গ্ৰহ',
};

const URDU = {
  signs: ['حمل', 'ثور', 'جوزا', 'سرطان', 'اسد', 'سنبلہ', 'میزان', 'عقرب', 'قوس', 'جدی', 'دلو', 'حوت'],
  planets: { Lag: 'طالع', Sun: 'شمس', Moo: 'قمر', Mar: 'مریخ', Mer: 'عطارد', Jup: 'مشتری', Ven: 'زہرہ', Sat: 'زحل', Rah: 'راہو', Ket: 'کیتو', Man: 'ماندی' },
  selectedRasi: 'منتخب برج',
  clearChart: 'زائچہ صاف کریں',
  tapToToggle: 'سیارے منتخب کرنے کے لیے نیچے خانے کو چھوئیں',
  planetsIn: 'سیارے',
};

const CHART_LABELS_BY_LANGUAGE = {
  en: ENGLISH,
  ta: TAMIL,
  hi: DEVANAGARI,
  mr: DEVANAGARI,
  sa: DEVANAGARI,
  mai: DEVANAGARI,
  ne: DEVANAGARI,
  doi: DEVANAGARI,
  brx: DEVANAGARI,
  kok: DEVANAGARI,
  te: TELUGU,
  kn: KANNADA,
  ml: MALAYALAM,
  bn: BENGALI,
  as: ASSAMESE,
  sd: DEVANAGARI,
  gu: GUJARATI,
  pa: PUNJABI,
  or: ODIA,
  ur: URDU,
  ks: URDU,
};

export function getChartLabelsForLanguage(code = 'en') {
  return CHART_LABELS_BY_LANGUAGE[code] || ENGLISH;
}
