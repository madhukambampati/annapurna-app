import type { CourseNote } from './courseNotes';

export const javaNotes: CourseNote[] = [
  {
    id: 'variable', unit: 'start-1',
    terms: ['variable', 'variables', 'వేరియబుల్', 'వేరియబుల్స్', 'चर', 'वेरिएबल'],
    answers: {
      en: 'A variable gives a value a name you can use again. In Java, int tickets = 5; means tickets holds the whole number 5. When a new ticket arrives, tickets = tickets + 1; changes the count to 6.',
      te: 'వేరియబుల్ అంటే మళ్లీ వాడుకోవడానికి ఒక విలువకి పెట్టే పేరు. Java లో int tickets = 5; అంటే tickets దగ్గర 5 ఉంది. కొత్త టికెట్ వస్తే tickets = tickets + 1; అని రాస్తే లెక్క 6 అవుతుంది.',
      hi: 'वेरिएबल किसी मान को एक नाम देता है जिससे आप उसे फिर इस्तेमाल कर सकें। Java में int tickets = 5; का मतलब है कि tickets में पूरी संख्या 5 है। एक और टिकट आने पर tickets = tickets + 1; से गिनती 6 हो जाती है।',
      'te-Latn': 'Variable ante oka value ni malli vadukovadaniki ichina peru. Java lo int tickets = 5; ante tickets daggara 5 undi. Inko ticket vasthe tickets = tickets + 1; ani rasthe count 6 avuthundi.',
    },
  },
  {
    id: 'print', unit: 'first-instructions',
    terms: ['print', 'printing', 'println', 'System.out.println', 'output', 'ప్రింట్', 'అవుట్‌పుట్', 'प्रिंट', 'आउटपुट'],
    answers: {
      en: 'System.out.println shows a value and starts a new line. If a bus stop is saved as String stop = "Market"; then System.out.println(stop); shows Market. Write "stop" inside the parentheses and you will see the word stop instead.',
      te: 'System.out.println ఒక విలువని చూపించి తర్వాతి లైన్‌కి వెళ్తుంది. బస్ స్టాప్ పేరు String stop = "Market"; అని పెట్టామనుకోండి. System.out.println(stop); అంటే Market కనిపిస్తుంది. అక్కడ "stop" అని కోట్స్ పెడితే stop అనే మాటే కనిపిస్తుంది.',
      hi: 'System.out.println एक मान दिखाकर अगली लाइन पर जाता है। मान लीजिए बस स्टॉप का नाम String stop = "Market"; में रखा है। System.out.println(stop); से Market दिखेगा। वहाँ "stop" लिखने पर सिर्फ़ stop दिखेगा।',
      'te-Latn': 'System.out.println value chupinchi next line ki velthundi. Bus stop peru String stop = "Market"; ani pettam anukundam. System.out.println(stop); ante Market kanipisthundi. Akkada "stop" ani quotes pedithe stop ane word vasthundi.',
    },
  },
  {
    id: 'input', unit: 'first-input',
    terms: ['input', 'scanner', 'nextLine', 'keyboard input', 'ఇన్‌పుట్', 'ఇన్పుట్', 'స్కానర్', 'इनपुट', 'स्कैनर'],
    answers: {
      en: 'Input is information a program receives. A Java Scanner can read a name on a pickup order. With a fresh Scanner reading "Ravi Kumar", next() gives Ravi, while nextLine() from the start gives Ravi Kumar.',
      te: 'ప్రోగ్రామ్‌కి మనం ఇచ్చే వివరాలే ఇన్‌పుట్. Java లో Scanner తో ఆర్డర్ తీసుకునే వ్యక్తి పేరు చదవచ్చు. "Ravi Kumar" అని ఇస్తే మొదటి నుంచి next() తో Ravi వస్తుంది. మొదటి నుంచి nextLine() వాడితే Ravi Kumar మొత్తం వస్తుంది.',
      hi: 'प्रोग्राम को जो जानकारी मिलती है उसे इनपुट कहते हैं। Java में Scanner से ऑर्डर लेने वाले का नाम पढ़ सकते हैं। "Ravi Kumar" को शुरू से next() से पढ़ें तो Ravi मिलता है। शुरू से nextLine() चलाएँ तो पूरा Ravi Kumar मिलता है।',
      'te-Latn': 'Program ki manam iche details ni input antam. Java lo Scanner tho order teesukune valla peru chadavachu. "Ravi Kumar" ni first nunchi next() tho chadivithe Ravi vasthundi. First nunchi nextLine() vadithe Ravi Kumar motham vasthundi.',
    },
  },
  {
    id: 'comments', unit: 'first-comments',
    terms: ['comment', 'comments', 'single line comment', 'కామెంట్', 'కామెంట్స్', 'कमेंट', 'टिप्पणी'],
    answers: {
      en: 'A comment is a note for someone reading the code. In Java, // outside quoted text starts a comment that ends with the line. In int boxes = 2; // fragile the count stays 2 and the word fragile never prints.',
      te: 'కోడ్ చదివేవాళ్లకి రాసే చిన్న నోటే కామెంట్. Java లో కోట్స్ బయట // పెడితే అక్కడి నుంచి ఆ లైన్ చివరి వరకు కామెంట్ అవుతుంది. int boxes = 2; // fragile లో బాక్సులు రెండు. fragile అనే మాట స్క్రీన్ మీద రాదు.',
      hi: 'कमेंट कोड पढ़ने वालों के लिए एक छोटा नोट है। Java में उद्धरण चिह्नों के बाहर // से उसी लाइन के अंत तक कमेंट रहता है। int boxes = 2; // fragile में डिब्बों की गिनती 2 है और fragile कभी नहीं छपता।',
      'te-Latn': 'Code chadive vallaki rase chinna note ni comment antam. Java lo quotes bayata // pedithe akkadi nunchi aa line chivari varaku comment avuthundi. int boxes = 2; // fragile lo boxes rendu. fragile ane word print avvadu.',
    },
  },
  {
    id: 'if', unit: 'start-2',
    terms: ['if', 'else', 'else if', 'if else', 'condition', 'conditions', 'ఇఫ్', 'ఇఫ్ ఎల్స్', 'షరతు', 'इफ', 'इफ एल्स', 'शर्त'],
    answers: {
      en: 'Java uses if to decide what to do when a condition is true. The else branch runs when that condition is false. A team reviews a build if (passed >= 4), so four passing checks mean review and three mean wait.',
      te: 'ఒక షరతు సరిపోతే ఏం చేయాలో Java లో if తో చెప్తాం. సరిపోకపోతే else లో ఉన్న పని జరుగుతుంది. if (passed >= 4) అనుకుంటే నాలుగు చెక్కులు పాస్ అయితే టీమ్ రివ్యూ చేస్తుంది. మూడు అయితే వేచి చూస్తుంది.',
      hi: 'Java में if बताता है कि कोई शर्त सही होने पर क्या करना है। शर्त गलत हो तो else वाला काम होता है। अगर नियम if (passed >= 4) है तो चार जाँच पास होने पर टीम समीक्षा करेगी। तीन पर टीम रुकेगी।',
      'te-Latn': 'Oka condition match ayithe em cheyalo Java lo if tho cheptham. Match avvakapothe else lo unna pani jaruguthundi. if (passed >= 4) ante nalugu checks pass ayithe team review chesthundi. Moodu ayithe wait chesthundi.',
    },
  },
  {
    id: 'loop', unit: 'for-loop',
    terms: ['loop', 'loops', 'for', 'for loop', 'లూప్', 'ఫర్ లూప్', 'लूप', 'फॉर लूप'],
    answers: {
      en: 'A loop repeats a set of instructions. To print parcel labels 1, 2 and 3 in Java, use for (int i = 1; i <= 3; i++) and print i inside the loop. The count starts at 1, increases by one each turn and stops before printing 4.',
      te: 'లూప్ అంటే ఒకే పనిని మళ్లీ మళ్లీ చేయించడం. మూడు పార్సిళ్లకి నంబర్లు వేయాలంటే Java లో for (int i = 1; i <= 3; i++) లోపల i ని ప్రింట్ చేయండి. 1 నుంచి మొదలై ఒక్కోసారి ఒకటి పెరుగుతుంది. 1, 2, 3 వచ్చాక 4 దగ్గర ఆగుతుంది.',
      hi: 'लूप किसी काम को दोहराता है। तीन पार्सल के नंबर छापने के लिए Java में for (int i = 1; i <= 3; i++) के अंदर i को प्रिंट करें। गिनती 1 से शुरू होती है और हर बार एक बढ़ती है। 1, 2, 3 छपते हैं और 4 पर लूप रुक जाता है।',
      'te-Latn': 'Loop ante oke panini malli malli cheyinchadam. Moodu parcels ki numbers veyalante Java lo for (int i = 1; i <= 3; i++) lopala i ni print cheyandi. 1 nunchi start ayi okko sari okati peruguthundi. 1, 2, 3 vachaka 4 daggara aaguthundi.',
    },
  },
  {
    id: 'function', unit: 'start-4',
    terms: ['method', 'methods', 'function', 'functions', 'return', 'మెథడ్', 'ఫంక్షన్', 'मेथड', 'फ़ंक्शन', 'फंक्शन'],
    answers: {
      en: 'A Java method groups instructions under a name so you can run them again. A delivery method named doubleFee could return twice the fee it receives. Calling doubleFee(5) gives back 10. The caller can use that number without printing it.',
      te: 'Java లో మెథడ్ అంటే కొన్ని పనులకి కలిపి ఒక పేరు పెట్టడం. ఆ పేరుతో ఆ పనిని మళ్లీ చేయించవచ్చు. డెలివరీ ఫీజుని రెట్టింపు చేసే doubleFee(5) మనకి 10 ఇస్తుంది. ఆ లెక్కని స్క్రీన్ మీద చూపించకుండానే బిల్లులో వాడుకోవచ్చు.',
      hi: 'Java में मेथड कई निर्देशों को एक नाम देता है ताकि आप फिर से वही काम करा सकें। मान लीजिए doubleFee डिलीवरी का शुल्क दोगुना करके लौटाता है। doubleFee(5) से 10 मिलेगा। इसे बिना छापे भी बिल में जोड़ सकते हैं।',
      'te-Latn': 'Java lo method ante konni instructions ki kalipi oka peru pettadam. Aa peru tho malli aa pani cheyinchachu. Delivery fee double chese doubleFee(5) manaki 10 isthundi. Aa number ni print cheyakundane bill lo vadukovachu.',
    },
  },
  {
    id: 'array', unit: 'arrays',
    terms: ['array', 'arrays', 'index', 'ఇండెక్స్', 'అరే', 'एरे', 'ऐरे'],
    answers: {
      en: 'An array keeps a fixed number of positions for values of one type. With int[] stock = {4, 7}; a shop can track two shelves. Positions start at zero, so stock[0] gives 4 and stock[1] gives 7.',
      te: 'అరే అంటే ఒకే రకం విలువల వరుస. అందులో ఎన్ని స్థానాలు ఉంటాయో ముందే నిర్ణయిస్తాం. రెండు షెల్ఫుల్లో ఉన్న సరుకుకి int[] stock = {4, 7}; అని రాయచ్చు. లెక్క 0 నుంచి కాబట్టి stock[0] అంటే 4, stock[1] అంటే 7.',
      hi: 'ऐरे में एक ही प्रकार के मानों के लिए जगहों की संख्या तय रहती है। दो शेल्फ़ का हिसाब int[] stock = {4, 7}; में रख सकते हैं। गिनती 0 से शुरू होती है इसलिए stock[0] से 4 और stock[1] से 7 मिलता है।',
      'te-Latn': 'Array lo oke rakam values ki enni places untayo mundhe fix chestham. Rendu shelves meeda unna stock ki int[] stock = {4, 7}; ani rayachu. Count 0 nunchi kabatti stock[0] ante 4, stock[1] ante 7.',
    },
  },
  {
    id: 'list', unit: 'array-list',
    terms: ['list', 'lists', 'arraylist', 'array list', 'లిస్ట్', 'లిస్టు', 'లిస్ట్‌లో', 'లిస్టులో', 'లిస్టుకి', 'జాబితా', 'लिस्ट', 'सूची'],
    answers: {
      en: 'An ArrayList keeps items in order and can grow. A shopping list can hold milk, bread and milk again. In Java, cart.get(0) reads the first item, milk.',
      te: 'ArrayList లో వస్తువులు పెట్టిన క్రమంలోనే ఉంటాయి. అవసరమైతే మరిన్ని చేర్చచ్చు. పాలూ, బ్రెడ్డూ, మళ్లీ పాలూ ఉన్న లిస్ట్‌లో cart.get(0) అంటే మొదట ఉన్న పాలు వస్తాయి.',
      hi: 'ArrayList चीज़ों का क्रम रखती है और बढ़ सकती है। इसमें दूध, ब्रेड और फिर दूध रख सकते हैं। cart.get(0) पहली चीज़ यानी दूध देता है।',
      'te-Latn': 'ArrayList lo items pettina order lone untayi. Inka items add cheyachu. Milk, bread, malli milk unna list lo cart.get(0) ante first item milk vasthundi.',
    },
  },
  {
    id: 'list-add', unit: 'array-list',
    terms: ['add to list', 'add item', 'add', 'list add', 'append', 'జోడించాలి', 'చేర్చాలి', 'యాడ్', 'जोड़ना', 'जोड़ें'],
    answers: {
      en: 'Use add to put one item at the end of a Java ArrayList. Suppose cart already contains bread. After cart.add("milk"); the order is bread, milk and cart.size() gives 2.',
      te: 'Java లో ArrayList చివరకి వస్తువు చేర్చాలంటే add వాడండి. cart లో ఇప్పటికే bread ఉందనుకోండి. cart.add("milk"); తర్వాత bread, milk ఉంటాయి. cart.size() అంటే 2 వస్తుంది.',
      hi: 'Java की ArrayList के अंत में एक चीज़ रखने के लिए add इस्तेमाल करें। मान लें cart में पहले से bread है। cart.add("milk"); के बाद क्रम bread, milk होगा और cart.size() से 2 मिलेगा।',
      'te-Latn': 'Java ArrayList chivariki item add cheyalante add vadandi. cart lo already bread undi anukundam. cart.add("milk"); tarvatha bread, milk untayi. cart.size() ante 2 vasthundi.',
    },
  },
  {
    id: 'list-remove', unit: 'array-list',
    terms: ['remove from list', 'remove item', 'remove', 'delete item', 'తీయాలి', 'తీసేయాలి', 'తొలగించాలి', 'हटाना', 'हटाएँ', 'निकालना'],
    answers: {
      en: 'In a Java ArrayList of text, remove can take out the first matching item. If cart holds milk, tea, milk, then cart.remove("milk"); leaves tea, milk. With a number like cart.remove(0), Java treats 0 as a position and removes the first item from a nonempty list.',
      te: 'Java లో పేర్లతో ఉన్న ArrayList నుంచి ఒక పేరు తీయాలంటే remove వాడండి. cart లో milk, tea, milk ఉంటే cart.remove("milk"); మొదటి milk మాత్రమే తీసేస్తుంది. tea, milk మిగులుతాయి. cart.remove(0) లో 0 అంటే మొదటి స్థానం, కాబట్టి లిస్ట్ ఖాళీగా ఉండకూడదు.',
      hi: 'Java में शब्दों की ArrayList से पहला मिलता हुआ शब्द remove से हटा सकते हैं। cart में milk, tea, milk हों तो cart.remove("milk"); के बाद tea, milk बचेंगे। cart.remove(0) में 0 पहली जगह है। इसे तभी चलाएँ जब लिस्ट खाली न हो।',
      'te-Latn': 'Java lo text unna ArrayList nunchi item teeyalante remove vadandi. cart lo milk, tea, milk unte cart.remove("milk"); first milk matrame teesesthundi. tea, milk miguluthayi. cart.remove(0) lo 0 ante first position kabatti list khaali ga undakoodadu.',
    },
  },
  {
    id: 'dictionary', unit: 'maps',
    terms: ['dictionary', 'dictionaries', 'dict', 'map', 'hashmap', 'hash map', 'డిక్షనరీ', 'మ్యాప్', 'డిక్షనరి', 'डिक्शनरी', 'मैप', 'शब्दकोश'],
    answers: {
      en: 'For a dictionary in Java you can use a HashMap. It connects each lookup name, called a key, to a value. After prices.put("tea", 20); you can look up the price with prices.get("tea") and get 20.',
      te: 'Java లో డిక్షనరీలా వాడటానికి HashMap ఉంది. ఒక పేరుకి ఒక విలువని జత చేస్తాం. ఆ పేరుని కీ అంటాం. prices.put("tea", 20); తర్వాత prices.get("tea") తో టీ ధర చూస్తే 20 వస్తుంది.',
      hi: 'Java में HashMap को डिक्शनरी की तरह इस्तेमाल कर सकते हैं। इसमें हर नाम को एक मान से जोड़ते हैं। उस नाम को कुंजी कहते हैं। prices.put("tea", 20); के बाद prices.get("tea") से चाय का दाम 20 मिलता है।',
      'te-Latn': 'Java lo dictionary laga HashMap vadachu. Oka peruki oka value jata chestham. Aa peruni key antam. prices.put("tea", 20); tarvatha prices.get("tea") tho tea rate chusthe 20 vasthundi.',
    },
  },
  {
    id: 'list-dictionary', unit: 'maps',
    terms: ['list vs dictionary', 'list vs map', 'arraylist vs hashmap', 'లిస్ట్ మ్యాప్', 'लिस्ट मैप'],
    answers: {
      en: 'A Java List finds an item by position. A Map finds a value by a label called a key. For a café, orders.get(0) can tell you the first order was tea. Then prices.get("tea") can tell you what to charge.',
      te: 'Java లో List అయితే వస్తువు ఏ స్థానంలో ఉందో చెప్తాం. Map అయితే కీ అనే పేరుతో వెతుకుతాం. కేఫేలో orders.get(0) అంటే మొదటి ఆర్డర్ టీ అని తెలుస్తుంది. prices.get("tea") తో దాని ధర తెలుస్తుంది.',
      hi: 'Java में List किसी चीज़ को उसकी जगह से ढूँढती है। Map किसी नाम यानी कुंजी से मान ढूँढता है। कैफ़े में orders.get(0) से पता चलता है कि पहला ऑर्डर चाय था। prices.get("tea") से उसका दाम मिलता है।',
      'te-Latn': 'Java List lo item ni position tho vethukutham. Map lo key ane peru tho value vethukutham. Cafe lo orders.get(0) ante first order tea ani telusthundi. prices.get("tea") tho daani rate telusthundi.',
    },
  },
  {
    id: 'errors', unit: 'exceptions',
    terms: ['error', 'errors', 'exception', 'error message', 'debugging', 'code not working', 'ఎర్రర్', 'తప్పు', 'లోపం', 'एरर', 'त्रुटि', 'गलती'],
    answers: {
      en: 'Read the first Java error and find the line in your file it points to. Check what that line expected and what it got. For example, Integer.parseInt("six") gives NumberFormatException because it needs digits here. Try "6", run again, then decide how to handle invalid entries.',
      te: 'ముందు Java చూపించిన మొదటి ఎర్రర్ చదివి మీ ఫైల్లో ఆ లైన్ చూడండి. అక్కడ ఏం రావాలి, ఏం వచ్చిందో పోల్చండి. ఉదాహరణకి Integer.parseInt("six") దగ్గర అంకెలు కావాలి కాబట్టి NumberFormatException వస్తుంది. "6" తో మళ్లీ నడిపి చూడండి. తప్పు వివరాలు వస్తే ఏం చేయాలో కూడా ఆలోచించండి.',
      hi: 'पहला Java एरर पढ़कर अपनी फ़ाइल में बताई गई लाइन खोजें। देखें कि वहाँ क्या चाहिए था और क्या मिला। जैसे Integer.parseInt("six") पर NumberFormatException आता है क्योंकि यहाँ अंक चाहिए। "6" से फिर चलाएँ और सोचें कि गलत जानकारी आने पर क्या करना चाहिए।',
      'te-Latn': 'Java chupinche first error chadivi mee file lo aa line chudandi. Akkada em kavalo, em vachindo polchandi. Example ki Integer.parseInt("six") daggara digits kavali kabatti NumberFormatException vasthundi. "6" tho malli run cheyandi. Wrong input vasthe em cheyalo kuda alochinchandi.',
    },
  },
  {
    id: 'syntax-error', unit: 'first-comments',
    terms: ['syntax', 'syntaxerror', 'syntax error', 'semicolon', 'సింటాక్స్', 'సెమికోలన్', 'सिंटैक्स', 'सेमीकोलन'],
    answers: {
      en: 'A syntax error means Java cannot read the code as written. Check the marked line and the line just above it for a missing quote, bracket or semicolon. For example, finish a parcel count with int boxes = 3; and run again.',
      te: 'సింటాక్స్ ఎర్రర్ అంటే మనం రాసిన కోడ్‌ని Java చదవలేకపోయింది. చూపించిన లైన్‌లో, దాని పై లైన్‌లో కోట్, బ్రాకెట్ లేదా సెమికోలన్ మిస్ అయ్యాయేమో చూడండి. ఉదాహరణకి పార్సిళ్ల లెక్కని int boxes = 3; అని చివర సెమికోలన్ పెట్టి మళ్లీ నడపండి.',
      hi: 'सिंटैक्स एरर का मतलब है कि Java कोड को इस रूप में पढ़ नहीं पा रहा। बताई गई लाइन और उससे पिछली लाइन पर छूटा हुआ उद्धरण चिह्न, ब्रैकेट या सेमीकोलन देखें। जैसे पार्सल की गिनती के लिए int boxes = 3; के अंत में सेमीकोलन लगाकर फिर चलाएँ।',
      'te-Latn': 'Syntax error ante manam rasina code ni Java chadavalekapoyindi. Chupinchina line lo, daani paina line lo quote, bracket leda semicolon miss ayindemo chudandi. Example ki parcel count ni int boxes = 3; ani chivara semicolon petti malli run cheyandi.',
    },
  },
  {
    id: 'name-error', unit: 'first-instructions',
    terms: ['cannot find symbol', 'name error', 'unknown variable', 'case sensitive', 'capital letters', 'పేరు', 'పెద్ద అక్షరాలు', 'नाम', 'बड़े अक्षर'],
    answers: {
      en: 'Java reports “cannot find symbol” when it cannot find a name where you used it. Check where the name is declared and match every capital letter. If you wrote int Total = 5; then print that bill with System.out.println(Total); because total is a different name.',
      te: 'Java లో “cannot find symbol” అంటే వాడిన చోట ఆ పేరు దొరకలేదు. పేరు ఎక్కడ పెట్టారో చూసి పెద్ద, చిన్న అక్షరాలు పోల్చండి. బిల్లు int Total = 5; అని రాస్తే System.out.println(Total); వాడండి. total అనేది వేరే పేరు.',
      hi: 'Java में “cannot find symbol” का मतलब है कि उस जगह पर नाम नहीं मिला। जहाँ नाम बनाया था वहाँ से छोटे और बड़े अक्षर मिलाएँ। बिल के लिए int Total = 5; लिखा तो System.out.println(Total); चलाएँ। total अलग नाम है।',
      'te-Latn': 'Java lo “cannot find symbol” ante aa chota peru dorakaledu. Peru ekkada pettaro chusi capital, small letters okela unnayo chudandi. Bill ki int Total = 5; ani rasthe System.out.println(Total); vadandi. total vere peru.',
    },
  },
  {
    id: 'type', unit: 'primitive-reference',
    terms: ['type', 'types', 'data type', 'data types', 'int', 'primitive', 'reference type', 'టైప్', 'డేటా టైప్', 'टाइप', 'डेटा टाइप'],
    answers: {
      en: 'A type tells Java what kind of value a variable can hold. Use int count = 7; for a quantity you will add to. Use String code = "007"; for a parcel label so its two leading zeros stay visible.',
      te: 'వేరియబుల్‌లో ఎలాంటి విలువ పెట్టొచ్చో Java కి టైప్ చెప్తుంది. సరుకు లెక్కకి int count = 7; వాడచ్చు. పార్సిల్ నంబర్ ముందు ఉన్న రెండు సున్నాలు అలాగే ఉండాలంటే String code = "007"; వాడండి.',
      hi: 'टाइप Java को बताता है कि वेरिएबल में किस तरह का मान रख सकते हैं। गिनती के लिए int count = 7; इस्तेमाल करें। पार्सल नंबर में पहले दो शून्य बचाने के लिए String code = "007"; लिखें।',
      'te-Latn': 'Variable lo elanti value pettacho Java ki type chepthundi. Stock count ki int count = 7; vadachu. Parcel number mundu unna rendu sunnalu alage undalante String code = "007"; vadandi.',
    },
  },
  {
    id: 'break', unit: 'for-loop',
    terms: ['break', 'continue', 'break continue', 'break vs continue', 'బ్రేక్', 'కంటిన్యూ', 'ब्रेक', 'कंटिन्यू'],
    answers: {
      en: 'Inside a Java loop, continue skips the rest of this turn. A simple break in the loop body exits that loop. When checking parcels, use continue to skip a blank label and keep checking. Use break to stop once you find the parcel you want.',
      te: 'Java లూప్‌లో continue అంటే ఈసారి మిగిలిన పని వదిలేసి తర్వాతి దానికి వెళ్లడం. అక్కడ break అంటే ఆ లూప్ నుంచి బయటకి రావడం. పార్సిళ్లు చూస్తూ ఖాళీ లేబుల్ దాటాలంటే continue వాడండి. కావాల్సిన పార్సిల్ దొరికాక ఆగాలంటే break వాడండి.',
      hi: 'Java लूप में continue इस बार का बाकी काम छोड़ देता है। लूप में सीधे लिखा break उस लूप से बाहर निकालता है। खाली लेबल छोड़कर अगला पार्सल जाँचने के लिए continue लगाएँ। मनचाहा पार्सल मिलते ही रुकने के लिए break लगाएँ।',
      'te-Latn': 'Java loop lo continue ante ee sari migilina pani vadilesi next daaniki velladam. Akkada break ante aa loop nunchi bayataki ravadam. Parcel meeda khaali label ni skip cheyalante continue vadandi. Kavalsina parcel dorikaka aagalante break vadandi.',
    },
  },
  {
    id: 'class', unit: 'start-5',
    terms: ['class', 'object', 'classes', 'objects', 'class and object', 'క్లాస్', 'ఆబ్జెక్ట్', 'क्लास', 'ऑब्जेक्ट'],
    answers: {
      en: 'A Java class describes what each object can remember and do. An object is one actual example built from that description. Two test runs can use the same class but keep separate failure counts. One failed checkout test need not change the search test count.',
      te: 'Java లో క్లాస్ అంటే ఏ వివరాలు పెట్టుకోవచ్చు, ఏ పనులు చేయచ్చు అని చెప్పే నమూనా. ఆ నమూనాతో చేసిన ఒక్కో దాన్ని ఆబ్జెక్ట్ అంటాం. ఒకే క్లాస్‌తో రెండు టెస్టులకి వేర్వేరు లెక్కలు పెట్టచ్చు. చెకౌట్ టెస్ట్ ఫెయిల్ అయినా సెర్చ్ లెక్క మారాల్సిన అవసరం లేదు.',
      hi: 'Java में क्लास बताती है कि कौन सी जानकारी रख सकते हैं और कौन से काम कर सकते हैं। उस नमूने से बनी हर चीज़ एक ऑब्जेक्ट है। एक ही क्लास से दो टेस्ट के अलग हिसाब रख सकते हैं। भुगतान वाला टेस्ट फेल होने से खोज वाले टेस्ट की गिनती बदलना ज़रूरी नहीं।',
      'te-Latn': 'Java lo class ante em details pettukovachu, em panulu cheyachu ani cheppe namoona. Aa namoona tho chesina okko daanni object antam. Oke class tho rendu tests ki separate counts pettachu. Checkout test fail ayina search count maarakkarledu.',
    },
  },
  {
    id: 'inheritance', unit: 'inheritance',
    terms: ['inheritance', 'extends', 'parent class', 'child class', 'ఇన్హెరిటెన్స్', 'इनहेरिटेंस'],
    answers: {
      en: 'Inheritance lets one Java class reuse behavior from another class. Van extends Vehicle means a van is a kind of vehicle. Van can reuse a public start() method from Vehicle and add its own loadBoxes() method.',
      te: 'Java లో ఒక క్లాస్ పనుల్ని ఇంకో క్లాస్ అందుకుని వాడుకోవడమే ఇన్హెరిటెన్స్. Van extends Vehicle అంటే వ్యాన్ కూడా ఒక వాహనమే. Vehicle లో అందరికీ అందుబాటులో ఉన్న start() వాడుతూ Van కి ప్రత్యేకంగా loadBoxes() కూడా పెట్టచ్చు.',
      hi: 'इनहेरिटेंस से एक Java क्लास दूसरी क्लास के काम दोबारा इस्तेमाल कर सकती है। Van extends Vehicle का मतलब है कि वैन भी एक वाहन है। Van को Vehicle का सार्वजनिक start() मिलता है और वह अपना loadBoxes() भी जोड़ सकती है।',
      'te-Latn': 'Java lo oka class chese panulni inko class teesukoni vadukovadame inheritance. Van extends Vehicle ante van kuda oka vehicle. Vehicle lo unna public start() ni vaduthu Van ki separate ga loadBoxes() kuda pettachu.',
    },
  },
  {
    id: 'overloading', unit: 'method-overloading',
    terms: ['overloading', 'method overloading', 'overload', 'ఓవర్‌లోడింగ్', 'ओवरलोडिंग'],
    answers: {
      en: 'Overloading gives Java methods the same name but different inputs by count or type. A shop could offer bill(int price) and bill(int price, int fee). Calling bill(50, 5) selects the version that takes two numbers.',
      te: 'Java లో ఒకే పేరుతో మెథడ్స్ పెట్టి వాటికి ఇచ్చే విలువల సంఖ్య లేదా రకం మార్చడమే ఓవర్‌లోడింగ్. షాపులో bill(int price), bill(int price, int fee) ఉండచ్చు. bill(50, 5) అని పిలిస్తే రెండు నంబర్లు తీసుకునే మెథడ్ పనిచేస్తుంది.',
      hi: 'ओवरलोडिंग में Java मेथड का नाम एक रहता है पर इनपुट की संख्या या प्रकार बदलता है। दुकान में bill(int price) और bill(int price, int fee) हो सकते हैं। bill(50, 5) से दो संख्याएँ लेने वाला मेथड चलेगा।',
      'te-Latn': 'Java lo oke perutho methods petti input count leda type marchadame overloading. Shop lo bill(int price), bill(int price, int fee) undachu. bill(50, 5) ani pilisthe rendu numbers teesukune method run avuthundi.',
    },
  },
  {
    id: 'overriding', unit: 'method-overriding',
    terms: ['overriding', 'method overriding', 'override', 'ఓవర్‌రైడింగ్', 'ओवरराइडिंग'],
    answers: {
      en: 'Overriding lets a Java child class give an inherited method a new behavior. A regular customer could have a deliveryFee() method that returns 5. A member can override deliveryFee() to return 0, so the same call gives free delivery for a member.',
      te: 'Java లో పై క్లాస్ నుంచి వచ్చిన మెథడ్‌ని అదే పేరుతో, అవే ఇన్‌పుట్‌లతో మనకి కావాల్సినట్లు మార్చడమే ఓవర్‌రైడింగ్. మామూలు కస్టమర్‌కి deliveryFee() అంటే 5 అనుకుందాం. మెంబర్‌కి అదే deliveryFee() సున్నా ఇచ్చేలా మారిస్తే డెలివరీ ఉచితం.',
      hi: 'ओवरराइडिंग में Java की चाइल्ड क्लास मिले हुए मेथड का काम बदल सकती है। आम ग्राहक के लिए deliveryFee() से 5 मिलता है। सदस्य की क्लास में उसी deliveryFee() को बदलकर 0 लौटा सकते हैं ताकि सदस्य को मुफ़्त डिलीवरी मिले।',
      'te-Latn': 'Java lo parent class nunchi vachina method ki ade peru, ave inputs tho pani marchadame overriding. Regular customer ki deliveryFee() ante 5 anukundam. Member ki ade deliveryFee() zero ichela marchithe delivery free.',
    },
  },
  {
    id: 'jvm', unit: 'first-tools',
    terms: ['jvm', 'jdk', 'jre', 'jdk vs jre', 'java virtual machine', 'జేవీఎం', 'जेवीएम'],
    answers: {
      en: 'The JVM runs Java instructions called bytecode. The JRE provides a JVM and libraries to run programs. A JDK also includes tools to build them. To change and rebuild a store checkout program, install a JDK.',
      te: 'Java బైట్‌కోడ్ అనే సూచనల్ని నడిపేది JVM. ప్రోగ్రామ్ నడపడానికి JVM తో పాటు కావాల్సిన లైబ్రరీలు JRE లో ఉంటాయి. JDK లో ప్రోగ్రామ్ తయారు చేసే టూల్స్ కూడా ఉంటాయి. షాపు బిల్లింగ్ కోడ్ మార్చి మళ్లీ తయారు చేయాలంటే JDK పెట్టుకోండి.',
      hi: 'JVM बाइटकोड नाम के Java निर्देश चलाती है। JRE में JVM और प्रोग्राम चलाने की लाइब्रेरी मिलती हैं। JDK में प्रोग्राम बनाने के औज़ार भी होते हैं। दुकान के बिल का कोड बदलकर फिर बनाना है तो JDK लगाएँ।',
      'te-Latn': 'Java bytecode ane instructions ni run chesedi JVM. Program run cheyadaniki JVM tho paatu libraries JRE lo untayi. JDK lo program build chese tools kuda untayi. Shop billing code marchi malli build cheyalante JDK install chesukondi.',
    },
  },
  {
    id: 'conversion', unit: 'type-casting',
    terms: ['casting', 'type conversion', 'type casting', 'cast', 'టైప్ కాస్టింగ్', 'टाइप कास्टिंग'],
    answers: {
      en: 'A cast explicitly asks Java to treat a value as another type. For a shift of 3.8 hours, (int) 3.8 gives 3 whole hours. It drops the fractional part, so use it only when the rule counts complete hours.',
      te: 'Java లో విలువని మరో రకంగా తీసుకోమని చెప్పడాన్ని కాస్టింగ్ అంటాం. పని సమయం 3.8 గంటలైతే (int) 3.8 అంటే 3 వస్తుంది. దశాంశం తర్వాతి భాగం పోతుంది కాబట్టి పూర్తి గంటలే లెక్కపెట్టాలంటేనే ఇలా వాడండి.',
      hi: 'कास्टिंग में Java को किसी मान को दूसरे प्रकार में लेने के लिए कहते हैं। काम के 3.8 घंटे हों तो (int) 3.8 से 3 मिलता है। दशमलव के बाद का हिस्सा हट जाता है इसलिए इसे तभी लें जब सिर्फ़ पूरे घंटे गिनने हों।',
      'te-Latn': 'Java lo value ni vere type ga teesukomani cheppadanni casting antam. Work time 3.8 hours ayithe (int) 3.8 ante 3 vasthundi. Point tarvatha unna part pothundi kabatti full hours matrame kavali ante ila vadandi.',
    },
  },
  {
    id: 'set', unit: 'sets',
    terms: ['set', 'sets', 'hashset', 'సెట్', 'सेट'],
    answers: {
      en: 'A Java Set keeps each distinct value once. If two people sign up with IDs 7 and 9 and ID 7 signs up again, the set still holds two IDs. Use size() to count unique registrations.',
      te: 'Java లో Set ఒకే విలువని ఒక్కసారే ఉంచుతుంది. 7, 9 నంబర్లతో ఇద్దరు నమోదు చేసుకున్నాక 7 మళ్లీ వచ్చినా రెండే ఉంటాయి. వేర్వేరు నంబర్లు ఎన్ని ఉన్నాయో size() తో చూడచ్చు.',
      hi: 'Java का Set हर अलग मान एक बार रखता है। अगर 7 और 9 नंबर के बाद 7 फिर दर्ज हुआ तो भी दो ही नंबर रहेंगे। size() से अलग नंबरों की गिनती मिलती है।',
      'te-Latn': 'Java lo Set oke value ni okkasare unchuthundi. 7, 9 numbers tho iddaru register chesukunnaka 7 malli vachina rende untayi. Enni different numbers unnayo size() tho chudachu.',
    },
  },
];
