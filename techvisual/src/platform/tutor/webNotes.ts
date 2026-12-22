import type { CourseNote } from './courseNotes';

// These examples use syntax that runs in both courses. Even when the
// explanation is the same, the practice step can be different.
type SharedNote = Omit<CourseNote, 'unit'> & { javascript: string; typescript: string };

const shared: SharedNote[] = [
  {
    id: 'variable', javascript: 'start-1', typescript: 'start-1',
    terms: ['variable', 'variables', 'let', 'వేరియబుల్', 'లెట్', 'वेरिएबल', 'वैरिएबल'],
    answers: {
      en: 'A variable is a name you use to find a value again. At a ticket counter, let waiting = 2 means two people are waiting. When someone joins, waiting = waiting + 1 reads 2, adds 1 and gives the same name the new value 3.',
      te: 'ఒక విలువను మళ్లీ వాడుకోవడానికి దానికి పెట్టే పేరే వేరియబుల్. టికెట్ కౌంటర్ దగ్గర ఇద్దరు వేచి ఉంటే let waiting = 2 అని రాస్తాం. ఇంకొకరు వస్తే waiting = waiting + 1 అని రాయండి. ఇప్పుడు waiting విలువ 3.',
      hi: 'किसी मान को दोबारा इस्तेमाल करने के लिए उसे जो नाम देते हैं उसे वेरिएबल कहते हैं। टिकट काउंटर पर दो लोग खड़े हैं तो लिखें let waiting = 2। एक और व्यक्ति आए तो waiting = waiting + 1 पुराने मान 2 में 1 जोड़ता है। अब waiting का मान 3 है।',
      'te-Latn': 'Oka value ni malli vadukodaniki daaniki pette pere variable. Ticket counter daggara iddaru wait chestunte let waiting = 2 ani rastham. Inkokaru vasthe waiting = waiting + 1 ani rayandi. Ippudu waiting value 3.',
    },
  },
  {
    id: 'print', javascript: 'first-instructions', typescript: 'first-instructions',
    terms: ['print', 'printing', 'output', 'console', 'console log', 'log', 'ప్రింట్', 'అవుట్‌పుట్', 'प्रिंट', 'आउटपुट', 'कंसोल'],
    answers: {
      en: 'Use console.log to see a value in the console, where the program shows messages. Try const desk = 4 and then console.log(desk). You see 4, the pickup desk number. With console.log("desk") you see the word desk because quotes mark text.',
      te: 'ప్రోగ్రామ్ చూపించే మెసేజ్‌లు కన్సోల్‌లో కనిపిస్తాయి. పార్సెల్ ఎక్కడ తీసుకోవాలో చూడటానికి const desk = 4 అని రాసి తర్వాతి లైన్‌లో console.log(desk) అని రాయండి. 4 కనిపిస్తుంది. console.log("desk") అని కోట్స్ పెడితే desk అనే మాట కనిపిస్తుంది.',
      hi: 'प्रोग्राम के संदेश देखने की जगह को कंसोल कहते हैं। पार्सल किस काउंटर से लेना है यह देखने के लिए const desk = 4 और अगली लाइन पर console.log(desk) लिखें। आपको 4 दिखेगा। console.log("desk") में कोट्स हैं इसलिए शब्द desk दिखेगा।',
      'te-Latn': 'Program messages kanipinche chotuni console antam. Parcel ye counter lo teesukovalo chudataniki const desk = 4 ani raasi next line lo console.log(desk) rayandi. 4 kanipistundi. console.log("desk") ani quotes pedithe desk ane padam kanipistundi.',
    },
  },
  {
    id: 'input', javascript: 'first-input', typescript: 'first-input',
    terms: ['input', 'read input', 'user input', 'process argv', 'ఇన్‌పుట్', 'ఇన్పుట్', 'इनपुट'],
    answers: {
      en: 'Input is information you give a program. When you run a file with Node, you can add a pickup location after the file name. In node meet.js "Gate 2", process.argv[2] reads the text Gate 2. The browser exercise uses sample input so you can try it without installing Node.',
      te: 'ప్రోగ్రామ్‌కి మనం ఇచ్చే సమాచారమే ఇన్‌పుట్. Node తో ఫైల్ నడిపేటప్పుడు ఫైల్ పేరు తర్వాత ఎక్కడ కలవాలో రాయొచ్చు. node meet.js "Gate 2" అని ఇస్తే process.argv[2] దగ్గర Gate 2 వస్తుంది. ఇక్కడ ప్రాక్టీస్‌కి శాంపిల్ ఇన్‌పుట్ ఉంది కాబట్టి Node ఇన్‌స్టాల్ చేయక్కర్లేదు.',
      hi: 'प्रोग्राम को दी गई जानकारी इनपुट है। Node में फ़ाइल चलाते समय उसके नाम के बाद मिलने की जगह लिख सकते हैं। node meet.js "Gate 2" में process.argv[2] से Gate 2 मिलता है। यहाँ अभ्यास के लिए नमूना इनपुट दिया है, इसलिए Node इंस्टॉल किए बिना भी आज़मा सकते हैं।',
      'te-Latn': 'Program ki manam icche information ni input antam. Node tho file run chesetappudu file peru tarvata ekkada kalavalo rayachu. node meet.js "Gate 2" ani isthe process.argv[2] daggara Gate 2 vastundi. Ikkada sample input undi kabatti Node install cheyakunda practice cheyachu.',
    },
  },
  {
    id: 'comments', javascript: 'first-comments', typescript: 'first-comments',
    terms: ['comment', 'comments', 'single line comment', 'block comment', 'కామెంట్', 'కామెంట్స్', 'कमेंट', 'टिप्पणी'],
    answers: {
      en: 'A comment is a note for someone reading the code. Outside quotes, // starts a note that ends with the line. In const fee = 12; // weekend price the fee is 12. The words weekend price never appear on the ticket just because you wrote the comment.',
      te: 'కోడ్ చదివేవాళ్ల కోసం రాసే నోట్‌ని కామెంట్ అంటాం. కోట్స్ బయట // పెడితే అక్కడి నుంచి ఆ లైన్ చివరి వరకు కామెంట్ అవుతుంది. const fee = 12; // weekend price అని రాస్తే టికెట్ ధర 12. కామెంట్‌లో ఉన్న weekend price టికెట్ మీద ప్రింట్ అవ్వదు.',
      hi: 'कमेंट कोड पढ़ने वालों के लिए एक नोट है। कोट्स के बाहर // लगाने से उस लाइन का बाकी हिस्सा कमेंट हो जाता है। const fee = 12; // weekend price में टिकट की कीमत 12 है। कमेंट में लिखे शब्द weekend price टिकट पर नहीं छपते।',
      'te-Latn': 'Code chadive valla kosam raase note ni comment antam. Quotes bayata // pedithe akkadi nunchi aa line chivari varaku comment avutundi. const fee = 12; // weekend price ani rasthe ticket price 12. Comment lo unna weekend price ticket meeda print avvadu.',
    },
  },
  {
    id: 'string', javascript: 'string-positions', typescript: 'strings',
    terms: ['string', 'strings', 'text', 'స్ట్రింగ్', 'స్ట్రింగ్స్', 'టెక్స్ట్', 'स्ट्रिंग', 'टेक्स्ट'],
    answers: {
      en: 'A string is text, even when it contains only digits. Write a locker code as "007" to keep both zeros. The number 7 loses those zeros. In "007".length the answer is 3 because the code has three digits.',
      te: 'స్ట్రింగ్ అంటే టెక్స్ట్. అంకెలే ఉన్నా కోట్స్‌లో రాస్తే టెక్స్ట్‌గానే ఉంటాయి. లాకర్ కోడ్ "007" అని రాస్తే ముందు రెండు సున్నాలు అలాగే ఉంటాయి. నంబర్ 7 అని రాస్తే అవి పోతాయి. "007".length చూస్తే 3 వస్తుంది.',
      hi: 'स्ट्रिंग का मतलब टेक्स्ट है। सिर्फ़ अंक भी कोट्स में लिखें तो वे टेक्स्ट हैं। लॉकर का कोड "007" लिखने से आगे के दोनों शून्य बने रहते हैं। संख्या 7 लिखने से वे खो जाते हैं। "007".length का जवाब 3 है।',
      'te-Latn': 'String ante text. Ankelu maatrame unna quotes lo rasthe avi text gaane untayi. Locker code "007" ani rasthe mundu rendu sunnalu alage untayi. Number 7 ani rasthe avi pothayi. "007".length chusthe 3 vastundi.',
    },
  },
  {
    id: 'if', javascript: 'start-2', typescript: 'conditions',
    terms: ['if', 'else', 'if else', 'else if', 'condition', 'conditions', 'ఇఫ్', 'ఎల్స్', 'షరతు', 'इफ', 'शर्त'],
    answers: {
      en: 'An if checks a rule and runs the code inside its braces when the rule is true. An else gives the other choice. For example, if the bill reaches 50, delivery is free. In if (total >= 50) { console.log("Free"); } else { console.log("Pay"); } only one message appears. A total of 50 qualifies because >= includes equality.',
      te: 'if లో పెట్టిన షరతు సరిపోతే దాని పక్కన ఉన్న { } లోని కోడ్ నడుస్తుంది. సరిపోకపోతే else లోది నడుస్తుంది. 50 నుంచి డెలివరీ ఫ్రీ అయితే if (total >= 50) { console.log("Free"); } else { console.log("Pay"); } అని రాస్తాం. సరిగ్గా 50 అయినా >= వల్ల ఫ్రీ డెలివరీ వస్తుంది.',
      hi: 'if में लिखी शर्त सही हो तो उसके बाद वाले { } का कोड चलता है। शर्त गलत हो तो else वाला कोड चलता है। 50 से डिलीवरी मुफ़्त है तो लिखें if (total >= 50) { console.log("Free"); } else { console.log("Pay"); }। ठीक 50 पर भी डिलीवरी मुफ़्त है क्योंकि >= में बराबर होना भी शामिल है।',
      'te-Latn': 'if lo pettina condition nijam ayithe daani pakkana unna { } lo code run avutundi. Ledante else lo code run avutundi. 50 nunchi free delivery ante if (total >= 50) { console.log("Free"); } else { console.log("Pay"); } ani rastham. Exact ga 50 ayina >= valla free delivery vastundi.',
    },
  },
  {
    id: 'loop', javascript: 'start-3', typescript: 'start-4',
    terms: ['loop', 'loops', 'for', 'for loop', 'for of', 'while', 'while loop', 'లూప్', 'లూప్స్', 'लूप'],
    answers: {
      en: 'A loop repeats a set of instructions. For example, for (const boxes of [2, 4, 1]) { console.log(boxes); } reads the deliveries one at a time. It prints 2, then 4, then 1. The loop stops when it has visited every delivery.',
      te: 'ఒకే పనిని మళ్లీ మళ్లీ చేయడానికి లూప్ వాడతాం. మూడు డెలివరీల్లో ఎన్ని బాక్సులు వచ్చాయో చూపించడానికి for (const boxes of [2, 4, 1]) { console.log(boxes); } అని రాయండి. ముందు 2, తర్వాత 4, చివరికి 1 కనిపిస్తాయి. అన్ని డెలివరీలు చూసేశాక లూప్ ఆగుతుంది.',
      hi: 'लूप एक काम को बार-बार करता है। तीन डिलीवरी में कितने डिब्बे आए यह दिखाने के लिए लिखें for (const boxes of [2, 4, 1]) { console.log(boxes); }। पहले 2, फिर 4, फिर 1 दिखेगा। सारी डिलीवरी देखने के बाद लूप रुक जाता है।',
      'te-Latn': 'Oke pani malli malli cheyadaniki loop vadutam. Moodu deliveries lo enni boxes vachayo chudataniki for (const boxes of [2, 4, 1]) { console.log(boxes); } ani rayandi. Mundu 2, taruvata 4, chivariki 1 kanipistayi. Anni deliveries chusaka loop agutundi.',
    },
  },
  {
    id: 'function', javascript: 'start-4', typescript: 'start-2',
    terms: ['function', 'functions', 'return', 'return value', 'ఫంక్షన్', 'ఫంక్షన్స్', 'ఫంక్షను', 'फ़ंक्शन', 'फंक्शन', 'रिटर्न'],
    answers: {
      en: 'A function groups instructions so you can run them again by name. Imagine a function called double that returns twice the number of boxes you give it. Calling double(3) gives back 6. You can save that result or display it with console.log(double(3)).',
      te: 'ఒక పనికి కావాల్సిన కోడ్‌కి పేరు పెట్టి మళ్లీ వాడుకోవడానికి ఫంక్షన్ పనికొస్తుంది. ఇచ్చిన బాక్సుల సంఖ్యని రెండింతలు చేసి తిరిగి ఇచ్చే ఫంక్షన్‌కి double అని పేరు పెట్టామనుకోండి. double(3) అని పిలిస్తే 6 వస్తుంది. ఆ జవాబుని దాచుకోవచ్చు లేదా console.log(double(3)) తో చూపించొచ్చు.',
      hi: 'फ़ंक्शन में किसी काम का कोड एक जगह रखते हैं ताकि उसे नाम से दोबारा चला सकें। मान लें कि double नाम का फ़ंक्शन डिब्बों की संख्या का दोगुना लौटाता है। double(3) चलाने पर 6 मिलता है। आप इस नतीजे को रख सकते हैं या console.log(double(3)) से दिखा सकते हैं।',
      'te-Latn': 'Oka paniki kaavalsina code ki peru petti malli vadukodaniki function panikostundi. Boxes enni isthe daaniki double chesi icche function ki double ani peru pettam anukundam. double(3) ani pilisthe 6 vastundi. Aa result ni daachukovachu leda console.log(double(3)) tho chupinchachu.',
    },
  },
  {
    id: 'list', javascript: 'start-5', typescript: 'start-4',
    terms: ['array', 'arrays', 'list', 'lists', 'అరే', 'అర్రే', 'లిస్ట్', 'లిస్టు', 'జాబితా', 'ऐरे', 'एरे', 'लिस्ट', 'सूची'],
    answers: {
      en: 'An array is a list of items in order. Write const cart = ["tea", "milk"] for a shopping basket. Counting starts at 0, so cart[0] gives "tea" and cart[1] gives "milk". Use cart.length to see how many items you have, here 2.',
      te: 'అరే అంటే ఐటమ్స్‌ని ఒక క్రమంలో పెట్టిన లిస్ట్. షాపింగ్‌కి ఏం కొనాలో const cart = ["tea", "milk"] అని రాసుకుందాం. లెక్క 0 దగ్గర మొదలవుతుంది కాబట్టి cart[0] అంటే "tea", cart[1] అంటే "milk". మొత్తం ఎన్ని ఉన్నాయో cart.length చూస్తే 2 వస్తుంది.',
      hi: 'ऐरे एक लिस्ट है जिसमें चीज़ें क्रम से रखी होती हैं। खरीदारी के लिए const cart = ["tea", "milk"] लिखें। गिनती 0 से शुरू होती है इसलिए cart[0] से "tea" और cart[1] से "milk" मिलता है। cart.length से पता चलता है कि कुल 2 चीज़ें हैं।',
      'te-Latn': 'Array ante items ni oka order lo pettina list. Shopping ki em konalo const cart = ["tea", "milk"] ani rasukundam. Lekka 0 nunchi modalu kabatti cart[0] ante "tea", cart[1] ante "milk". Enni unnayo cart.length chusthe 2 vastundi.',
    },
  },
  {
    id: 'list-add', javascript: 'start-5', typescript: 'start-4',
    terms: ['push', 'array push', 'append', 'add to array', 'add to list', 'పుష్', 'చేర్చడం', 'पुश', 'जोड़ना'],
    answers: {
      en: 'Use push to add an item to the end of an array. Start with const cart = ["tea"]. After cart.push("milk"), cart contains ["tea", "milk"]. The call gives back 2, the new length, so check the items with console.log(cart).',
      te: 'అరే చివర్లో ఐటమ్ చేర్చాలంటే push వాడండి. ముందుగా const cart = ["tea"] అని రాయండి. cart.push("milk") చేస్తే cart లో ["tea", "milk"] ఉంటాయి. push ఇచ్చే 2 అనేది మొత్తం ఐటమ్స్ సంఖ్య కాబట్టి ఐటమ్స్ చూడాలంటే console.log(cart) అని రాయండి.',
      hi: 'ऐरे के अंत में कुछ जोड़ने के लिए push इस्तेमाल करें। पहले const cart = ["tea"] लिखें। cart.push("milk") चलाने से cart में ["tea", "milk"] होंगे। push नई गिनती 2 लौटाता है, इसलिए चीज़ें देखने के लिए console.log(cart) लिखें।',
      'te-Latn': 'Array chivarana item add cheyalante push vadandi. Mundu const cart = ["tea"] ani rayandi. cart.push("milk") chesthe cart lo ["tea", "milk"] untayi. push icche 2 anedi kotha count kabatti items chudalante console.log(cart) rayandi.',
    },
  },
  {
    id: 'dictionary', javascript: 'start-5', typescript: 'start-3',
    terms: ['dictionary', 'dictionaries', 'dict', 'object', 'objects', 'object property', 'key value', 'ఆబ్జెక్ట్', 'డిక్షనరీ', 'ऑब्जेक्ट', 'डिक्शनरी'],
    answers: {
      en: 'An object stores information under names called keys. You can use it like a small dictionary of prices. In const prices = { tea: 20, milk: 30 }, the key tea has the value 20. Both prices.tea and prices["tea"] give 20.',
      te: 'ఆబ్జెక్ట్‌లో ఒక్కో విలువకి ఒక పేరు ఉంటుంది. ఆ పేరుని కీ అంటాం. చిన్న రేట్ల లిస్ట్‌ని డిక్షనరీలా const prices = { tea: 20, milk: 30 } అని రాయొచ్చు. టీ రేటు కోసం prices.tea అని రాసినా prices["tea"] అని రాసినా 20 వస్తుంది.',
      hi: 'ऑब्जेक्ट में हर मान को एक नाम से रखते हैं जिसे की कहते हैं। इसे दामों की छोटी डिक्शनरी की तरह इस्तेमाल कर सकते हैं। const prices = { tea: 20, milk: 30 } में tea का मान 20 है। prices.tea और prices["tea"] दोनों से 20 मिलता है।',
      'te-Latn': 'Object lo okko value ki oka peru untundi. Aa peruni key antam. Chinna price list ni dictionary la const prices = { tea: 20, milk: 30 } ani rayachu. Tea rate kosam prices.tea ani rasina prices["tea"] ani rasina 20 vastundi.',
    },
  },
  {
    id: 'list-dictionary', javascript: 'start-5', typescript: 'start-3',
    terms: ['array vs object', 'list vs dictionary', 'list vs object', 'అరే ఆబ్జెక్ట్ తేడా', 'ऐरे और ऑब्जेक्ट में अंतर'],
    answers: {
      en: 'Use an array to look something up by position and a plain object to look it up by name. With const cart = ["tea", "milk"], cart[0] tells you the first item is tea. With const prices = { tea: 20, milk: 30 }, prices.tea tells you the price is 20. Adding milk first would change the first item, but the price of tea would stay the same.',
      te: 'లిస్ట్‌లో ఎన్నో ఐటమో తెలిస్తే అరేలో వెతకొచ్చు. పేరుతో వెతకాలంటే ఆబ్జెక్ట్ వాడొచ్చు. const cart = ["tea", "milk"] అయితే cart[0] తో మొదటి ఐటమ్ "tea" అని తెలుస్తుంది. const prices = { tea: 20, milk: 30 } అయితే prices.tea తో రేటు 20 అని తెలుస్తుంది. ముందు పాలు కొన్నా టీ రేటు మారదు.',
      hi: 'जगह से ढूँढने के लिए ऐरे और नाम से ढूँढने के लिए साधारण ऑब्जेक्ट काम आता है। अगर const cart = ["tea", "milk"] हो तो cart[0] से पहली चीज़ "tea" मिलती है। अगर const prices = { tea: 20, milk: 30 } हो तो prices.tea से दाम 20 मिलता है। दूध पहले खरीदने पर पहली चीज़ बदल जाएगी लेकिन चाय का दाम वही रहेगा।',
      'te-Latn': 'List lo position batti vethakalante array, peru batti vethakalante object panikostundi. const cart = ["tea", "milk"] ayithe cart[0] tho first item "tea" ani telustundi. const prices = { tea: 20, milk: 30 } ayithe prices.tea tho rate 20 ani telustundi. Mundu milk konna tea rate maaradu.',
    },
  },
  {
    id: 'errors', javascript: 'step-debugging', typescript: 'step-debugging',
    terms: ['error', 'errors', 'error messages', 'exception', 'debugging', 'debug', 'code not running', 'ఎర్రర్', 'ఎరర్', 'తప్పు', 'డీబగ్గింగ్', 'एरर', 'गलती', 'त्रुटि'],
    answers: {
      en: 'Read the first error message and find the line it points to. Check that line and the one just above for a spelling mistake or missing quote or bracket. For example, console.log("Paid" needs a closing parenthesis, so write console.log("Paid"). Fix one thing and run again to see what changed.',
      te: 'మొదటి ఎర్రర్ మెసేజ్ చదివి అది చూపించే లైన్ చూడండి. ఆ లైన్‌లో, దాని పైన లైన్‌లో స్పెల్లింగ్ తప్పిందా, కోట్ లేదా బ్రాకెట్ మర్చిపోయారా అని చూడండి. ఉదాహరణకి console.log("Paid" చివర ఒక బ్రాకెట్ మిస్సయింది కాబట్టి console.log("Paid") అని రాయండి. ఒక తప్పు సరిచేసి మళ్లీ రన్ చేసి చూడండి.',
      hi: 'पहला एरर मैसेज पढ़ें और उसमें बताई गई लाइन देखें। उस लाइन और उससे ठीक ऊपर की लाइन में स्पेलिंग, कोट्स और ब्रैकेट जाँचें। जैसे console.log("Paid" के अंत में एक ब्रैकेट छूट गया है, तो console.log("Paid") लिखें। एक गलती सुधारकर फिर चलाएँ और देखें कि क्या बदला।',
      'te-Latn': 'Mundu first error message chadivi adi chupinche line chudandi. Aa line lo, daani paina line lo spelling thappinda, quote leda bracket miss ayinda ani chudandi. Example ki console.log("Paid" chivarana bracket miss ayindi kabatti console.log("Paid") ani rayandi. Okati fix chesi malli run cheyandi.',
    },
  },
  {
    id: 'syntax-error', javascript: 'first-comments', typescript: 'first-comments',
    terms: ['syntax', 'syntax error', 'syntaxerror', 'missing bracket', 'unexpected token', 'సింటాక్స్', 'సింటాక్స్ ఎర్రర్', 'सिंटैक्स', 'सिंटैक्स एरर'],
    answers: {
      en: 'A syntax error means the code breaks a writing rule and cannot be read as written. For example, console.log("Ready) starts a pickup message with a quote but never closes it. Write console.log("Ready") so the text ends before the closing parenthesis. If the highlighted line looks right, check the previous one too.',
      te: 'కోడ్ రాసే పద్ధతి తప్పి దాన్ని చదవలేకపోతే సింటాక్స్ ఎర్రర్ వస్తుంది. ఉదాహరణకి console.log("Ready) లో మెసేజ్ మొదట్లో కోట్ ఉంది కానీ చివర్లో లేదు. బ్రాకెట్ మూసే ముందే కోట్ పెట్టి console.log("Ready") అని రాయండి. చూపించిన లైన్ సరిగ్గానే ఉంటే పైన లైన్ కూడా చూడండి.',
      hi: 'कोड लिखने के नियम में चूक होने से उसे पढ़ना मुश्किल हो जाए तो सिंटैक्स एरर मिलता है। जैसे console.log("Ready) में संदेश के शुरू में कोट है लेकिन अंत में नहीं। ब्रैकेट से पहले कोट लगाकर console.log("Ready") लिखें। बताई गई लाइन सही लगे तो उससे पहले वाली भी देखें।',
      'te-Latn': 'Code raase rule miss ayi daanni chadavalekapothe syntax error vastundi. Example ki console.log("Ready) lo message mundu quote undi kaani chivarana ledu. Bracket close chese munde quote petti console.log("Ready") ani rayandi. Chupinchina line correct ga unte paina line kuda chudandi.',
    },
  },
  {
    id: 'name-error', javascript: 'hoisting-tdz', typescript: 'start-1',
    terms: ['referenceerror', 'reference error', 'not defined', 'cannot find name', 'undefined variable', 'name error', 'nameerror', 'case sensitive', 'రెఫరెన్స్ ఎర్రర్', 'रेफरेंस एरर'],
    answers: {
      en: 'If a name cannot be found, check its spelling, capital letters and where you created it. For example, const Total = 5 names a bill amount Total. Writing console.log(total) looks for a different name. Write console.log(Total) on the next line after const Total = 5 to see 5.',
      te: 'పేరు కనిపించలేదని వస్తే స్పెల్లింగ్, పెద్ద చిన్న అక్షరాలు, ఎక్కడ పేరు పెట్టారో చూడండి. బిల్లు కోసం const Total = 5 అని రాశారనుకోండి. console.log(total) లో చిన్న t ఉంది కాబట్టి అది వేరే పేరు. ఆ పేరుని పెట్టిన చోటే తర్వాతి లైన్‌లో console.log(Total) అని రాస్తే 5 కనిపిస్తుంది.',
      hi: 'नाम नहीं मिल रहा है तो उसकी स्पेलिंग, बड़े और छोटे अक्षर और नाम कहाँ बनाया था यह जाँचें। मान लें बिल के लिए const Total = 5 लिखा है। console.log(total) में छोटा t है इसलिए वह अलग नाम खोजता है। उसी जगह अगली लाइन में console.log(Total) लिखें तो 5 दिखेगा।',
      'te-Latn': 'Peru dorakaledani vasthe spelling, capital letters, aa peru ekkada pettaro chudandi. Bill kosam const Total = 5 ani rasaru anukundam. console.log(total) lo chinna t undi kabatti adi vere peru. Ade chota next line lo console.log(Total) ani rasthe 5 kanipistundi.',
    },
  },
  {
    id: 'break', javascript: 'loop-controls', typescript: 'start-4',
    terms: ['break', 'continue', 'break continue', 'break and continue', 'break vs continue', 'బ్రేక్', 'కంటిన్యూ', 'ब्रेक', 'कंटिन्यू'],
    answers: {
      en: 'Inside a loop, continue skips the rest of this turn and break ends the loop. Imagine checking ticket numbers 1, 2 and 3. Using continue at 2 skips the rest of the check for 2 and goes to 3. Using break at 2 means you never reach 3.',
      te: 'లూప్‌లో continue దగ్గర ఆ సారి మిగిలిన పని వదిలేసి తర్వాతి ఐటమ్‌కి వెళ్తాం. break వస్తే లూప్ అక్కడే ఆగుతుంది. టికెట్లు 1, 2, 3 చెక్ చేస్తున్నప్పుడు 2 దగ్గర continue అంటే 3 కి వెళ్తాం. అక్కడే break అంటే 3 వరకు వెళ్లం.',
      hi: 'लूप में continue इस बार का बाकी काम छोड़कर आगे बढ़ता है और break पूरा लूप रोक देता है। मान लें कि आप टिकट 1, 2 और 3 जाँच रहे हैं। 2 पर continue लगाने से उसकी बाकी जाँच छोड़कर 3 पर जाएँगे। वहीं break लगाने पर 3 तक नहीं पहुँचेंगे।',
      'te-Latn': 'Loop lo continue daggara aa turn lo migilina pani vadilesi next item ki veltham. break vasthe loop akkade agutundi. Tickets 1, 2, 3 check chestunte 2 daggara continue ante 3 ki veltham. Akkade break ante 3 varaku vellam.',
    },
  },
  {
    id: 'class', javascript: 'private-fields', typescript: 'classes',
    terms: ['class', 'classes', 'instance', 'constructor', 'new', 'క్లాస్', 'క్లాసులు', 'क्लास', 'कक्षा'],
    answers: {
      en: 'A class describes how to make objects with the same kinds of information and actions. Imagine a class called Wallet that starts each wallet with a balance of zero. Writing new Wallet() twice creates two wallets. Adding 10 to the first wallet leaves the other balance at zero.',
      te: 'ఒకే రకం వస్తువులకి ఏ వివరాలు ఉండాలో, ఏ పనులు చేయొచ్చో క్లాస్‌లో రాస్తాం. ఉదాహరణకి ప్రతి వాలెట్‌లో మొదట బ్యాలెన్స్ సున్నా ఉండేలా Wallet క్లాస్ రాశామనుకోండి. new Wallet() రెండు సార్లు రాస్తే రెండు వాలెట్లు వస్తాయి. మొదటి దాంట్లో 10 వేసినా రెండో దాంట్లో సున్నానే ఉంటుంది.',
      hi: 'क्लास में लिखते हैं कि एक जैसे ऑब्जेक्ट में कौन सी जानकारी होगी और वे क्या कर सकते हैं। मान लें कि Wallet क्लास हर नए वॉलेट में बैलेंस शून्य रखती है। new Wallet() दो बार चलाने पर दो वॉलेट बनते हैं। पहले में 10 डालने पर भी दूसरे में शून्य रहता है।',
      'te-Latn': 'Oke rakam objects lo em details undalo, em panulu cheyacho class lo rastham. Prathi wallet lo modata balance zero unde la Wallet class rasam anukundam. new Wallet() rendu saarlu rasthe rendu wallets vastayi. First daantlo 10 vesina second daantlo zero ne untundi.',
    },
  },
  {
    id: 'const', javascript: 'declarations', typescript: 'constants',
    terms: ['const', 'constant', 'constants', 'let vs const', 'const vs let', 'కాన్స్ట్', 'కాన్స్టెంట్', 'कॉन्स्ट', 'कॉन्स्टेंट'],
    answers: {
      en: 'Use const when a name should keep referring to the same value. With const fare = 20, trying fare = 25 causes an error. Use let fare = 20 if the fare can change. A const array can still gain items because adding an item keeps the same array.',
      te: 'ఒక పేరుకి మళ్లీ వేరే విలువ ఇవ్వకూడదంటే const వాడతాం. const fare = 20 అని రాసి తర్వాత fare = 25 అంటే ఎర్రర్ వస్తుంది. ఛార్జీ మారొచ్చంటే let fare = 20 అని రాయండి. const తో పెట్టిన అరేలో ఐటమ్స్ చేర్చొచ్చు, ఎందుకంటే అరే అదే ఉంటుంది.',
      hi: 'अगर एक नाम को दोबारा कोई और मान नहीं देना है तो const लिखें। const fare = 20 के बाद fare = 25 लिखने पर एरर आएगा। किराया बदलना हो तो let fare = 20 से शुरू करें। const से बने ऐरे में चीज़ें जोड़ सकते हैं क्योंकि ऐरे वही रहता है।',
      'te-Latn': 'Oka peruki malli vere value ivvakudadante const vadutam. const fare = 20 ani raasi tarvata fare = 25 ante error vastundi. Charge maarochu anukunte let fare = 20 ani rayandi. const tho pettina array lo items add cheyachu, endukante array ade untundi.',
    },
  },
  {
    id: 'promise', javascript: 'promise-chains', typescript: 'promises',
    terms: ['promise', 'promises', 'then', 'catch', 'ప్రామిస్', 'प्रॉमिस', 'प्रोमिस'],
    answers: {
      en: 'A promise represents a result you may get later. Imagine asking a cinema how many seats are free. While the answer is pending, other work can continue. Use .then() to handle a result such as 7 and .catch() to handle a failure such as a lost connection.',
      te: 'తర్వాత వచ్చే అవకాశం ఉన్న రిజల్ట్‌ని ప్రామిస్‌తో సూచిస్తాం. థియేటర్‌లో ఎన్ని సీట్లు ఖాళీగా ఉన్నాయో అడిగామనుకోండి. జవాబు వచ్చేలోపు వేరే పనులు చేసుకోవచ్చు. 7 అని జవాబు వస్తే ఏం చేయాలో .then() లో, కనెక్షన్ పోయి పని ఆగితే ఏం చేయాలో .catch() లో రాయొచ్చు.',
      hi: 'प्रॉमिस उस नतीजे को दिखाता है जो बाद में मिल सकता है। मान लें आपने सिनेमा हॉल से पूछा कि कितनी सीटें खाली हैं। जवाब आने तक दूसरे काम चल सकते हैं। 7 सीटें मिलने पर क्या करना है यह .then() में और कनेक्शन टूटने पर क्या करना है यह .catch() में लिख सकते हैं।',
      'te-Latn': 'Tarvata raavachu anukunna result ni promise tho suchistham. Theatre lo enni seats khaali unnayo adigam anukundam. Answer vacchelopu vere panulu chesukovachu. 7 ani vasthe em cheyalo .then() lo, connection poyi pani aagithe em cheyalo .catch() lo rayachu.',
    },
  },
  {
    id: 'async', javascript: 'fetch-response', typescript: 'promises',
    terms: ['async', 'await', 'async await', 'async function', 'asynchronous', 'అసింక్', 'అవెయిట్', 'एसिंक', 'असिंक', 'अवेट'],
    answers: {
      en: 'An async function gives back a promise, a result that can arrive later. Inside it, await pauses that function until the result is ready or the work fails. For example, const seats = await checkSeats() waits for a seat count before you subtract a booking. The rest of the page can still respond to clicks while you wait.',
      te: 'async ఫంక్షన్ ఇచ్చే ప్రామిస్ అంటే రిజల్ట్ తర్వాత రావొచ్చు. అందులో await పెడితే జవాబు వచ్చేదాకా లేదా పని ఫెయిల్ అయ్యేదాకా ఆ ఫంక్షన్ అక్కడ ఆగుతుంది. const seats = await checkSeats() తో ఖాళీ సీట్ల లెక్క వచ్చాకే బుక్ చేసిన సీట్లు తీసేయొచ్చు. ఈలోపు పేజీలో వేరే బటన్లు పని చేయొచ్చు.',
      hi: 'async फ़ंक्शन प्रॉमिस लौटाता है यानी नतीजा बाद में आ सकता है। उसमें await उस फ़ंक्शन को नतीजा आने या काम विफल होने तक रोकता है। जैसे const seats = await checkSeats() से खाली सीटों की गिनती मिलने पर ही बुक की गई सीटें घटाएँगे। इस बीच पेज पर दूसरे बटन काम कर सकते हैं।',
      'te-Latn': 'async function icche promise ante result tarvata raavachu. Andulo await pedithe answer vacchedaaka leda pani fail ayyedaaka aa function akkada aagutundi. const seats = await checkSeats() tho khaali seats count vacchake booking ni teeseyochu. Eelopu page lo vere buttons pani cheyachu.',
    },
  },
  {
    id: 'conversion', javascript: 'numeric-input', typescript: 'conversion',
    terms: ['conversion', 'type conversion', 'number', 'cast', 'casting', 'text to number', 'string to number', 'టైప్ కన్వర్షన్', 'నంబర్', 'टाइप कन्वर्ज़न', 'नंबर'],
    answers: {
      en: 'Type conversion means changing a value from one kind to another. A form may send the number of tickets as the text "2". Number("2") + 1 gives 3, the new count. Without conversion, "2" + 1 joins the text to give "21".',
      te: 'విలువను ఒక రకం నుంచి ఇంకో రకానికి మార్చడాన్ని టైప్ కన్వర్షన్ అంటాం. ఫారమ్ నుంచి టికెట్ల సంఖ్య "2" అనే టెక్స్ట్‌లా రావచ్చు. Number("2") + 1 చేస్తే టికెట్లు 3 అవుతాయి. మార్చకుండా "2" + 1 చేస్తే రెండూ కలిసిపోయి "21" వస్తుంది.',
      hi: 'किसी मान को एक तरह से दूसरी तरह में बदलना टाइप कन्वर्ज़न है। फ़ॉर्म से टिकटों की गिनती टेक्स्ट "2" बनकर आ सकती है। Number("2") + 1 से नई गिनती 3 मिलती है। सीधे "2" + 1 लिखने पर दोनों जुड़कर टेक्स्ट "21" बन जाता है।',
      'te-Latn': 'Value ni oka rakam nunchi inko rakaniki maarchadame type conversion. Form nunchi ticket count "2" ane text la raavachu. Number("2") + 1 chesthe tickets 3 avutayi. Maarchakunda "2" + 1 chesthe rendu kalisi "21" vastundi.',
    },
  },
];

function commonNotes(course: 'javascript' | 'typescript'): CourseNote[] {
  return shared.map(note => ({ id: note.id, terms: note.terms, unit: note[course], answers: note.answers }));
}

export const javascriptNotes: CourseNote[] = [
  ...commonNotes('javascript'),
  {
    id: 'list-remove', unit: 'array-copies',
    terms: ['splice', 'remove from array', 'remove from list', 'array remove', 'స్ప్లైస్', 'తీసేయడం', 'स्प्लाइस', 'हटाना'],
    answers: {
      en: 'Use splice to remove an item when you know its position in an array. Start with const cart = ["tea", "milk", "bread"]. Positions start at 0, so cart.splice(1, 1) starts at milk and removes one item. Now cart contains ["tea", "bread"]. Check the position first because removing at 0 would take out tea.',
      te: 'అరేలో ఎన్నో ఐటమో తెలిస్తే splice తో తీసేయొచ్చు. const cart = ["tea", "milk", "bread"] అనుకుందాం. లెక్క 0 నుంచి కాబట్టి cart.splice(1, 1) అంటే milk దగ్గర మొదలుపెట్టి ఒక్క ఐటమ్ తీసేయాలి. ఇప్పుడు cart లో ["tea", "bread"] ఉంటాయి. 0 దగ్గర మొదలుపెడితే టీ పోతుంది కాబట్టి ముందు ఏది తీయాలో చూసుకోండి.',
      hi: 'ऐरे में किसी चीज़ की जगह पता हो तो उसे splice से हटा सकते हैं। मान लें const cart = ["tea", "milk", "bread"] है। गिनती 0 से शुरू होती है इसलिए cart.splice(1, 1) दूध की जगह से एक चीज़ हटाता है। अब cart में ["tea", "bread"] हैं। पहले जगह जाँचें क्योंकि 0 पर चाय हट जाती।',
      'te-Latn': 'Array lo position telisthe splice tho item teeseyachu. const cart = ["tea", "milk", "bread"] anukundam. Lekka 0 nunchi kabatti cart.splice(1, 1) ante milk daggara modalu petti okka item teeseyali. Ippudu cart lo ["tea", "bread"] untayi. Position 0 isthe tea pothundi kabatti mundu check cheyandi.',
    },
  },
  {
    id: 'type', unit: 'start-1',
    terms: ['type', 'types', 'data type', 'data types', 'typeof', 'టైప్', 'డేటా టైప్', 'टाइप', 'डेटा टाइप'],
    answers: {
      en: 'A type tells you what kind of value you have. A bill amount 50 is a number, but a ticket label "50" is text. Use typeof 50 to get "number" and typeof "50" to get "string". Check the type if adding 1 gives "501" instead of 51.',
      te: 'విలువ ఏ రకమో చెప్పేదే టైప్. బిల్లు 50 అయితే అది నంబర్, టికెట్ మీద "50" అనే లేబుల్ టెక్స్ట్. typeof 50 అంటే "number", typeof "50" అంటే "string" వస్తుంది. 1 కలిపితే 51 రావాల్సిన చోట "501" వస్తే ముందు టైప్ చూడండి.',
      hi: 'टाइप बताता है कि कोई मान किस तरह का है। बिल की रकम 50 एक संख्या है और टिकट पर लिखा "50" एक टेक्स्ट है। typeof 50 से "number" और typeof "50" से "string" मिलता है। अगर 1 जोड़ने पर 51 की जगह "501" आए तो टाइप जाँचें।',
      'te-Latn': 'Value ye rakamo cheppede type. Bill amount 50 ante number, ticket meeda "50" ane label text. typeof 50 ante "number", typeof "50" ante "string" vastundi. 1 kalipithe 51 raavalsina chota "501" vasthe mundu type chudandi.',
    },
  },
  {
    id: 'dom', unit: 'dom-events',
    terms: ['dom', 'document object model', 'dom event', 'dom events', 'డామ్', 'डॉम'],
    answers: {
      en: 'The DOM is the browser’s working view of the parts of a page. A button and its label are parts your code can find and change. When a shopper clicks Save, a function can change the label to Saved. Only show that label after the save succeeds.',
      te: 'పేజీలో ఏ భాగాలు ఎక్కడున్నాయో బ్రౌజర్ దగ్గర ఉండే వివరాలనే DOM అంటాం. అందులో బటన్‌ని వెతికి దాని మీదున్న మాటలు మార్చొచ్చు. కస్టమర్ Save నొక్కాక ఫంక్షన్‌తో బటన్ మీద Saved అని చూపించొచ్చు. నిజంగా సేవ్ అయ్యాకే అలా చూపించండి.',
      hi: 'ब्राउज़र में पेज के हिस्सों की बनावट को DOM कहते हैं। कोड से इसमें बटन ढूँढकर उस पर लिखे शब्द बदल सकते हैं। ग्राहक Save दबाए तो एक फ़ंक्शन बटन पर Saved दिखा सकता है। ऐसा तभी करें जब जानकारी सच में सेव हो गई हो।',
      'te-Latn': 'Page lo ye part ekkada undo browser daggara unde vivaralane DOM antam. Andulo button ni vethiki daani meeda unna text maarchachu. Customer Save nokkithe function tho button meeda Saved ani chupinchachu. Nijanga save ayyaka maatrame ala chupinchandi.',
    },
  },
  {
    id: 'event-loop', unit: 'event-loop',
    terms: ['event loop', 'microtask', 'microtasks', 'task queue', 'ఈవెంట్ లూప్', 'इवेंट लूप'],
    answers: {
      en: 'The browser’s event loop coordinates when waiting work can run. Imagine a checkout button starts a zero-delay timer, adds a short job with queueMicrotask and prints "Order". The current code finishes first, so you see Order. The microtask runs before the timer even though the timer was requested first.',
      te: 'బ్రౌజర్‌లో వేచి ఉన్న పనులు ఎప్పుడు నడవాలో ఈవెంట్ లూప్ చూసుకుంటుంది. ఆర్డర్ బటన్ నొక్కితే జీరో డిలేతో టైమర్ పెట్టి, queueMicrotask తో చిన్న పని ఇచ్చి, "Order" ప్రింట్ చేశామనుకోండి. ప్రస్తుతం నడుస్తున్న కోడ్ ముందుగా పూర్తవుతుంది కాబట్టి Order కనిపిస్తుంది. టైమర్ ముందు పెట్టినా దానికంటే ముందు మైక్రోటాస్క్ నడుస్తుంది.',
      hi: 'ब्राउज़र में इंतज़ार कर रहे काम कब चलेंगे यह इवेंट लूप संभालता है। मान लें ऑर्डर का बटन पहले शून्य देरी वाला टाइमर लगाता है, फिर queueMicrotask में एक छोटा काम डालता है और "Order" छापता है। मौजूदा कोड पहले पूरा होता है इसलिए पहले Order दिखेगा। टाइमर पहले लगाया था फिर भी माइक्रोटास्क उससे पहले चलेगा।',
      'te-Latn': 'Browser lo wait chestunna panulu eppudu run avvalo event loop chusukuntundi. Order button nokkithe zero delay tho timer petti, queueMicrotask tho chinna pani icchi, "Order" print chesam anukundam. Ippudu run avutunna code mundu complete avutundi kabatti Order kanipistundi. Timer mundu pettina daanikante mundu microtask run avutundi.',
    },
  },
];

export const typescriptNotes: CourseNote[] = [
  ...commonNotes('typescript'),
  {
    id: 'list-remove', unit: 'array-transform',
    terms: ['filter', 'array filter', 'remove from array', 'remove from list', 'array remove', 'ఫిల్టర్', 'తీసేయడం', 'फ़िल्टर', 'फिल्टर', 'हटाना'],
    answers: {
      en: 'Use filter to make a new array with only the items you want to keep. Start with const cart = ["tea", "milk", "tea"]. In const next = cart.filter(item => item !== "tea"), the rule keeps every item except tea. Now next contains only "milk" and cart still has all three items. Both copies of "tea" are left out.',
      te: 'కావాల్సిన ఐటమ్స్‌తో కొత్త అరే చేయడానికి filter వాడండి. const cart = ["tea", "milk", "tea"] అనుకుందాం. const next = cart.filter(item => item !== "tea") అని రాస్తే టీ కానివే ఉంచమని అర్థం. ఇప్పుడు next లో "milk" ఒక్కటే ఉంటుంది, cart లో మూడు అలాగే ఉంటాయి. కొత్త లిస్ట్‌లో రెండు టీలు పోయాయని గమనించండి.',
      hi: 'चुनी हुई चीज़ों से नया ऐरे बनाने के लिए filter इस्तेमाल करें। मान लें const cart = ["tea", "milk", "tea"] है। const next = cart.filter(item => item !== "tea") चाय के अलावा सब रखता है। अब next में सिर्फ़ "milk" है और cart में अभी भी तीनों चीज़ें हैं। नई लिस्ट से दोनों चाय हट गईं।',
      'te-Latn': 'Kavalsina items tho kotha array cheyadaniki filter vadandi. const cart = ["tea", "milk", "tea"] anukundam. const next = cart.filter(item => item !== "tea") ani rasthe tea kaanivi maatrame unchamani artham. Ippudu next lo "milk" okkate untundi, cart lo moodu alage untayi. Kotha list lo rendu teas poyayi.',
    },
  },
  {
    id: 'type', unit: 'start-1',
    terms: ['type', 'types', 'data type', 'data types', 'type inference', 'type annotation', 'type annotations', 'టైప్', 'డేటా టైప్', 'टाइप', 'डेटा टाइप'],
    answers: {
      en: 'A type tells TypeScript what kind of value you expect. In let seats: number = 5, the part after the colon says the seat count must be a number. Writing seats = "six" makes the checker flag a mistake. Even if you just write let seats = 5, TypeScript works out the type from 5.',
      te: 'ఏ రకం విలువ రావాలో TypeScript కి చెప్పేదే టైప్. let seats: number = 5 లో కోలన్ తర్వాత ఉన్న number అంటే సీట్ల లెక్క నంబర్‌గా ఉండాలి. seats = "six" అని రాస్తే TypeScript తప్పు చూపిస్తుంది. let seats = 5 అని రాసినా 5 చూసి టైప్ ఏంటో తెలుసుకుంటుంది.',
      hi: 'टाइप बताता है कि किस तरह का मान चाहिए। let seats: number = 5 में कोलन के बाद number का मतलब है कि सीटों की गिनती एक संख्या हो। seats = "six" लिखने पर TypeScript गलती दिखाएगा। सिर्फ़ let seats = 5 लिखने पर भी वह 5 देखकर टाइप समझ लेता है।',
      'te-Latn': 'Ye rakam value raavalo TypeScript ki cheppede type. let seats: number = 5 lo colon tarvata number ante seats count number ga undali. seats = "six" ani rasthe TypeScript thappu chupistundi. let seats = 5 ani rasina 5 chusi type ento telusukuntundi.',
    },
  },
  {
    id: 'interface', unit: 'interfaces',
    terms: ['interface', 'interfaces', 'ఇంటర్‌ఫేస్', 'ఇంటర్ఫేస్', 'इंटरफ़ेस', 'इंटरफेस'],
    answers: {
      en: 'An interface describes the fields an object should have. With interface Ticket { seat: number } every Ticket needs a seat number. The checker accepts const pass: Ticket = { seat: 4 } and flags a missing seat. It cannot check a real ticket arriving from a server while the program runs, so check that data separately.',
      te: 'ఆబ్జెక్ట్‌లో ఏ వివరాలు ఉండాలో ఇంటర్‌ఫేస్‌లో రాస్తాం. interface Ticket { seat: number } అంటే ప్రతి Ticket కి సీటు నంబర్ ఉండాలి. const pass: Ticket = { seat: 4 } సరిపోతుంది, సీటు ఇవ్వకపోతే TypeScript తప్పు చూపిస్తుంది. ప్రోగ్రామ్ నడుస్తున్నప్పుడు సర్వర్ నుంచి వచ్చే టికెట్‌ని మాత్రం మనమే చెక్ చేయాలి.',
      hi: 'इंटरफ़ेस बताता है कि ऑब्जेक्ट में कौन सी जानकारी होनी चाहिए। interface Ticket { seat: number } के हिसाब से हर Ticket में सीट का नंबर चाहिए। const pass: Ticket = { seat: 4 } सही है लेकिन सीट छोड़ने पर TypeScript गलती दिखाता है। प्रोग्राम चलते समय सर्वर से आया टिकट अलग से जाँचना होगा।',
      'te-Latn': 'Object lo em details undalo interface lo rastham. interface Ticket { seat: number } ante prathi Ticket ki seat number undali. const pass: Ticket = { seat: 4 } saripothundi, seat ivvakapothe TypeScript thappu chupistundi. Program run ayyetappudu server nunchi vacche ticket ni maatram maname check cheyali.',
    },
  },
  {
    id: 'narrowing', unit: 'start-5',
    terms: ['narrowing', 'type narrowing', 'union', 'union type', 'typeof', 'యూనియన్', 'టైప్ నారోయింగ్', 'यूनियन', 'टाइप नैरोइंग'],
    answers: {
      en: 'Narrowing means using a check to rule out some possible types. Delivery time might be 3 days or the text "pending", written as number | string. Inside if (typeof days === "number"), TypeScript knows that days is a number. Now adding 1 for packing gives 4 instead of accidentally making "pending1".',
      te: 'ఏ రకం విలువ వచ్చిందో చెక్ చేసి మిగతా రకాలను పక్కన పెట్టడమే నారోయింగ్. డెలివరీకి 3 రోజులు అని రావచ్చు లేదా "pending" అని రావచ్చు కాబట్టి టైప్ number | string అని రాస్తాం. if (typeof days === "number") సరిపోతే ఆ కోడ్‌లో days నంబర్ అని TypeScript కి తెలుస్తుంది. అక్కడ ప్యాకింగ్‌కి 1 కలిపితే 4 వస్తుంది, పొరపాటున "pending1" అవ్వదు.',
      hi: 'जाँच से कुछ टाइप की संभावना हटा देना नैरोइंग है। डिलीवरी का समय 3 दिन या टेक्स्ट "pending" हो सकता है इसलिए टाइप number | string लिखते हैं। if (typeof days === "number") सही होने पर TypeScript समझ जाता है कि उस हिस्से में days एक संख्या है। वहाँ पैकिंग का 1 दिन जोड़ने पर 4 मिलता है और गलती से "pending1" नहीं बनता।',
      'te-Latn': 'Check chesi ye rakam value vacchindo telusukovadame narrowing. Delivery ki 3 days ani raavachu leda "pending" ani raavachu kabatti type number | string ani rastham. if (typeof days === "number") true ayithe aa block lo days number ani TypeScript ki telustundi. Akkada packing ki 1 kalipithe 4 vastundi, porapatuna "pending1" avvadu.',
    },
  },
  {
    id: 'generic', unit: 'generics',
    terms: ['generic', 'generics', 'generic function', 'generic type', 'జెనరిక్', 'జెనరిక్స్', 'जेनेरिक', 'जेनेरिक्स'],
    answers: {
      en: 'A generic lets the same code work with different types while keeping track of which type came in. Think of a ticket counter that returns the same label you hand over. In function echo<T>(label: T): T { return label; }, T stands for the type of the label. Calling echo(7) returns a number and echo("A7") returns text.',
      te: 'ఒకే కోడ్‌ని రకరకాల విలువలకి వాడినా ఏ టైప్ ఇచ్చామో గుర్తుపెట్టుకోవడానికి జెనరిక్ పనికొస్తుంది. కౌంటర్‌లో ఏ టికెట్ ఇస్తే అదే తిరిగి ఇస్తారనుకోండి. function echo<T>(label: T): T { return label; } లో T మనం ఇచ్చిన టికెట్ లేబుల్ టైప్. echo(7) అంటే నంబర్ వస్తుంది, echo("A7") అంటే టెక్స్ట్ వస్తుంది.',
      hi: 'जेनेरिक से एक ही कोड कई टाइप के साथ चल सकता है और TypeScript को पता रहता है कि कौन सा टाइप दिया था। मान लें काउंटर पर जो टिकट दें वही वापस मिलता है। function echo<T>(label: T): T { return label; } में T टिकट के लेबल का टाइप है। echo(7) से संख्या और echo("A7") से टेक्स्ट मिलता है।',
      'te-Latn': 'Oke code ni rakarakala values ki vadina ye type icchamo gurthupettukodaniki generic panikostundi. Counter lo ye ticket isthe ade thirigi istharu anukundam. function echo<T>(label: T): T { return label; } lo T anedi ticket label type. echo(7) ante number vastundi, echo("A7") ante text vastundi.',
    },
  },
  {
    id: 'tuple', unit: 'tuples',
    terms: ['tuple', 'tuples', 'టుపుల్', 'ట్యూపిల్', 'టపుల్', 'ట్యూపుల్', 'टपल', 'टुपल', 'ट्यूपल'],
    answers: {
      en: 'A tuple is an array type that says what belongs in each position. For a price tag, write const tag: [string, number] = ["Tea", 20]. Here tag[0] is the name and tag[1] is the price. The checker flags [20, "Tea"] because the order is wrong.',
      te: 'ట్యూపుల్ అంటే అరేలో ఏ స్థానంలో ఏ టైప్ ఉండాలో చెప్పే పద్ధతి. ధర చూపించడానికి const tag: [string, number] = ["Tea", 20] అని రాయండి. ఇక్కడ tag[0] అంటే పేరు, tag[1] అంటే ధర. [20, "Tea"] అని తిరగరాస్తే TypeScript తప్పు చూపిస్తుంది.',
      hi: 'टपल एक ऐसा ऐरे टाइप है जिसमें हर जगह के लिए टाइप तय है। दाम दिखाने के लिए const tag: [string, number] = ["Tea", 20] लिखें। यहाँ tag[0] नाम है और tag[1] दाम है। [20, "Tea"] लिखने पर TypeScript गलती दिखाता है क्योंकि क्रम बदल गया है।',
      'te-Latn': 'Tuple ante array lo ye position lo ye type undalo cheppe paddhathi. Price chupinchadaniki const tag: [string, number] = ["Tea", 20] ani rayandi. Ikkada tag[0] ante peru, tag[1] ante rate. [20, "Tea"] ani thiragarasthe TypeScript thappu chupistundi.',
    },
  },
  {
    id: 'list-tuple', unit: 'tuples',
    terms: ['list vs tuple', 'array vs tuple', 'tuple vs array', 'అరే ట్యూపుల్ తేడా', 'ऐरे और टपल में अंतर'],
    answers: {
      en: 'An ordinary array type like number[] allows a list of prices of any length. A tuple type like [string, number] expects a name followed by a price. Use [10, 20, 30] for a price list and ["Tea", 20] for one label. A tuple can still be edited unless you add a restriction such as readonly.',
      te: 'number[] అని రాస్తే ఎన్ని ధరలైనా లిస్ట్‌లో పెట్టొచ్చు. [string, number] అనే ట్యూపుల్‌లో మొదట పేరు, తర్వాత ధర ఇవ్వాలి. రేట్ల లిస్ట్‌కి [10, 20, 30], ఒక్క లేబుల్‌కి ["Tea", 20] వాడొచ్చు. readonly లాంటి పరిమితి పెట్టకపోతే ట్యూపుల్‌లో విలువలు కూడా మార్చొచ్చు.',
      hi: 'number[] जैसे ऐरे में कितने भी दाम रख सकते हैं। [string, number] जैसे टपल में पहले नाम और फिर दाम चाहिए। दामों की लिस्ट के लिए [10, 20, 30] और एक लेबल के लिए ["Tea", 20] रखें। readonly जैसी रोक न हो तो टपल के मान भी बदल सकते हैं।',
      'te-Latn': 'number[] ani rasthe list lo enni prices ayina pettachu. [string, number] ane tuple lo mundu peru, tarvata price ivvali. Price list ki [10, 20, 30], okka label ki ["Tea", 20] vadachu. readonly laanti rule pettakapothe tuple lo values kuda maarchachu.',
    },
  },
];
