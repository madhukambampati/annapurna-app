import type { CourseNote } from './courseNotes';

export const rustNotes: CourseNote[] = [
  {
    id: 'variable', unit: 'start-1',
    terms: ['variable', 'variables', 'let', 'mut', 'let mut', 'mutability', 'వేరియబుల్', 'వేరియబుల్స్', 'चर', 'वेरिएबल'],
    answers: {
      en: 'A Rust variable gives a value a name with let. Add mut if you need to change that value. With let mut open = 5; a new ticket means open += 1; and the count becomes 6.',
      te: 'Rust లో let తో విలువకి పెట్టిన పేరే వేరియబుల్. విలువని మార్చాలంటే mut కూడా పెట్టండి. let mut open = 5; అని మొదలుపెట్టి కొత్త టికెట్ రాగానే open += 1; అంటే లెక్క 6 అవుతుంది.',
      hi: 'Rust में let किसी मान को एक नाम देता है। उसे बदलना हो तो mut भी लगाएँ। let mut open = 5; से शुरू करें तो एक नया टिकट आने पर open += 1; से गिनती 6 हो जाती है।',
      'te-Latn': 'Rust lo let tho value ki pettina pere variable. Aa value marchalante mut kuda pettandi. let mut open = 5; tho start chesi kottha ticket vasthe open += 1; ante count 6 avuthundi.',
    },
  },
  {
    id: 'print', unit: 'first-instructions',
    terms: ['print', 'printing', 'println', 'output', 'ప్రింట్', 'అవుట్‌పుట్', 'प्रिंट', 'आउटपुट'],
    answers: {
      en: 'In Rust, println! shows a line of text. For a driver, set let bay = "C4"; and use println!("{bay}"); to display C4. The braces insert the value and the exclamation mark belongs after println.',
      te: 'Rust లో println!() తో ఒక లైన్ చూపించవచ్చు. డ్రైవర్‌కి ఎక్కడ ఆగాలో చెప్పడానికి let bay = "C4"; అని పెట్టండి. println!("{bay}"); అంటే C4 వస్తుంది. బ్రేసుల్లో ఉన్న పేరు బదులు దాని విలువ వస్తుంది. println తర్వాత ఆశ్చర్యార్థక గుర్తు మర్చిపోవద్దు.',
      hi: 'Rust में println!() एक लाइन दिखाता है। ड्राइवर के लिए let bay = "C4"; रखें तो println!("{bay}"); से C4 दिखेगा। घुमावदार ब्रैकेट नाम की जगह उसका मान डालते हैं। println के बाद विस्मयादिबोधक चिह्न लगाना याद रखें।',
      'te-Latn': 'Rust lo println!() tho oka line chupinchachu. Driver ki ekkada aagalo cheppadaniki let bay = "C4"; ani pettandi. println!("{bay}"); ante C4 vasthundi. Braces lo unna peru badulu daani value vasthundi. println tarvatha exclamation mark marchipovaddu.',
    },
  },
  {
    id: 'input', unit: 'first-input',
    terms: ['input', 'argument', 'arguments', 'command line arguments', 'ఇన్‌పుట్', 'ఇన్పుట్', 'आर्गुमेंट', 'इनपुट'],
    answers: {
      en: 'Input is information a program receives. A Rust program can take a team name when it starts. In this exercise, cargo run -- "Sales Desk" passes Sales Desk as one entry. The quotes keep both words together.',
      te: 'ప్రోగ్రామ్‌కి ఇచ్చే వివరాలే ఇన్‌పుట్. Rust ప్రోగ్రామ్ మొదలుపెట్టేటప్పుడే టీమ్ పేరు ఇవ్వచ్చు. ఈ ఉదాహరణలో cargo run -- "Sales Desk" అంటే Sales Desk అనే పేరు వెళ్తుంది. కోట్స్ వల్ల రెండు మాటలూ కలిసే ఉంటాయి.',
      hi: 'प्रोग्राम को मिली जानकारी इनपुट है। Rust प्रोग्राम चलाते समय टीम का नाम दे सकते हैं। इस उदाहरण में cargo run -- "Sales Desk" से Sales Desk एक नाम बनकर मिलता है। उद्धरण चिह्न दोनों शब्दों को साथ रखते हैं।',
      'te-Latn': 'Program ki iche details ni input antam. Rust program start chesetappude team peru ivvachu. Ee example lo cargo run -- "Sales Desk" ante Sales Desk ane peru velthundi. Quotes valla rendu words kalise untayi.',
    },
  },
  {
    id: 'comments', unit: 'first-comments',
    terms: ['comment', 'comments', 'single line comment', 'కామెంట్', 'కామెంట్స్', 'कमेंट', 'टिप्पणी'],
    answers: {
      en: 'A comment explains code to a reader. In Rust, // outside quoted text starts a note that ends with the line. In let meals = 8; // staff only the count is 8 and the note never prints.',
      te: 'కోడ్ చదివేవాళ్లకి రాసే చిన్న నోటే కామెంట్. Rust లో కోట్స్ బయట // పెడితే అక్కడి నుంచి ఆ లైన్ చివరి వరకు కామెంట్ అవుతుంది. let meals = 8; // staff only లో భోజనాల లెక్క 8. staff only స్క్రీన్ మీద రాదు.',
      hi: 'कमेंट कोड पढ़ने वालों के लिए एक नोट है। Rust में उद्धरण चिह्नों के बाहर // से उसी लाइन के अंत तक कमेंट रहता है। let meals = 8; // staff only में खाने की गिनती 8 है और नोट नहीं छपता।',
      'te-Latn': 'Code chadive vallaki rase chinna note ni comment antam. Rust lo quotes bayata // pedithe akkadi nunchi aa line chivari varaku comment avuthundi. let meals = 8; // staff only lo meals count 8. staff only print avvadu.',
    },
  },
  {
    id: 'string', unit: 'string-append',
    terms: ['string', 'strings', 'str', 'string slice', 'స్ట్రింగ్', 'స్ట్రింగ్స్', 'स्ट्रिंग', 'स्ट्रिंग्स'],
    answers: {
      en: 'A string is text, such as the ticket label "INC-003". A Rust String owns its text, while &str lets you read a piece of text without owning it. Use let mut id = String::from("INC-"); and then id.push_str("003"); to build that label while keeping both zeros.',
      te: 'స్ట్రింగ్ అంటే "INC-003" లాంటి టెక్స్ట్. Rust లో String తన టెక్స్ట్‌ని తన దగ్గర ఉంచుకుంటుంది. &str తో టెక్స్ట్‌ని తీసుకోకుండానే చదవచ్చు. టికెట్ కోసం let mut id = String::from("INC-"); తర్వాత id.push_str("003"); అంటే రెండు సున్నాలూ అలాగే ఉంటాయి.',
      hi: 'स्ट्रिंग यानी "INC-003" जैसा टेक्स्ट। Rust में String अपने टेक्स्ट का मालिक होता है। &str से बिना मालिक बने टेक्स्ट पढ़ सकते हैं। टिकट के लिए let mut id = String::from("INC-"); के बाद id.push_str("003"); लिखें तो दोनों शून्य बचे रहेंगे।',
      'te-Latn': 'String ante "INC-003" laanti text. Rust lo String thana text ni thana daggara unchukuntundi. &str tho aa text ni teesukokundane chadavachu. Ticket kosam let mut id = String::from("INC-"); tarvatha id.push_str("003"); ante rendu sunnalu alage untayi.',
    },
  },
  {
    id: 'if', unit: 'start-2',
    terms: ['if', 'else', 'else if', 'if else', 'condition', 'conditions', 'ఇఫ్', 'ఇఫ్ ఎల్స్', 'షరతు', 'इफ', 'इफ एल्स', 'शर्त'],
    answers: {
      en: 'In Rust, if checks whether a rule is true. If it is false, else gives you another path. A support desk with the rule if waiting >= 5 calls for help at five waiting requests and keeps monitoring at four.',
      te: 'Rust లో if తో ఒక షరతు సరిపోతుందో చూస్తాం. సరిపోకపోతే else లోని పని జరుగుతుంది. if waiting >= 5 అనుకుంటే ఐదు రిక్వెస్టులు ఎదురు చూస్తుంటే టీమ్ సాయం అడుగుతుంది. నాలుగైతే ఇంకా గమనిస్తూ ఉంటుంది.',
      hi: 'Rust में if देखता है कि कोई शर्त सही है या नहीं। शर्त गलत हो तो else वाला काम होता है। अगर नियम if waiting >= 5 है तो पाँच अनुरोध कतार में होने पर टीम मदद बुलाती है। चार पर टीम निगरानी जारी रखती है।',
      'te-Latn': 'Rust lo if tho oka condition match avuthundo chustham. Avvakapothe else lo unna pani jaruguthundi. if waiting >= 5 ante aidu requests queue lo unte team help aduguthundi. Nalugu ayithe monitor chesthu untundi.',
    },
  },
  {
    id: 'loop', unit: 'start-3',
    terms: ['loop', 'loops', 'for', 'for loop', 'range', 'లూప్', 'ఫర్ లూప్', 'लूप', 'फॉर लूप'],
    answers: {
      en: 'A loop repeats instructions. In Rust, for batch in 1..=3 visits delivery batches 1, 2 and 3. The equals sign includes the last batch. With 1..3 only batches 1 and 2 run.',
      te: 'లూప్ అంటే ఒకే పని మళ్లీ మళ్లీ చేయించడం. Rust లో for batch in 1..=3 అంటే డెలివరీ బ్యాచ్‌లు 1, 2, 3 వస్తాయి. సమానం గుర్తు వల్ల చివరిది కూడా చేరుతుంది. 1..3 అయితే 1, 2 మాత్రమే వస్తాయి.',
      hi: 'लूप निर्देश दोहराता है। Rust में for batch in 1..=3 डिलीवरी के बैच 1, 2 और 3 पर चलता है। बराबर का चिह्न आखिरी बैच भी शामिल करता है। 1..3 से सिर्फ़ 1 और 2 आते हैं।',
      'te-Latn': 'Loop ante oke pani malli malli cheyinchadam. Rust lo for batch in 1..=3 ante delivery batches 1, 2, 3 vasthayi. Equal sign valla last batch kuda vasthundi. 1..3 ayithe 1, 2 matrame vasthayi.',
    },
  },
  {
    id: 'function', unit: 'start-4',
    terms: ['function', 'functions', 'fn', 'return', 'ఫంక్షన్', 'ఫంక్షన్లు', 'फ़ंक्शन', 'फंक्शन'],
    answers: {
      en: 'A function is a named set of instructions that Rust can run again. Define it with fn and call it with the inputs in parentheses. If remaining subtracts closed tickets from assigned tickets, remaining(7, 2) returns 5. The caller can print that value or use it in another calculation.',
      te: 'ఫంక్షన్ అంటే పేరు పెట్టి మళ్లీ వాడుకునే పని. Rust లో fn తో దాన్ని రాస్తాం. ఇచ్చిన టికెట్ల నుంచి పూర్తి చేసినవి తీసేస్తే ఎన్ని మిగిలాయో చెప్పే పని remaining అనుకుందాం. remaining(7, 2) అంటే 5 వస్తుంది. దాన్ని చూపించచ్చు లేదా మరో లెక్కకి వాడచ్చు.',
      hi: 'फ़ंक्शन निर्देशों का एक समूह है जिसे नाम से फिर चला सकते हैं। Rust में इसे fn से लिखते हैं। मान लें remaining दिए गए टिकटों में से पूरे हुए टिकट घटाता है। remaining(7, 2) से 5 मिलता है। इसे छाप सकते हैं या अगली गणना में लगा सकते हैं।',
      'te-Latn': 'Function ante peru petti malli vadukune pani. Rust lo fn tho daanni rastham. Ichina tickets nunchi close ayinavi teesesthe enni migilayo cheppe pani remaining anukundam. remaining(7, 2) ante 5 vasthundi. Aa value print cheyachu leda inko lekka ki vadachu.',
    },
  },
  {
    id: 'array', unit: 'arrays',
    terms: ['array', 'arrays', 'index', 'అరే', 'ఇండెక్స్', 'ऐरे', 'एरे'],
    answers: {
      en: 'A Rust array holds a fixed number of items of the same type. With let stock = [4, 7]; a shop can track two shelves. Positions start at zero, so stock[0] gives 4 and stock[1] gives 7.',
      te: 'Rust లో అరే అంటే ఒకే రకం విలువలు పెట్టే వరుస. ఇందులో ఎన్ని స్థానాలున్నాయో తర్వాత మార్చలేం. రెండు షెల్ఫుల్లో ఉన్న సరుకుకి let stock = [4, 7]; అని రాయచ్చు. లెక్క 0 నుంచి కాబట్టి stock[0] అంటే 4, stock[1] అంటే 7.',
      hi: 'Rust में ऐरे एक ही प्रकार की चीज़ें रखता है और उसकी लंबाई तय रहती है। दो शेल्फ़ का हिसाब let stock = [4, 7]; में रख सकते हैं। गिनती 0 से शुरू होती है इसलिए stock[0] से 4 और stock[1] से 7 मिलता है।',
      'te-Latn': 'Rust lo array ante oke rakam values pette varusa. Enni places unnayo tarvatha marchalem. Rendu shelves lo stock ki let stock = [4, 7]; ani rayachu. Count 0 nunchi kabatti stock[0] ante 4, stock[1] ante 7.',
    },
  },
  {
    id: 'list', unit: 'vectors',
    terms: ['list', 'lists', 'vector', 'vectors', 'vec', 'లిస్ట్', 'లిస్టు', 'లిస్టులో', 'జాబితా', 'వెక్టర్', 'लिस्ट', 'सूची', 'वेक्टर'],
    answers: {
      en: 'A Rust vector, written Vec, is an ordered list that can grow. Its items have the same type. With let jobs = vec![11, 12]; the first job is jobs[0], which gives 11.',
      te: 'Rust లో వెక్టర్ అంటే అవసరమైతే పెంచుకోగలిగే లిస్ట్. దాన్ని Vec అంటాం. అందులో అన్నీ ఒకే రకం విలువలు ఉంటాయి. let jobs = vec![11, 12]; అయితే మొదటి పని నంబర్ jobs[0] అంటే 11.',
      hi: 'Rust में वेक्टर यानी Vec एक ऐसी लिस्ट है जो क्रम रखती है और बढ़ सकती है। इसकी चीज़ें एक ही प्रकार की होती हैं। let jobs = vec![11, 12]; में पहला काम jobs[0] है जिसका नंबर 11 है।',
      'te-Latn': 'Rust lo vector ante avasaram ayithe penchukune list. Daanni Vec antam. Andulo anni oke rakam values untayi. let jobs = vec![11, 12]; ayithe first job number jobs[0] ante 11.',
    },
  },
  {
    id: 'list-add', unit: 'vectors',
    terms: ['push', 'append', 'add', 'add to list', 'add item', 'యాడ్', 'చేర్చాలి', 'జోడించాలి', 'जोड़ना', 'जोड़ें'],
    answers: {
      en: 'Use push to add an item to the end of a Rust vector. Start a waiting list with let mut jobs = vec![11, 12]; so you can change it. After jobs.push(19); the order is 11, 12, 19.',
      te: 'Rust లో వెక్టర్ చివరకి ఒకటి చేర్చాలంటే push వాడండి. పనుల లిస్ట్‌ని మార్చడానికి let mut jobs = vec![11, 12]; అని మొదలుపెట్టండి. jobs.push(19); తర్వాత వరుస 11, 12, 19 అవుతుంది.',
      hi: 'Rust में वेक्टर के अंत में कुछ जोड़ने के लिए push लगाएँ। काम की सूची बदल सकें इसलिए let mut jobs = vec![11, 12]; से शुरू करें। jobs.push(19); के बाद क्रम 11, 12, 19 होगा।',
      'te-Latn': 'Rust lo vector chivariki item add cheyalante push vadandi. Jobs list marchagaligela let mut jobs = vec![11, 12]; tho start cheyandi. jobs.push(19); tarvatha order 11, 12, 19 avuthundi.',
    },
  },
  {
    id: 'list-remove', unit: 'vectors',
    terms: ['remove', 'remove from list', 'delete item', 'remove item', 'తీయాలి', 'తీసేయాలి', 'తొలగించాలి', 'हटाना', 'हटाएँ', 'निकालना'],
    answers: {
      en: 'In Rust, remove takes an item out of a vector by position. Start with let mut jobs = vec![11, 12, 19]; and use jobs.remove(1); to remove the second job, 12. Positions start at zero. Check the position first because removing a missing position causes a panic that stops normal execution.',
      te: 'Rust వెక్టర్‌లో స్థానం చెప్పి remove తో ఒకటి తీసేయచ్చు. let mut jobs = vec![11, 12, 19]; లో jobs.remove(1); అంటే రెండో పని 12 పోతుంది. ఎందుకంటే లెక్క 0 నుంచి మొదలు. లేని స్థానం ఇస్తే పని మధ్యలో ఆగిపోతుంది కాబట్టి ముందు చూసుకోండి.',
      hi: 'Rust में remove वेक्टर से उसकी जगह के हिसाब से चीज़ हटाता है। let mut jobs = vec![11, 12, 19]; में jobs.remove(1); से दूसरा काम 12 हटता है। गिनती 0 से शुरू होती है। जगह पहले जाँच लें क्योंकि गलत जगह देने पर प्रोग्राम रुक सकता है।',
      'te-Latn': 'Rust vector lo position cheppi remove tho item teeseyachu. let mut jobs = vec![11, 12, 19]; lo jobs.remove(1); ante second job 12 pothundi. Endukante count 0 nunchi start avuthundi. Leni position isthe program aagipovachu kabatti mundu chusukondi.',
    },
  },
  {
    id: 'dictionary', unit: 'hash-maps',
    terms: ['dictionary', 'dictionaries', 'dict', 'map', 'hashmap', 'hash map', 'డిక్షనరీ', 'మ్యాప్', 'డిక్షనరి', 'डिक्शनरी', 'मैप', 'शब्दकोश'],
    answers: {
      en: 'In Rust a HashMap works like a dictionary. It links each lookup name, called a key, to a value. If you stored a tea price with prices.insert("tea", 20); then prices.get("tea") finds a reference to 20 inside Some. A missing key gives None.',
      te: 'Rust లో HashMap డిక్షనరీలా పనిచేస్తుంది. కీ అనే పేరుకి ఒక విలువ జత చేస్తాం. prices.insert("tea", 20); తర్వాత prices.get("tea") అంటే Some లో టీ ధర 20కి లింక్ వస్తుంది. పేరు దొరక్కపోతే None వస్తుంది.',
      hi: 'Rust में HashMap डिक्शनरी की तरह काम करता है। यह एक नाम यानी कुंजी को एक मान से जोड़ता है। prices.insert("tea", 20); के बाद prices.get("tea") से Some के अंदर दाम 20 का संदर्भ मिलता है। नाम न मिले तो None मिलता है।',
      'te-Latn': 'Rust lo HashMap dictionary laga pani chesthundi. Key ane peruki oka value jata chestham. prices.insert("tea", 20); tarvatha prices.get("tea") ante Some lo tea rate 20 ki reference vasthundi. Peru dorakkapothe None vasthundi.',
    },
  },
  {
    id: 'list-dictionary', unit: 'hash-maps',
    terms: ['list vs dictionary', 'list vs map', 'vec vs hashmap', 'లిస్ట్ మ్యాప్', 'लिस्ट मैप'],
    answers: {
      en: 'A Rust vector keeps items in order and a HashMap lets you look up a value by name. At a café, orders[0] can give you the first order, tea. Use prices.get("tea") to look up its price. If the menu has no tea entry, that lookup gives None.',
      te: 'Rust లో వెక్టర్ వరుసగా వస్తువులు ఉంచుతుంది. HashMap లో పేరుతో వెతుకుతాం. కేఫేలో orders[0] అంటే మొదటి ఆర్డర్ టీ అనుకుందాం. ధర కోసం prices.get("tea") వాడచ్చు. టీ లేకుంటే None వస్తుంది.',
      hi: 'Rust में वेक्टर चीज़ों का क्रम रखता है और HashMap में नाम से खोज सकते हैं। कैफ़े में orders[0] से पहला ऑर्डर चाय मिल सकता है। उसका दाम prices.get("tea") से खोजें। चाय दर्ज नहीं है तो None मिलेगा।',
      'te-Latn': 'Rust lo vector items ni order lo unchuthundi. HashMap lo perutho vethukutham. Cafe lo orders[0] ante first order tea anukundam. Rate kosam prices.get("tea") vadachu. Tea list lo lekapothe None vasthundi.',
    },
  },
  {
    id: 'errors', unit: 'step-debugging',
    terms: ['error', 'errors', 'exception', 'error message', 'debugging', 'code not working', 'ఎర్రర్', 'తప్పు', 'లోపం', 'एरर', 'त्रुटि', 'गलती'],
    answers: {
      en: 'Read the first Rust error and check the line it marks. For example, if a stock count needs to change, check whether its declaration needs mut. Fix one issue and run again. If the code runs but the total is wrong, step through until the first value differs from your own calculation.',
      te: 'మొదటి Rust ఎర్రర్ చదివి చూపించిన లైన్ చూడండి. ఉదాహరణకి సరుకు లెక్క మార్చాలంటే పేరు పెట్టిన చోట mut కావాలేమో చూడండి. ఒక్క సమస్య సరిచేసి మళ్లీ నడపండి. కోడ్ నడిచినా లెక్క తప్పితే ఒక్కో లైన్ చూస్తూ మీ లెక్కకి ఎక్కడ తేడా వచ్చిందో గమనించండి.',
      hi: 'पहला Rust एरर पढ़कर बताई गई लाइन देखें। जैसे सामान की गिनती बदलनी हो तो जाँचें कि नाम बनाते समय mut चाहिए था या नहीं। एक गलती सुधारकर फिर चलाएँ। प्रोग्राम चले पर हिसाब गलत हो तो हर कदम पर अपनी गिनती से मिलाकर पहली गड़बड़ी खोजें।',
      'te-Latn': 'First Rust error chadivi chupinchina line chudandi. Example ki stock count marchalante peru pettina chota mut kavali emo chudandi. Oka problem fix chesi malli run cheyandi. Code run ayina lekka thappithe line by line chusthu mee count ki ekkada theda vachindo gamaninchandi.',
    },
  },
  {
    id: 'syntax-error', unit: 'first-comments',
    terms: ['syntax', 'syntaxerror', 'syntax error', 'semicolon', 'సింటాక్స్', 'సెమికోలన్', 'सिंटैक्स', 'सेमीकोलन'],
    answers: {
      en: 'A syntax error means Rust cannot read the code as written. Check the marked line and the one above it for a missing quote or bracket. If you wrote println!("Ready" on a dispatch screen, close the call with println!("Ready"); and try again.',
      te: 'సింటాక్స్ ఎర్రర్ అంటే రాసిన కోడ్‌ని Rust చదవలేకపోయింది. చూపించిన లైన్‌లో, పై లైన్‌లో కోట్ లేదా బ్రాకెట్ మిస్ అయ్యాయేమో చూడండి. పార్సిల్ సిద్ధమని చూపించడానికి println!("Ready" అని రాస్తే చివర బ్రాకెట్ పెట్టి println!("Ready"); అని మళ్లీ నడపండి.',
      hi: 'सिंटैक्स एरर का मतलब है कि Rust कोड को इस रूप में पढ़ नहीं पा रहा। बताई गई लाइन और उससे पिछली लाइन पर छूटा हुआ उद्धरण चिह्न या ब्रैकेट देखें। पार्सल तैयार होने पर println!("Ready" लिखा था तो ब्रैकेट बंद करके println!("Ready"); फिर चलाएँ।',
      'te-Latn': 'Syntax error ante rasina code ni Rust chadavalekapoyindi. Chupinchina line lo, daani paina line lo quote leda bracket miss ayindemo chudandi. Parcel ready ani chupinchalante println!("Ready" chivara bracket petti println!("Ready"); ani malli run cheyandi.',
    },
  },
  {
    id: 'name-error', unit: 'first-instructions',
    terms: ['cannot find value', 'cannot find value in this scope', 'unknown variable', 'name error', 'case sensitive', 'capital letters', 'పేరు', 'పెద్ద అక్షరాలు', 'नाम', 'बड़े अक्षर'],
    answers: {
      en: 'Rust must be able to find a name where you use it. Check the spelling, capital letters and the block of code where you created it. If the label is let bay = "D3"; then println!("{bay}"); works, but Bay is a different name.',
      te: 'Rust లో వాడిన చోట ఆ పేరు కనిపించాలి. స్పెల్లింగ్, పెద్ద చిన్న అక్షరాలు, పేరు ఏ బ్రేసుల్లో పెట్టారో చూడండి. let bay = "D3"; అని పెట్టి println!("{bay}"); అంటే D3 వస్తుంది. Bay వేరే పేరు.',
      hi: 'Rust को नाम उस जगह मिलना चाहिए जहाँ आप उसे लिख रहे हैं। वर्तनी, बड़े और छोटे अक्षर और वह ब्लॉक जाँचें जहाँ नाम बनाया। let bay = "D3"; के बाद println!("{bay}"); से D3 दिखता है। Bay एक अलग नाम है।',
      'te-Latn': 'Rust lo vadina chota aa peru kanipinchali. Spelling, capital letters, peru ye braces lo pettaro chudandi. let bay = "D3"; ani petti println!("{bay}"); ante D3 vasthundi. Bay vere peru.',
    },
  },
  {
    id: 'type', unit: 'scalar-compound',
    terms: ['type', 'types', 'data type', 'data types', 'scalar', 'compound type', 'టైప్', 'డేటా టైప్', 'टाइप', 'डेटा टाइप'],
    answers: {
      en: 'A type tells Rust what kind of value it has and what it can do with it. A parcel weight can be a whole number, such as 20. A label can group a code and a weight in a pair like ("A", 20). Only the weight belongs in the delivery total.',
      te: 'విలువ ఎలాంటిది, దాంతో ఏం చేయచ్చో Rust కి టైప్ చెప్తుంది. పార్సిల్ బరువు 20 లాంటి సంఖ్య కావచ్చు. లేబుల్ మీద కోడ్, బరువు కలిపి ("A", 20) అని జతగా పెట్టచ్చు. మొత్తం బరువు లెక్కకి అందులో 20 మాత్రమే తీసుకుంటాం.',
      hi: 'टाइप Rust को बताता है कि मान कैसा है और उससे क्या कर सकते हैं। पार्सल का वज़न 20 जैसी पूरी संख्या हो सकता है। लेबल पर कोड और वज़न की जोड़ी ("A", 20) रख सकते हैं। कुल वज़न जोड़ते समय सिर्फ़ 20 लेंगे।',
      'te-Latn': 'Value elantidi, daanitho em cheyacho Rust ki type chepthundi. Parcel weight 20 laanti number avvachu. Label meeda code, weight kalipi ("A", 20) ani jata ga pettachu. Total weight ki andulo 20 matrame teesukuntam.',
    },
  },
  {
    id: 'break', unit: 'loop-control',
    terms: ['break', 'continue', 'break continue', 'break vs continue', 'బ్రేక్', 'కంటిన్యూ', 'ब्रेक', 'कंटिन्यू'],
    answers: {
      en: 'In a Rust loop, continue skips the rest of this turn and break leaves the loop. Suppose a zero means a missing scan in [6, 0, 2]. Using continue at zero lets you add 6 and 2 to get 8. Using break at zero stops the total at 6.',
      te: 'Rust లూప్‌లో continue అంటే ఈసారి మిగిలిన పని దాటేయడం. break అంటే లూప్ నుంచి బయటకి రావడం. [6, 0, 2] లో 0 అంటే స్కాన్ కాలేదనుకుందాం. 0 దగ్గర continue వాడితే 6, 2 కలిపి 8 వస్తుంది. break వాడితే 6 దగ్గరే ఆగిపోతుంది.',
      hi: 'Rust लूप में continue इस बार का बाकी काम छोड़ता है और break लूप रोक देता है। मान लें [6, 0, 2] में 0 छूटा हुआ स्कैन है। 0 पर continue से 6 और 2 जुड़कर 8 मिलते हैं। break से हिसाब 6 पर रुक जाता है।',
      'te-Latn': 'Rust loop lo continue ante ee sari migilina pani daateyadam. break ante loop nunchi bayataki ravadam. [6, 0, 2] lo 0 ante scan avvaledu anukundam. 0 daggara continue vadithe 6, 2 kalipi 8 vasthundi. break vadithe 6 daggare aagipothundi.',
    },
  },
  {
    id: 'ownership', unit: 'start-5',
    terms: ['ownership', 'owner', 'move', 'move semantics', 'ఓనర్‌షిప్', 'ఓనర్షిప్', 'యాజమాన్యం', 'ओनरशिप', 'स्वामित्व'],
    answers: {
      en: 'Ownership determines who is responsible for a Rust value. Think of handing over the only copy of a ticket. If title owns a String, let saved = title; moves that String to saved. Use saved from then on because title can no longer access that text.',
      te: 'Rust లో ఒక విలువ ఎవరి బాధ్యతో చెప్పేదే ఓనర్‌షిప్. మీ దగ్గర ఉన్న ఒక్క టికెట్ ఇంకొకరికి ఇచ్చినట్టు అనుకోండి. title దగ్గర String ఉంటే let saved = title; తర్వాత అది saved దగ్గర ఉంటుంది. ఆ టెక్స్ట్ కోసం ఇకపై saved వాడాలి.',
      hi: 'Rust में ओनरशिप तय करती है कि किसी मान की ज़िम्मेदारी किसके पास है। सोचिए कि आपने अपना इकलौता टिकट किसी को दे दिया। अगर title के पास String है तो let saved = title; से वह saved को मिलती है। अब उस टेक्स्ट के लिए saved इस्तेमाल करें।',
      'te-Latn': 'Rust lo oka value evari baadhyatho cheppede ownership. Mee daggara unna okka ticket inkokariki ichinattu anukondi. title daggara String unte let saved = title; tarvatha adi saved daggara untundi. Aa text kosam ika saved vadali.',
    },
  },
  {
    id: 'borrow', unit: 'start-5',
    terms: ['borrow', 'borrowing', 'reference', 'references', 'బారోయింగ్', 'రెఫరెన్స్', 'बॉरोइंग', 'उधार', 'रेफरेंस'],
    answers: {
      en: 'Borrowing lets you use a Rust value without taking ownership. Imagine reading a ticket while the customer holds it. With let preview = &saved; the preview can read the ticket text and saved still owns it.',
      te: 'Rust లో బారోయింగ్ అంటే విలువని మన దగ్గరకి తీసుకోకుండా వాడుకోవడం. కస్టమర్ చేతిలో టికెట్ ఉండగానే మీరు దాన్ని చదివినట్టు. let preview = &saved; అంటే preview తో టెక్స్ట్ చదవచ్చు. అది ఇంకా saved దగ్గరే ఉంటుంది.',
      hi: 'Rust में बॉरोइंग से आप मालिक बने बिना मान का इस्तेमाल कर सकते हैं। जैसे ग्राहक के हाथ में टिकट है और आप उसे वहीं पढ़ते हैं। let preview = &saved; लिखने से preview टेक्स्ट पढ़ सकता है और saved उसका मालिक रहता है।',
      'te-Latn': 'Rust lo borrowing ante value ni mana daggaraki teesukokunda vadukovadam. Customer chethilo ticket undagane meeru daanni chadivinattu. let preview = &saved; ante preview tho text chadavachu. Adi inka saved daggare untundi.',
    },
  },
  {
    id: 'struct', unit: 'struct-methods',
    terms: ['struct', 'structs', 'structure', 'class', 'classes', 'object', 'method', 'స్ట్రక్ట్', 'క్లాస్', 'स्ट्रक्ट', 'क्लास'],
    answers: {
      en: 'Rust uses a struct to group related values under field names. A Shipment could have weight and distance fields. Rust uses an impl block to add methods such as calculating a fee. These are separate pieces you might see together in a class in another language.',
      te: 'Rust లో ఒక్కో వివరానికి పేరు పెట్టి వాటిని కలిపి ఉంచేదే struct. Shipment లో బరువు, దూరం ఉండచ్చు. డెలివరీ ఫీజు లెక్కించే పని impl లో రాయచ్చు. వేరే భాషలో క్లాస్‌లో కలిపి చూసేవి ఇక్కడ విడిగా రాస్తాం.',
      hi: 'Rust में struct जुड़ी हुई जानकारी को अलग नामों के साथ रखता है। Shipment में वज़न और दूरी रख सकते हैं। शुल्क निकालने जैसा मेथड impl में लिखते हैं। दूसरी भाषाओं में एक क्लास में मिलने वाली ये चीज़ें यहाँ अलग लिखते हैं।',
      'te-Latn': 'Rust lo okko detail ki peru petti vatini kalipi unchede struct. Shipment lo weight, distance undachu. Delivery fee calculate chese pani impl lo rayachu. Vere language lo class lo kalipi chusevi ikkada vidiga rastham.',
    },
  },
  {
    id: 'tuple', unit: 'scalar-compound',
    terms: ['tuple', 'tuples', 'టుపుల్', 'ట్యూపిల్', 'टपल', 'ट्यूपल'],
    answers: {
      en: 'A Rust tuple groups a fixed number of values that can have different types. A parcel label might be let label = ("A", 20); with a code and a weight. Count positions from zero, so label.0 gives "A" and label.1 gives 20.',
      te: 'Rust లో టుపుల్ అంటే వేర్వేరు రకాల విలువల్ని కూడా కలిపి పెట్టే గ్రూప్. ఎన్ని ఉంటాయో ముందే నిర్ణయిస్తాం. పార్సిల్ కోడ్, బరువు కోసం let label = ("A", 20); అనుకోండి. లెక్క 0 నుంచి కాబట్టి label.0 అంటే "A", label.1 అంటే 20.',
      hi: 'Rust में टपल तय संख्या में मान रखता है जिनके प्रकार अलग हो सकते हैं। पार्सल का कोड और वज़न let label = ("A", 20); में रखें। गिनती 0 से शुरू होती है इसलिए label.0 से "A" और label.1 से 20 मिलेगा।',
      'te-Latn': 'Rust lo tuple ante vere vere types values ni kuda kalipi pette group. Enni untayo mundhe fix chestham. Parcel code, weight kosam let label = ("A", 20); anukondi. Count 0 nunchi kabatti label.0 ante "A", label.1 ante 20.',
    },
  },
  {
    id: 'result', unit: 'result',
    terms: ['result', 'ok and err', 'error handling', 'రిజల్ట్', 'परिणाम', 'रिजल्ट'],
    answers: {
      en: 'Rust uses Result when an operation might fail. Ok holds a successful value and Err holds the problem. Reading a quantity from "6" can give Ok(6), while "six" needs an error path. Ask for a correction before updating stock.',
      te: 'పని కుదరవచ్చు లేదా తప్పు రావచ్చు అనుకుంటే Rust లో Result వాడతాం. కుదిరితే Ok లో విలువ, తప్పైతే Err లో సమస్య వివరాలు వస్తాయి. సరుకు లెక్క "6" అయితే Ok(6) రావచ్చు. "six" అయితే లెక్క మార్చే ముందు సరిచేయమని అడగండి.',
      hi: 'Rust में कोई काम असफल हो सकता है तो Result इस्तेमाल करते हैं। Ok में सही मान और Err में समस्या की जानकारी होती है। मात्रा "6" हो तो Ok(6) मिल सकता है। "six" आए तो सामान की गिनती बदलने से पहले सुधार माँगें।',
      'te-Latn': 'Pani avvachu leda error ravachu anukunte Rust lo Result vadatham. Ayithe Ok lo value, thappaithe Err lo problem details vasthayi. Stock count "6" ayithe Ok(6) ravachu. "six" ayithe count marche mundu correct cheyamani adagandi.',
    },
  },
  {
    id: 'trait', unit: 'traits',
    terms: ['trait', 'traits', 'ట్రెయిట్', 'ట్రైట్', 'ट्रेट'],
    answers: {
      en: 'A Rust trait describes behavior that different types can provide. A shipping trait could ask each delivery option for its fee. A bike and a van can use the same method name while calculating different charges.',
      te: 'Rust లో ట్రెయిట్ అంటే వేర్వేరు రకాలు ఏ పని చేయగలవో చెప్పే పద్ధతి. డెలివరీకి ఎంత ఖర్చు అవుతుందో చెప్పమని అడగచ్చు. బైక్‌కి, వ్యాన్‌కి ఒకే మెథడ్ పేరు ఉన్నా లెక్క వేరుగా ఉండచ్చు.',
      hi: 'Rust में ट्रेट बताता है कि अलग प्रकार कौन सा काम कर सकते हैं। डिलीवरी का ट्रेट हर साधन से उसका शुल्क पूछ सकता है। बाइक और वैन एक ही मेथड नाम रखते हुए अलग हिसाब लगा सकते हैं।',
      'te-Latn': 'Rust lo trait ante vere vere types ye pani cheyagalavo cheppe paddhathi. Delivery ki entha kharchu avuthundo cheppamani adagachu. Bike ki, van ki oke method peru unna lekka veruga undachu.',
    },
  },
  {
    id: 'cargo', unit: 'first-tools',
    terms: ['cargo', 'rustc', 'cargo vs rustc', 'కార్గో', 'कार्गो'],
    answers: {
      en: 'Cargo manages a Rust project and rustc translates Rust code into a program your computer can run. Cargo calls rustc when a build is needed. For a dispatch app, open its project folder and use cargo run to build and run it on your computer.',
      te: 'Rust లో ప్రాజెక్ట్ పనుల్ని Cargo చూసుకుంటుంది. కోడ్‌ని కంప్యూటర్ నడపగలిగేలా మార్చేది rustc. అవసరమైనప్పుడు Cargo నే rustc ని పిలుస్తుంది. పార్సిళ్లు పంపే యాప్‌ని మీ కంప్యూటర్‌లో నడపాలంటే ప్రాజెక్ట్ ఫోల్డర్‌లో cargo run వాడండి.',
      hi: 'Cargo एक Rust प्रोजेक्ट सँभालता है और rustc कोड को कंप्यूटर पर चलने वाले प्रोग्राम में बदलता है। ज़रूरत पड़ने पर Cargo खुद rustc को बुलाता है। पार्सल भेजने वाला ऐप अपने कंप्यूटर पर चलाने के लिए उसके प्रोजेक्ट फ़ोल्डर में cargo run लिखें।',
      'te-Latn': 'Rust lo project panulni Cargo chusukuntundi. Code ni computer run cheyagaligela marchede rustc. Avasaram ayinappudu Cargo ne rustc ni pilusthundi. Parcel pampinche app ni mee computer lo run cheyalante project folder lo cargo run vadandi.',
    },
  },
];
