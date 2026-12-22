type PythonNote = {
  id: string;
  terms: string[];
  unit: string;
  answers: Record<'en' | 'te' | 'hi' | 'te-Latn', string>;
};

export const pythonBasics: PythonNote[] = [
  {
    id: 'elif', unit: 'elif',
    terms: ['elif', 'else if', 'if elif', 'elif statement', 'if elif else', 'elif ante', 'ఎలిఫ్', 'ఎల్సిఫ్', 'एलिफ', 'एलिफ़'],
    answers: {
      en: 'Python tries an elif rule only if every earlier rule in the chain failed. A service desk sends waits of at least 60 minutes to a manager. The next rule elif minutes >= 30: sends a 35-minute wait to a reviewer. A 65-minute wait also meets this rule, but Python already chose the manager and skips the rest.',
      te: 'ముందున్న షరతులన్నీ తప్పినప్పుడే పైథాన్ elif షరతును చూస్తుంది. 60 నిమిషాలు లేదా అంతకంటే ఎక్కువ వేచి ఉంటే మేనేజర్‌కి పంపాలనుకోండి. తర్వాతి షరతు elif minutes >= 30: కాబట్టి 35 నిమిషాలు వేచి ఉన్నవారిని సమీక్షించే వ్యక్తికి పంపుతుంది. 65 నిమిషాలైతే మొదటి షరతే సరిపోతుంది కాబట్టి మిగతావి చూడదు.',
      hi: 'Python तभी elif की शर्त जाँचता है जब उससे पहले की सभी शर्तें गलत हों। मान लें कि 60 मिनट या उससे अधिक इंतज़ार करने वालों को मैनेजर के पास भेजते हैं। अगली शर्त elif minutes >= 30: के हिसाब से 35 मिनट से इंतज़ार कर रहे ग्राहक को समीक्षा टीम के पास भेजेंगे। 65 मिनट पर पहली शर्त ही सही है, इसलिए बाकी शर्तें नहीं जाँची जातीं।',
      'te-Latn': 'Mundu unna conditions anni false ayithene Python elif ni check chestundi. Oka customer 60 minutes leda ekkuva wait chesthe manager ki pampali. Tarvata elif lo kanisam 30 minutes wait chesara ani chustam. 35 minutes ayithe review team ki veltharu. 65 minutes ayithe first rule daggare manager ni select chesi migathavi skip chestundi.',
    },
  },
  {
    id: 'list', unit: 'list-copy',
    terms: ['list', 'lists', 'append', 'list append', 'list ante', 'list lo add', 'జాబితా', 'లిస్ట్', 'లిస్టులు', 'లిస్టు', 'అపెండ్', 'सूची', 'लिस्ट', 'अपेंड'],
    answers: {
      en: 'A list keeps items in order and allows repeats. Suppose orders holds ["A", "B"]. Running orders.append("A") adds another A at the end. Now print(orders) shows [\'A\', \'B\', \'A\'].',
      te: 'లిస్ట్ అంటే అంశాలను వరుసగా ఉంచే జాబితా. ఒకే అంశం మళ్లీ రావచ్చు. orders లో ["A", "B"] ఉన్నప్పుడు orders.append("A") చివర మరో Aని చేరుస్తుంది. ఇప్పుడు print(orders) అని రాస్తే [\'A\', \'B\', \'A\'] కనిపిస్తుంది.',
      hi: 'लिस्ट में चीज़ें क्रम से रहती हैं और एक ही चीज़ दोबारा आ सकती है। मान लें orders में ["A", "B"] है। orders.append("A") चलाने से अंत में एक और A जुड़ता है। अब print(orders) से [\'A\', \'B\', \'A\'] दिखता है।',
      'te-Latn': 'List ante items ni oka order lo unchadam. Oke item malli ravachu. Orders list peru orders anukondi. Andulo ["A", "B"] unte orders.append("A") chivarana inko A ni cherustundi. Ippudu print(orders) chesthe [\'A\', \'B\', \'A\'] kanipistundi.',
    },
  },
  {
    id: 'dictionary', unit: 'start-5',
    terms: ['dictionary', 'dictionaries', 'dict', 'key value pairs', 'dictionary ante', 'డిక్షనరీ', 'డిక్షనరి', 'నిఘంటువు', 'डिक्शनरी', 'शब्दकोश'],
    answers: {
      en: 'A dictionary pairs each lookup label, called a key, with a value. Imagine a team timesheet named minutes containing {"Web": 10, "Ops": 5}. In minutes["Web"], the key "Web" finds the value 10. You can look up the team by name without knowing its position.',
      te: 'డిక్షనరీలో ప్రతి పేరుకీ ఒక విలువ ఉంటుంది. ఆ పేరును కీ అంటారు. పని చేసిన సమయం చూపే minutes లో {"Web": 10, "Ops": 5} ఉందనుకోండి. minutes["Web"] అని అడిగితే జాబితాలో ఎక్కడుందో వెతకాల్సిన అవసరం లేకుండా Web జట్టు సమయం 10 అని తెలుస్తుంది.',
      hi: 'डिक्शनरी हर नाम को एक मान से जोड़ती है। इस नाम को कुंजी या key कहते हैं। मान लें कि minutes में टीम के काम का समय {"Web": 10, "Ops": 5} रखा है। minutes["Web"] से सीधे 10 मिलता है। इसके लिए टीम का क्रम जानना ज़रूरी नहीं है।',
      'te-Latn': 'Dictionary ante prathi peruki oka value ni jatha cheyadam. Aa peruni key antaru. Teams pani chesina time minutes lo {"Web": 10, "Ops": 5} ani undi anukondi. minutes["Web"] ani adigithe Web team ki 10 ani vastundi. Team ye position lo undo teliyalsina avasaram ledu.',
    },
  },
  {
    id: 'string', unit: 'string-slices',
    terms: ['string', 'strings', 'str', 'string slicing', 'slice', 'string ante', 'స్ట్రింగ్', 'స్ట్రింగ్స్', 'स्ट्रिंग', 'स्ट्रिंग्स'],
    answers: {
      en: 'A string is text made of characters in order. The quotes in "HYD-8" mark a tracking code as text. Python counts positions from zero, so "HYD-8"[0] gives "H". The slice "HYD-8"[:3] takes the first three characters and gives "HYD".',
      te: 'స్ట్రింగ్ అంటే అక్షరాలు, అంకెలు లేదా గుర్తులు వరుసగా ఉన్న వచనం. "HYD-8"లో కొటేషన్ గుర్తులు ఆ ట్రాకింగ్ కోడ్‌ను వచనంగా చూపిస్తాయి. పైథాన్ స్థానాలను సున్నా నుంచి లెక్కిస్తుంది కాబట్టి "HYD-8"[0] అంటే "H". "HYD-8"[:3] మొదటి మూడు అక్షరాలను తీసుకుని "HYD" ఇస్తుంది.',
      hi: 'स्ट्रिंग अक्षरों, अंकों या चिह्नों से बना पाठ है। "HYD-8" के उद्धरण चिह्न बताते हैं कि यह ट्रैकिंग कोड पाठ है। Python में स्थान की गिनती शून्य से शुरू होती है, इसलिए "HYD-8"[0] से "H" मिलता है। "HYD-8"[:3] पहले तीन अक्षर लेकर "HYD" देता है।',
      'te-Latn': 'String ante aksharalu, digits leda gurthulu varusaga unna text. "HYD-8" lo quotes aa tracking code text ani cheptayi. Python lo positions zero nunchi start avutayi kabatti "HYD-8"[0] ante "H". "HYD-8"[:3] modati moodu aksharalu teesukoni "HYD" istundi.',
    },
  },
  {
    id: 'errors', unit: 'error-messages',
    terms: ['error vasthe em cheyali', 'error vaste em cheyali', 'error vasthe emi cheyyali', 'error vaste em cheyyali',
      'error vasthe em cheyyali', 'what should i do if i get an error', 'what do i do if i get an error',
      'what to do if i get an error', 'what to do when i get an error', 'fix an error', 'read errors', 'error', 'errors', 'error message', 'error messages', 'read error messages', 'traceback', 'nameerror', 'name error', 'not defined', 'debugging', 'error ela', 'ఎర్రర్', 'లోపం', 'ట్రేస్‌బ్యాక్', 'एरर', 'त्रुटि', 'गड़बड़ी'],
    answers: {
      en: 'An error message tells you what went wrong. Read the last line of the error report first. If print(amount) raises NameError, Python could not find the name amount. Find the line number just above the message and check the earlier names. If the price was named cost, change the line to print(cost) and run it again.',
      te: 'ఎర్రర్ సందేశం ఏం తప్పు జరిగిందో చెబుతుంది. ముందుగా నివేదిక చివరి లైన్ చదవండి. print(amount) దగ్గర NameError వస్తే పైథాన్‌కు amount అనే పేరు దొరకలేదు. సందేశానికి కొంచెం పైన లైన్ నంబర్ చూసి ముందు వాడిన పేర్లు పరిశీలించండి. ధరకు cost అని పేరు పెట్టి ఉంటే print(cost) అని మార్చి మళ్లీ నడపండి.',
      hi: 'एरर संदेश बताता है कि क्या गलत हुआ। पहले रिपोर्ट की आखिरी पंक्ति पढ़ें। अगर print(amount) पर NameError आता है, तो Python को amount नाम नहीं मिला। संदेश के ठीक ऊपर पंक्ति संख्या देखें और पहले इस्तेमाल किए गए नाम जाँचें। अगर कीमत का नाम cost था तो print(cost) लिखकर फिर से चलाएँ।',
      'te-Latn': 'Error message ante em thappu jarigindo cheppe vivaram. Mundu report lo last line chadavandi. print(amount) daggara NameError vasthe Python ki amount ane peru dorakaledu. Message paina line number chusi mundu vadina perlu check cheyandi. Price ki cost ani peru petti unte print(cost) ani marchi malli run cheyandi.',
    },
  },
  {
    id: 'condition', unit: 'start-2',
    terms: ['if', 'else', 'if else', 'if and else', 'if else statement', 'conditional statements', 'if statement', 'else statement', 'condition', 'conditions', 'condition ante', 'షరతు', 'షరతులు', 'ఇఫ్ ఎల్స్', 'शर्त', 'कंडीशन', 'इफ एल्स'],
    answers: {
      en: 'A condition asks a yes or no question. The if block runs for yes and the else block runs for no. A shop uses if total >= 500: to give free delivery on orders of at least 500 rupees. Exactly 500 qualifies. At 499, the else block adds a 40-rupee fee.',
      te: 'షరతు అంటే అవును లేదా కాదు అని జవాబు చెప్పగల ప్రశ్న. అవును అయితే if భాగం, కాదు అయితే else భాగం నడుస్తుంది. ఒక దుకాణం if total >= 500: అని పరీక్షించి కనీసం 500 రూపాయల ఆర్డర్‌కు ఉచితంగా డెలివరీ చేస్తుంది. సరిగ్గా 500 అయినా ఉచితమే. 499 అయితే else భాగం 40 రూపాయల రుసుము కలుపుతుంది.',
      hi: 'शर्त एक सवाल है जिसका जवाब हाँ या नहीं होता है। हाँ होने पर if वाला हिस्सा चलता है और नहीं होने पर else वाला। दुकान में if total >= 500: का मतलब है कि कम से कम 500 रुपये के ऑर्डर पर डिलीवरी मुफ़्त है। ठीक 500 पर भी डिलीवरी मुफ़्त है। 499 पर else वाला हिस्सा 40 रुपये शुल्क जोड़ता है।',
      'te-Latn': 'Condition ante avunu leda kaadu ani cheppagalige prashna. Avunu ayithe if bhagam, kaadu ayithe else bhagam nadustundi. Order total kanisam 500 rupees unda ani if lo check chestam. Sarigga 500 ayina delivery free. 499 ayithe else lo 40 rupees fee kaluputam.',
    },
  },
  {
    id: 'print', unit: 'first-greeting',
    terms: ['print', 'printing', 'print statement', 'print function', 'print output', 'output', 'print ante', 'ప్రింట్', 'అవుట్‌పుట్', 'प्रिंट', 'आउटपुट'],
    answers: {
      en: 'In these exercises, print shows a value on the screen. Try print("Welcome") on a checkout screen. The customer sees Welcome without the quotes. Change the words inside the quotes to change the greeting.',
      te: 'ఈ సాధనలో print ఒక విలువను తెరపై చూపిస్తుంది. బిల్లు చెల్లించే తెరపై print("Welcome") ప్రయత్నించండి. కస్టమర్‌కి కొటేషన్లు లేకుండా Welcome కనిపిస్తుంది. పలకరింపు మార్చడానికి కొటేషన్ల మధ్య మాటలు మార్చండి.',
      hi: 'इन अभ्यासों में print किसी मान को स्क्रीन पर दिखाता है। बिलिंग स्क्रीन पर print("Welcome") आज़माएँ। ग्राहक को बिना उद्धरण चिह्नों के Welcome दिखता है। स्वागत संदेश बदलने के लिए उद्धरण चिह्नों के बीच के शब्द बदलें।',
      'te-Latn': 'Ee practice lo print oka value ni screen meeda chupistundi. Billing screen kosam print("Welcome") try cheyandi. Customer ki quotes lekunda Welcome kanipistundi. Vere greeting kavali ante quotes madhya unna matalu marchandi.',
    },
  },
  {
    id: 'input', unit: 'first-input',
    terms: ['input', 'user input', 'take input', 'keyboard input', 'input function', 'input output', 'input and output', 'input ante', 'ఇన్‌పుట్', 'ఇన్పుట్', 'इनपुट'],
    answers: {
      en: 'The input function waits for someone to type a line and returns it as text. A pickup counter can ask for a name with input("Name? "). Type Ravi and press Enter to supply "Ravi". Even if you type 12, Python receives the text "12".',
      te: 'input ఒక లైన్ టైప్ చేసే వరకు ఆగి దాన్ని వచనంగా తిరిగి ఇస్తుంది. ఆర్డర్ తీసుకునే దగ్గర input("Name? ") అని పేరు అడగవచ్చు. Ravi అని టైప్ చేసి Enter నొక్కితే "Ravi" వస్తుంది. 12 అని టైప్ చేసినా పైథాన్‌కు "12" అనే వచనమే వస్తుంది.',
      hi: 'input एक पंक्ति टाइप होने तक इंतज़ार करता है और उसे पाठ के रूप में लौटाता है। ऑर्डर लेते समय input("Name? ") से नाम पूछ सकते हैं। Ravi लिखकर Enter दबाएँ तो "Ravi" मिलता है। 12 लिखने पर भी Python को "12" पाठ के रूप में मिलता है।',
      'te-Latn': 'input ante evaraina oka line type chese varaku aagi aa line ni text ga ivvadam. Pickup counter lo input("Name? ") tho peru adagavachu. Ravi ani type chesi Enter nokkithe "Ravi" vastundi. 12 ani type chesina Python ki "12" ane text vastundi.',
    },
  },
  {
    id: 'comments', unit: 'first-comments',
    terms: ['comment', 'comments', 'commenting', 'hash symbol', 'comment ante', 'కామెంట్', 'కామెంట్లు', 'వ్యాఖ్య', 'कमेंट', 'कमेंट्स', 'टिप्पणी'],
    answers: {
      en: 'A comment is a note for someone reading the code. Outside a quoted string, # starts a comment that lasts to the end of the line. In print("Sent") # customer copy, only Sent appears on the delivery label. In print("Order #9"), the # is inside the text, so it appears too.',
      te: 'కామెంట్ అంటే కోడ్ చదివే వారికి రాసిన గమనిక. కొటేషన్ల బయట # నుంచి ఆ లైన్ చివరి వరకు ఉన్నది కామెంట్. print("Sent") # customer copy అని రాస్తే డెలివరీ లేబుల్‌పై Sent మాత్రమే కనిపిస్తుంది. print("Order #9") లో # కొటేషన్ల మధ్య ఉంది కాబట్టి అది కూడా కనిపిస్తుంది.',
      hi: 'कमेंट कोड पढ़ने वाले के लिए लिखा गया नोट है। उद्धरण चिह्नों के बाहर # से पंक्ति के अंत तक कमेंट होता है। print("Sent") # customer copy लिखने पर डिलीवरी लेबल पर केवल Sent दिखता है। print("Order #9") में # पाठ के अंदर है इसलिए वह भी दिखता है।',
      'te-Latn': 'Comment ante code chadive vallaki rasina note. Quotes bayata # nunchi aa line chivari varaku comment avutundi. print("Sent") # customer copy ani raste delivery label meeda Sent matrame kanipistundi. print("Order #9") lo # quotes madhya undi kabatti adi kuda kanipistundi.',
    },
  },
  {
    id: 'tuple', unit: 'tuple-unpacking',
    terms: ['tuple', 'tuples', 'tuple unpacking', 'tuple ante', 'టుపుల్', 'ట్యూపిల్', 'టపుల్', 'ట్యూపుల్', 'टपल', 'ट्यूपल', 'टुपल'],
    answers: {
      en: 'A tuple groups values in order. Once you create it, you cannot replace individual items. In the ticket pair ("B5", "ready"), the first item is the ticket code and the second is its status. Reading ("B5", "ready")[0] gives "B5" because counting starts at zero.',
      te: 'టుపుల్ కొన్ని విలువలను వరుసగా ఉంచుతుంది. ఒకసారి తయారు చేసిన తర్వాత దానిలోని ఒక అంశాన్ని వేరే దానితో మార్చలేరు. ("B5", "ready") జతలో మొదటిది టికెట్ కోడ్, రెండోది దాని స్థితి. లెక్క సున్నా నుంచి మొదలవుతుంది కాబట్టి ("B5", "ready")[0] అంటే "B5".',
      hi: 'टपल कई मानों को क्रम में रखता है। इसे बनाने के बाद इसकी किसी जगह का मान बदल नहीं सकते। ("B5", "ready") में पहला मान टिकट का कोड और दूसरा उसकी स्थिति है। गिनती शून्य से शुरू होती है, इसलिए ("B5", "ready")[0] से "B5" मिलता है।',
      'te-Latn': 'Tuple ante konni values ni oka order lo unche group. Oka sari create chesaka andulo okko item ni vere item tho marchaleru. ("B5", "ready") lo modatidi ticket code, rendodi daani status. Counting zero nunchi start avutundi kabatti ("B5", "ready")[0] ante "B5".',
    },
  },
  {
    id: 'set', unit: 'sets',
    terms: ['set', 'sets', 'unique values', 'remove duplicates', 'set ante', 'సెట్', 'సెట్లు', 'సెట్స్', 'సమితి', 'सेट', 'समुच्चय'],
    answers: {
      en: 'A set keeps each distinct value once. Suppose the service desk receives tickets A, B and A again. In len(set(["A", "B", "A"])), set removes the repeat and len counts what remains. The result is 2. Use a list if you need the original order and every repeat.',
      te: 'సెట్‌లో ఒక్కో విలువ ఒక్కసారే ఉంటుంది. సేవా కేంద్రానికి A, B, మళ్లీ A అనే టికెట్లు వచ్చాయనుకోండి. len(set(["A", "B", "A"])) లో set రెండో Aని తీసుకోదు, len మిగిలినవి లెక్కిస్తుంది. ఫలితం 2. వచ్చిన క్రమం, మళ్లీ వచ్చిన టికెట్లు కూడా కావాలంటే లిస్ట్ వాడండి.',
      hi: 'सेट में हर अलग मान एक बार रहता है। मान लें कि सेवा केंद्र को A, B और फिर A टिकट मिले। len(set(["A", "B", "A"])) में set दोबारा आए A को हटा देता है और len बचे हुए मान गिनता है। उत्तर 2 है। मूल क्रम और हर दोहराव चाहिए तो लिस्ट इस्तेमाल करें।',
      'te-Latn': 'Set ante prathi veru value ni okkasare unchadam. Help desk ki A, B, malli A ane tickets vachayi. len(set(["A", "B", "A"])) lo set rendosari vachina A ni pakkana pedutundi. len migilinavi lekka pedutundi kabatti result 2. Vachina order lone anni tickets kavali ante list vadandi.',
    },
  },
  {
    id: 'conversion', unit: 'type-conversion',
    terms: ['type conversion', 'type casting', 'typecasting', 'typecast', 'casting', 'convert text to a number', 'string to int', 'int function', 'int', 'conversion ante', 'number ga marchadam', 'టైప్ కన్వర్షన్', 'సంఖ్యగా', 'टाइप कन्वर्ज़न', 'टाइप कास्टिंग', 'संख्या में बदलना'],
    answers: {
      en: 'Type conversion turns a value into another kind of value. The order form returns "12" as text. Running int("12") gives the whole number 12, ready for calculations. Text like "twelve" cannot be read by int, so check the entry if Python reports ValueError.',
      te: 'టైప్ కన్వర్షన్ అంటే ఒక విలువను మరో రకమైన విలువగా మార్చడం. ఆర్డర్ ఫారం "12" అని వచనంగా ఇస్తుంది. int("12") దాన్ని లెక్కల్లో వాడగలిగే పూర్ణసంఖ్య 12గా మారుస్తుంది. "twelve" లాంటి పదాన్ని int చదవలేదు కాబట్టి ValueError వస్తే ఏం టైప్ చేశారో చూడండి.',
      hi: 'टाइप कन्वर्ज़न में एक तरह के मान को दूसरे तरह के मान में बदलते हैं। ऑर्डर फ़ॉर्म से "12" पाठ के रूप में आता है। int("12") से पूर्ण संख्या 12 मिलती है जिसे गणना में इस्तेमाल कर सकते हैं। int को "twelve" जैसा शब्द समझ नहीं आता, इसलिए ValueError दिखे तो दर्ज की गई जानकारी जाँचें।',
      'te-Latn': 'Type conversion ante oka rakam value ni inko rakamga marchadam. Order form nunchi "12" ane text vachindi. int("12") tho calculations ki panikoche whole number 12 vastundi. "twelve" ane padanni int chadavalekapothundi kabatti ValueError vasthe em type chesaro check cheyandi.',
    },
  },
  {
    id: 'indentation', unit: 'start-2',
    terms: ['indent', 'indentation', 'indented', 'indentation in if', 'indentationerror', 'indentation error', 'indentation ante', 'ఇండెంటేషన్', 'లైన్ ముందు ఖాళీలు', 'इंडेंटेशन', 'इंडेन्टेशन', 'शुरुआती खाली जगह'],
    answers: {
      en: 'Indentation is the space at the start of a line. Python uses it to group instructions. After if paid: put print("Ship") on the next line with four spaces before it. Only paid orders show Ship. A later print("Checked") lined up with if runs for every order.',
      te: 'ఇండెంటేషన్ అంటే లైన్ మొదట్లో వదిలే ఖాళీ. దాన్ని బట్టి పైథాన్ ఏ సూచనలు ఒకే గుంపులో ఉన్నాయో తెలుసుకుంటుంది. if paid: తర్వాతి లైన్‌లో నాలుగు ఖాళీలు వదిలి print("Ship") రాయండి. చెల్లింపు జరిగిన ఆర్డర్లకే Ship కనిపిస్తుంది. తర్వాత if తో సమానంగా మొదలయ్యే print("Checked") ప్రతి ఆర్డర్‌కీ నడుస్తుంది.',
      hi: 'इंडेंटेशन पंक्ति की शुरुआत में छोड़ी गई खाली जगह है। इससे Python समझता है कि कौन से निर्देश साथ हैं। if paid: के बाद अगली पंक्ति में चार स्पेस छोड़कर print("Ship") लिखें। केवल भुगतान हो चुके ऑर्डर पर Ship दिखता है। इसके बाद if की सीध में लिखा print("Checked") हर ऑर्डर के लिए चलता है।',
      'te-Latn': 'Indentation ante line modatlo vadile khaali. Daani batti Python ye instructions oke group lo unnayo telusukuntundi. if paid: tarvata next line lo naalugu spaces ichchi print("Ship") rayandi. Payment ayina orders ke Ship kanipistundi. Tarvata if tho samanga modalu pettina print("Checked") prathi order ki nadustundi.',
    },
  },
  {
    id: 'break', unit: 'loop-control',
    terms: ['break', 'break statement', 'break ante', 'బ్రేక్', 'బ్రేకు', 'ब्रेक'],
    answers: {
      en: 'Inside a loop, break ends the loop it belongs to. Imagine checking temperatures in order, looking for the first reading of at least 60. With [32, 68, 92], use break when you find 68. Python skips 92 and runs the next instruction after the loop.',
      te: 'లూప్‌లో break రాగానే ఆ లూప్ ముగుస్తుంది. ఉష్ణోగ్రతల్లో మొదటిసారి 60 లేదా అంతకంటే ఎక్కువ ఎప్పుడు వచ్చిందో వెతుకుతున్నారనుకోండి. [32, 68, 92] లో 68 దగ్గర break వాడండి. పైథాన్ 92 చూడకుండా లూప్ తర్వాతి సూచనకు వెళ్తుంది.',
      hi: 'लूप के अंदर break उस लूप को रोक देता है। मान लें कि तापमान की पहली ऐसी रीडिंग ढूँढनी है जो कम से कम 60 हो। [32, 68, 92] में 68 मिलने पर break चलाएँ। Python 92 को पढ़े बिना लूप के बाद वाला निर्देश चलाता है।',
      'te-Latn': 'Loop lo break vasthe aa loop akkade aagutundi. Kanisam 60 unna modati temperature reading kosam chustunnam anukondi. [32, 68, 92] lo 68 dorikaka break vadandi. Python 92 chudakunda loop tarvata unna instruction ki velthundi.',
    },
  },
  {
    id: 'continue', unit: 'loop-control',
    terms: ['continue', 'continue statement', 'continue ante', 'కంటిన్యూ', 'కంటిన్యు', 'कंटिन्यू', 'कन्टिन्यू'],
    answers: {
      en: 'In a loop, continue skips the rest of just this turn. Suppose a meter uses zero to mean a reading is missing. In a loop over [0, 32, 68], use continue when you see 0. You still process 32 and 68.',
      te: 'లూప్‌లో continue ప్రస్తుత వంతులో మిగిలిన పనిని మాత్రమే దాటేస్తుంది. ఒక మీటర్‌లో 0 అంటే రీడింగ్ అందలేదనుకోండి. [0, 32, 68] లూప్‌లో 0 చూసినప్పుడు continue వాడండి. తర్వాత 32, 68 రెండింటినీ పరిశీలిస్తారు.',
      hi: 'लूप में continue केवल इस बार का बचा हुआ काम छोड़ता है। मान लें कि मीटर में शून्य का मतलब है कि रीडिंग नहीं मिली। [0, 32, 68] पर लूप चलाते समय 0 दिखे तो continue इस्तेमाल करें। इसके बाद भी 32 और 68 दोनों पर काम होगा।',
      'te-Latn': 'Loop lo continue ante ee sari migilina pani matrame skip cheyadam. Oka meter lo zero ante reading raledu anukondi. [0, 32, 68] lo 0 daggara continue vadandi. Tarvata 32, 68 renditini check chestam.',
    },
  },
  {
    id: 'loop-control', unit: 'loop-control',
    terms: ['break or continue', 'break continue', 'continue break', 'break and continue', 'continue and break', 'break vs continue', 'continue vs break', 'difference between break and continue', 'difference between continue and break', 'break and continue statements', 'break continue difference', 'break ki continue ki difference', 'loop control', 'break ki continue ki', 'break mariyu continue', 'బ్రేక్ కంటిన్యూ', 'బ్రేక్ మరియు కంటిన్యూ', 'ब्रेक और कंटिन्यू', 'ब्रेक कंटिन्यू'],
    answers: {
      en: 'Use continue to skip one turn and break to leave the loop. A meter reports [0, 32, 68, 92], where 0 means missing. To find the first reading of at least 60, use continue at 0 and keep looking after 32. At 68 use break because you have your answer. The loop never checks 92.',
      te: 'ఒక్క వంతు దాటడానికి continue, లూప్ నుంచి బయటకు రావడానికి break వాడండి. మీటర్ [0, 32, 68, 92] చూపించింది, అందులో 0 అంటే రీడింగ్ రాలేదు. కనీసం 60 ఉన్న మొదటి రీడింగ్ కోసం 0 దగ్గర continue వాడి 32 తర్వాత కూడా వెతకండి. 68 దగ్గర సమాధానం దొరికింది కాబట్టి break వాడండి. లూప్ 92ని చూడదు.',
      hi: 'एक बार का काम छोड़ने के लिए continue और लूप से बाहर जाने के लिए break इस्तेमाल करें। मीटर ने [0, 32, 68, 92] दिखाया, जहाँ 0 का मतलब रीडिंग गायब है। कम से कम 60 वाली पहली रीडिंग खोजने के लिए 0 पर continue चलाएँ और 32 के बाद भी खोजें। 68 पर जवाब मिल गया, इसलिए break चलाएँ। लूप 92 तक नहीं पहुँचता।',
      'te-Latn': 'Oka turn skip cheyalante continue, loop nunchi bayataki raavalante break vadandi. Meter lo [0, 32, 68, 92] vachayi, ikkada 0 ante reading raledu. Kanisam 60 unna first reading kosam 0 daggara continue vadandi, 32 tarvata kuda vethakandi. 68 daggara answer dorikindi kabatti break vadandi. Loop 92 ni check cheyadu.',
    },
  },
];
