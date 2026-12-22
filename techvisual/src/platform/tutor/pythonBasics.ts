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
      te: 'పైథాన్‌లో elif అంటే “అది కాకపోతే ఇది చూడు” అని చెప్పడం. కస్టమర్ 60 నిమిషాలైనా వేచి ఉంటే మేనేజర్‌కి పంపాలనుకుందాం. ఆ లెక్క సరిపోకపోతేనే elif దగ్గర 30 నిమిషాలైనా అయ్యాయా అని చూస్తాం. 35 నిమిషాలైతే రివ్యూ టీమ్‌కి పంపుతాం. 65 అయితే మొదటి లెక్కే సరిపోతుంది కాబట్టి నేరుగా మేనేజర్‌కి వెళ్తారు.',
      hi: 'Python तभी elif की शर्त जाँचता है जब उससे पहले की सभी शर्तें गलत हों। मान लें कि 60 मिनट या उससे अधिक इंतज़ार करने वालों को मैनेजर के पास भेजते हैं। अगली शर्त elif minutes >= 30: के हिसाब से 35 मिनट से इंतज़ार कर रहे ग्राहक को समीक्षा टीम के पास भेजेंगे। 65 मिनट पर पहली शर्त ही सही है, इसलिए बाकी शर्तें नहीं जाँची जातीं।',
      'te-Latn': 'Python lo elif ante “adi kaakapothe idi chudu” ani cheppadam. Customer kanisam 60 minutes wait chesthe manager ki pampali anukundam. Adi kakapothene elif daggara 30 minutes aina ayyaya ani chustam. 35 minutes ayithe review team ki pampistam. 65 minutes ayithe first rule lone manager ki pampestam.',
    },
  },
  {
    id: 'list', unit: 'list-copy',
    terms: ['list', 'lists', 'append', 'list append', 'append to list', 'add to a list', 'append method', 'list lo append', 'list ante', 'list lo add', 'జాబితా', 'లిస్ట్', 'లిస్టులు', 'లిస్టు', 'అపెండ్', 'सूची', 'लिस्ट', 'अपेंड'],
    answers: {
      en: 'A list keeps items in the order you add them. Start with orders = ["A", "B"]. Run orders.append("R1") to add a new order at the end. On the next line, print(orders) shows [\'A\', \'B\', \'R1\']. If printing append gives you None, print the list instead because append changes it in place.',
      te: 'లిస్ట్‌లో మనం చేర్చిన క్రమంలోనే ఆర్డర్లు ఉంటాయి. orders అనే లిస్ట్‌లో ప్రస్తుతం ["A", "B"] ఉన్నాయనుకోండి. చివర్లో కొత్త ఆర్డర్ చేర్చాలంటే orders.append("R1") అని రాయండి. తర్వాతి లైన్‌లో print(orders) అని రాస్తే [\'A\', \'B\', \'R1\'] కనిపిస్తుంది. None కనిపిస్తే append చేసిన లైన్‌ని అలాగే ఉంచి, print లో orders ఒక్కటే ఇవ్వండి.',
      hi: 'लिस्ट में चीज़ें उसी क्रम में रहती हैं जिसमें आप उन्हें जोड़ते हैं। पहले orders = ["A", "B"] लिखें। अंत में नया ऑर्डर जोड़ने के लिए orders.append("R1") चलाएँ। अगली पंक्ति में print(orders) से [\'A\', \'B\', \'R1\'] दिखेगा। अगर append का नतीजा छापने पर None दिखे तो लिस्ट छापें, क्योंकि append उसी लिस्ट को बदलता है।',
      'te-Latn': 'List lo manam add chesina order lone items untayi. orders ane list lo ["A", "B"] unnayi anukundam. Chivarana inko order add cheyadaniki orders.append("R1") ani rayandi. Next line lo print(orders) chesthe [\'A\', \'B\', \'R1\'] kanipistundi. None vasthe append ni separate line lo petti, print lo orders okkate ivvandi.',
    },
  },
  {
    id: 'dictionary', unit: 'start-5',
    terms: ['dictionary', 'dictionaries', 'dict', 'key value pairs', 'dictionary ante', 'డిక్షనరీ', 'డిక్షనరి', 'నిఘంటువు', 'डिक्शनरी', 'शब्दकोश'],
    answers: {
      en: 'A dictionary pairs each lookup label, called a key, with a value. Imagine a team timesheet named minutes containing {"Web": 10, "Ops": 5}. In minutes["Web"], the key "Web" finds the value 10. You can look up the team by name without knowing its position.',
      te: 'డిక్షనరీలో పేరు చెబితే దానికి సంబంధించిన విలువ దొరుకుతుంది. కాల్స్‌కి ఏ టీమ్ ఎంత టైమ్ ఇచ్చిందో minutes లో {"Web": 10, "Ops": 5} అని రాశామనుకోండి. Web టీమ్ ఎన్ని నిమిషాలు మాట్లాడింది? minutes["Web"] అని అడిగితే 10 వస్తుంది. ఇక్కడ "Web"ని కీ అంటారు.',
      hi: 'डिक्शनरी हर नाम को एक मान से जोड़ती है। इस नाम को कुंजी या key कहते हैं। मान लें कि minutes में टीम के काम का समय {"Web": 10, "Ops": 5} रखा है। minutes["Web"] से सीधे 10 मिलता है। इसके लिए टीम का क्रम जानना ज़रूरी नहीं है।',
      'te-Latn': 'Dictionary lo oka peru isthe daaniki sambandinchina value vastundi. Calls ki ye team entha time ichindo minutes lo {"Web": 10, "Ops": 5} ani rasam anukundam. Web team enni minutes matladindi? minutes["Web"] ani adigithe 10 vastundi. Ikkada "Web" ni key antaru.',
    },
  },
  {
    id: 'string', unit: 'string-slices',
    terms: ['string', 'strings', 'str', 'string slicing', 'slice', 'string ante', 'స్ట్రింగ్', 'స్ట్రింగ్స్', 'स्ट्रिंग', 'स्ट्रिंग्स'],
    answers: {
      en: 'A string is a piece of text, like your name or a parcel code. The quotes in "HYD-8" tell Python to treat the code as text. To read the first letter, try "HYD-8"[0]. Python starts counting at zero, so you get "H".',
      te: 'స్ట్రింగ్ అంటే టెక్స్ట్. మీ పేరు కావచ్చు, "HYD-8" లాంటి పార్సిల్ కోడ్ కావచ్చు. "HYD-8"ని కోట్స్‌లో రాస్తే పైథాన్ దాన్ని టెక్స్ట్‌గా చదువుతుంది. మొదటి అక్షరం కావాలంటే "HYD-8"[0] అని రాయండి. పైథాన్ సున్నా నుంచి లెక్కపెడుతుంది కాబట్టి H వస్తుంది.',
      hi: 'स्ट्रिंग का मतलब है टेक्स्ट, जैसे आपका नाम या पार्सल का कोड। "HYD-8" के दोनों तरफ़ के चिह्न Python को बताते हैं कि यह टेक्स्ट है। पहला अक्षर पढ़ने के लिए "HYD-8"[0] आज़माएँ। Python शून्य से गिनता है इसलिए "H" मिलता है।',
      'te-Latn': 'String ante text. Mee peru kavachu, "HYD-8" laanti parcel code kavachu. "HYD-8" ani quotes lo rasthe Python daanni text ga chadavutundi. First letter kavali ante "HYD-8"[0] ani rayandi. Python zero nunchi count chestundi kabatti H vastundi.',
    },
  },
  {
    id: 'errors', unit: 'error-messages',
    terms: ['read a traceback', 'read a python error', 'error vaste ela', 'ఎర్రర్ వస్తే ఏం చేయాలి', 'एरर आए तो क्या करें', 'error vasthe em cheyali', 'error vaste em cheyali', 'error vasthe emi cheyyali', 'error vaste em cheyyali',
      'error vasthe em cheyyali', 'what should i do if i get an error', 'what do i do if i get an error',
      'what to do if i get an error', 'what to do when i get an error', 'fix an error', 'read errors', 'error', 'errors', 'error message', 'error messages', 'read error messages', 'traceback', 'nameerror', 'name error', 'not defined', 'debugging', 'error ela', 'ఎర్రర్', 'లోపం', 'ట్రేస్‌బ్యాక్', 'एरर', 'त्रुटि', 'गड़बड़ी'],
    answers: {
      en: 'Read the last line of the error message first. “NameError: name \'stock\' is not defined” means Python cannot find a value called stock. Look just above it for the line number. In the packing exercise, line 1 names the parcel count received, so replace stock on line 3 with received. Run both deliveries again and check that adding one spare gives 5 for 4 parcels and 8 for 7.',
      te: 'ఎర్రర్ వస్తే ముందు చివరి లైన్ చదవండి. “NameError: name \'stock\' is not defined” అంటే పైథాన్‌కి stock అనే పేరు దొరకలేదు. మెసేజ్ పైన లైన్ నంబర్ చూసి ఆ లైన్‌కి వెళ్లండి. ఇక్కడ మొదటి లైన్‌లో పార్సిళ్ల సంఖ్యకి received అని పేరు పెట్టాం కాబట్టి మూడో లైన్‌లో stock బదులు received అని రాయండి. మళ్లీ రన్ చేసి చూడండి, ఒకటి అదనంగా కలిపితే 4కి 5, 7కి 8 రావాలి.',
      hi: 'एरर आए तो पहले आखिरी पंक्ति पढ़ें। “NameError: name \'stock\' is not defined” का मतलब है कि Python को stock नाम नहीं मिला। उसके ठीक ऊपर पंक्ति संख्या देखें। इस अभ्यास में पहली पंक्ति में पार्सल की गिनती का नाम received है, इसलिए तीसरी पंक्ति में stock की जगह received लिखें। दोनों बार फिर चलाकर देखें कि एक अतिरिक्त पार्सल जोड़ने पर 4 से 5 और 7 से 8 मिलते हैं।',
      'te-Latn': 'Error vasthe mundu last line chadavandi. “NameError: name \'stock\' is not defined” ante Python ki stock ane peru dorakaledu. Message paina line number chusi aa line ki vellandi. Ikkada first line lo parcels count ki received ani peru pettam kabatti line 3 lo stock badulu received ani rayandi. Malli run chesi chudandi, oka extra parcel kalipithe 4 ki 5, 7 ki 8 ravali.',
    },
  },
  {
    id: 'condition', unit: 'start-2',
    terms: ['if', 'else', 'if else', 'if and else', 'if else statement', 'conditional statements', 'if statement', 'else statement', 'condition', 'conditions', 'condition ante', 'షరతు', 'షరతులు', 'ఇఫ్ ఎల్స్', 'शर्त', 'कंडीशन', 'इफ एल्स'],
    answers: {
      en: 'A condition asks a yes or no question. The if block runs for yes and the else block runs for no. A shop uses if total >= 500: to give free delivery on orders of at least 500 rupees. Exactly 500 qualifies. At 499, the else block adds a 40-rupee fee.',
      te: 'ఒక ప్రశ్న అడిగి, జవాబుని బట్టి ఏ పని చేయాలో ఎంచుకోవడానికి if, else వాడతాం. ఆర్డర్ 500 రూపాయలైనా ఉందా? ఉంటే if కింద రాసినట్టు డెలివరీ ఫ్రీ. సరిగ్గా 500 అయినా ఫ్రీనే. 499 అయితే else కింద రాసినట్టు 40 రూపాయలు కలుపుతాం.',
      hi: 'शर्त एक सवाल है जिसका जवाब हाँ या नहीं होता है। हाँ होने पर if वाला हिस्सा चलता है और नहीं होने पर else वाला। दुकान में if total >= 500: का मतलब है कि कम से कम 500 रुपये के ऑर्डर पर डिलीवरी मुफ़्त है। ठीक 500 पर भी डिलीवरी मुफ़्त है। 499 पर else वाला हिस्सा 40 रुपये शुल्क जोड़ता है।',
      'te-Latn': 'Oka question ki answer batti em cheyalo decide cheyadaniki if, else vadatam. Order total kanisam 500 rupees unda? Unte if lo rasinattu delivery free. Sarigga 500 ayina free ne. 499 ayithe else lo rasinattu 40 rupees kaluputam.',
    },
  },
  {
    id: 'print', unit: 'first-greeting',
    terms: ['print', 'printing', 'print statement', 'print function', 'print output', 'output', 'print ante', 'ప్రింట్', 'అవుట్‌పుట్', 'प्रिंट', 'आउटपुट'],
    answers: {
      en: 'In these exercises, print shows a value on the screen. Try print("Welcome") on a checkout screen. The customer sees Welcome without the quotes. Change the words inside the quotes to change the greeting.',
      te: 'మీ ప్రోగ్రామ్ ఏం లెక్కపెట్టిందో, ఏ మెసేజ్ ఇవ్వాలో స్క్రీన్ మీద చూపించడానికి print వాడతాం. బిల్లింగ్ కౌంటర్ దగ్గర print("Welcome") అని రాశామనుకోండి. స్క్రీన్ మీద Welcome అని కనిపిస్తుంది. మీ పేరు కనిపించాలంటే కోట్స్ మధ్య Welcome బదులు మీ పేరు రాయండి.',
      hi: 'इन अभ्यासों में print किसी मान को स्क्रीन पर दिखाता है। बिलिंग स्क्रीन पर print("Welcome") आज़माएँ। ग्राहक को बिना उद्धरण चिह्नों के Welcome दिखता है। स्वागत संदेश बदलने के लिए उद्धरण चिह्नों के बीच के शब्द बदलें।',
      'te-Latn': 'Mee program lo message leda result ni screen meeda chupinchadaniki print vadatam. Billing counter daggara print("Welcome") ani rasam anukundam. Screen meeda Welcome ani kanipistundi. Mee peru kanipinchalante quotes madhya Welcome badulu mee peru rayandi.',
    },
  },
  {
    id: 'input', unit: 'first-input',
    terms: ['input', 'user input', 'take input', 'keyboard input', 'input function', 'input output', 'input and output', 'input ante', 'ఇన్‌పుట్', 'ఇన్పుట్', 'इनपुट'],
    answers: {
      en: 'The input function waits for someone to type a line and returns it as text. A pickup counter can ask for a name with input("Name? "). Type Ravi and press Enter to supply "Ravi". Even if you type 12, Python receives the text "12".',
      te: 'మీరు టైప్ చేసిందాన్ని ప్రోగ్రామ్‌లోకి తీసుకోవడానికి input వాడతాం. ఆర్డర్ ఎవరిదో అడగడానికి input("Name? ") అని రాయండి. మీరు Ravi అని టైప్ చేసి Enter నొక్కేదాకా ప్రోగ్రామ్ ఆగుతుంది. 12 అని టైప్ చేసినా మొదట అది "12" అనే టెక్స్ట్‌గానే వస్తుంది.',
      hi: 'input एक पंक्ति टाइप होने तक इंतज़ार करता है और उसे पाठ के रूप में लौटाता है। ऑर्डर लेते समय input("Name? ") से नाम पूछ सकते हैं। Ravi लिखकर Enter दबाएँ तो "Ravi" मिलता है। 12 लिखने पर भी Python को "12" पाठ के रूप में मिलता है।',
      'te-Latn': 'Meeru type chesindi program loki teesukovadaniki input vadatam. Order evarido adagadaniki input("Name? ") ani rayandi. Meeru Ravi ani type chesi Enter nokke daaka program wait chestundi. 12 ani type chesina mundu adi "12" ane text gaane vastundi.',
    },
  },
  {
    id: 'comments', unit: 'first-comments',
    terms: ['comment', 'comments', 'commenting', 'hash symbol', 'comment ante', 'కామెంట్', 'కామెంట్లు', 'వ్యాఖ్య', 'कमेंट', 'कमेंट्स', 'टिप्पणी'],
    answers: {
      en: 'A comment is a note for someone reading the code. Outside a quoted string, # starts a comment that lasts to the end of the line. In print("Sent") # customer copy, only Sent appears on the delivery label. In print("Order #9"), the # is inside the text, so it appears too.',
      te: 'కోడ్ చదివేవాళ్లకి మనం రాసే చిన్న నోటే కామెంట్. కోట్స్ బయట # పెడితే అక్కడి నుంచి లైన్ చివరి వరకు పైథాన్ పట్టించుకోదు. print("Sent") # customer copy అని రాస్తే Sent ఒక్కటే కనిపిస్తుంది. మరి print("Order #9") లో # ఎందుకు కనిపిస్తుంది? అక్కడ అది కోట్స్‌లో ఉంది కాబట్టి మెసేజ్‌లో భాగమే.',
      hi: 'कमेंट कोड पढ़ने वाले के लिए लिखा गया नोट है। उद्धरण चिह्नों के बाहर # से पंक्ति के अंत तक कमेंट होता है। print("Sent") # customer copy लिखने पर डिलीवरी लेबल पर केवल Sent दिखता है। print("Order #9") में # पाठ के अंदर है इसलिए वह भी दिखता है।',
      'te-Latn': 'Code chadive vallaki manam raase chinna note ni comment antam. Quotes bayata # pedithe akkadi nunchi line chivari daaka Python skip chestundi. print("Sent") # customer copy ani rasthe Sent okkate kanipistundi. Mari print("Order #9") lo # enduku kanipistundi? Adi quotes lo undi kabatti message lo bhaagame.',
    },
  },
  {
    id: 'tuple', unit: 'tuple-unpacking',
    terms: ['tuple', 'tuples', 'tuple unpacking', 'tuple ante', 'టుపుల్', 'ట్యూపిల్', 'టపుల్', 'ట్యూపుల్', 'टपल', 'ट्यूपल', 'टुपल'],
    answers: {
      en: 'A tuple groups values in order. Once you create it, you cannot replace individual items. In the ticket pair ("B5", "ready"), the first item is the ticket code and the second is its status. Reading ("B5", "ready")[0] gives "B5" because counting starts at zero.',
      te: 'ట్యూపుల్‌లో కొన్ని విలువల్ని ఒకే క్రమంలో కలిపి ఉంచుతాం. ఒకసారి పెట్టాక ఆ స్థానంలో వేరే విలువ పెట్టలేం. ("B5", "ready")లో మొదటిది టికెట్ నంబర్, రెండోది ఆ టికెట్ స్టేటస్. టికెట్ నంబర్ కావాలంటే ("B5", "ready")[0] అని రాస్తే "B5" వస్తుంది.',
      hi: 'टपल कई मानों को क्रम में रखता है। इसे बनाने के बाद इसकी किसी जगह का मान बदल नहीं सकते। ("B5", "ready") में पहला मान टिकट का कोड और दूसरा उसकी स्थिति है। गिनती शून्य से शुरू होती है, इसलिए ("B5", "ready")[0] से "B5" मिलता है।',
      'te-Latn': 'Tuple lo konni values ni oka order lo kalipi unchutam. Oka sari pettaka aa place lo vere value pettalem. ("B5", "ready") lo first di ticket number, second di ticket status. Ticket number kavali ante ("B5", "ready")[0] ani rasthe "B5" vastundi.',
    },
  },
  {
    id: 'set', unit: 'sets',
    terms: ['set', 'sets', 'unique values', 'remove duplicates', 'set ante', 'సెట్', 'సెట్లు', 'సెట్స్', 'సమితి', 'सेट', 'समुच्चय'],
    answers: {
      en: 'A set keeps each distinct value once. Suppose the service desk receives tickets A, B and A again. In len(set(["A", "B", "A"])), set removes the repeat and len counts what remains. The result is 2. Use a list if you need the original order and every repeat.',
      te: 'ఒకటే టికెట్ ఎన్నిసార్లు వచ్చినా ఒక్కసారే లెక్కపెట్టాలంటే సెట్ వాడొచ్చు. A, B, మళ్లీ A వచ్చాయనుకోండి. set(["A", "B", "A"])లో A, B మాత్రమే ఉంటాయి. అందుకే len(set(["A", "B", "A"])) అని లెక్కపెడితే 2 వస్తుంది. అవి వచ్చిన క్రమం కూడా కావాలంటే లిస్ట్ ఉంచుకోండి.',
      hi: 'सेट में हर अलग मान एक बार रहता है। मान लें कि सेवा केंद्र को A, B और फिर A टिकट मिले। len(set(["A", "B", "A"])) में set दोबारा आए A को हटा देता है और len बचे हुए मान गिनता है। उत्तर 2 है। मूल क्रम और हर दोहराव चाहिए तो लिस्ट इस्तेमाल करें।',
      'te-Latn': 'Oke ticket enni saarlu vachina okkasare count cheyali ante set vadachu. A, B, malli A vachayi anukundam. set(["A", "B", "A"]) lo A, B matrame untayi. Anduke len(set(["A", "B", "A"])) ani count chesthe 2 vastundi. Vachina order kuda kavali ante list unchukondi.',
    },
  },
  {
    id: 'conversion', unit: 'type-conversion',
    terms: ['type conversion', 'type casting', 'typecasting', 'typecast', 'casting', 'convert text to a number', 'string to int', 'int function', 'int', 'conversion ante', 'number ga marchadam', 'టైప్ కన్వర్షన్', 'సంఖ్యగా', 'टाइप कन्वर्ज़न', 'टाइप कास्टिंग', 'संख्या में बदलना'],
    answers: {
      en: 'Type conversion turns a value into another kind of value. The order form returns "12" as text. Running int("12") gives the whole number 12, ready for calculations. Text like "twelve" cannot be read by int, so check the entry if Python reports ValueError.',
      te: 'ఒక రకంగా ఉన్న డేటాని మరో రకానికి మార్చడాన్ని టైప్ కన్వర్షన్ అంటాం. ఆర్డర్ ఫారమ్‌లో 12 అని టైప్ చేస్తే "12" అనే టెక్స్ట్ వస్తుంది. దానితో లెక్కలు వేయాలంటే int("12") అని రాయండి. ఇప్పుడు 12 అనే సంఖ్య వస్తుంది. ValueError వస్తే అంకెల బదులు "twelve" లాంటి పదం ఇచ్చారేమో చూడండి.',
      hi: 'टाइप कन्वर्ज़न में एक तरह के मान को दूसरे तरह के मान में बदलते हैं। ऑर्डर फ़ॉर्म से "12" पाठ के रूप में आता है। int("12") से पूर्ण संख्या 12 मिलती है जिसे गणना में इस्तेमाल कर सकते हैं। int को "twelve" जैसा शब्द समझ नहीं आता, इसलिए ValueError दिखे तो दर्ज की गई जानकारी जाँचें।',
      'te-Latn': 'Oka type lo unna data ni inko type ki marchadame type conversion. Order form lo 12 ani type chesthe "12" ane text vastundi. Daanitho lekkalu cheyali ante int("12") ani rayandi. Ippudu number 12 vastundi. ValueError vasthe digits badulu "twelve" laanti word icharemo chudandi.',
    },
  },
  {
    id: 'indentation', unit: 'start-2',
    terms: ['indent', 'indentation', 'indented', 'indentation in if', 'indentationerror', 'indentation error', 'indentation ante', 'ఇండెంటేషన్', 'లైన్ ముందు ఖాళీలు', 'इंडेंटेशन', 'इंडेन्टेशन', 'शुरुआती खाली जगह'],
    answers: {
      en: 'Indentation is the space at the start of a line. Python uses it to group instructions. After if paid: put print("Ship") on the next line with four spaces before it. Only paid orders show Ship. A later print("Checked") lined up with if runs for every order.',
      te: 'లైన్ మొదట్లో వదిలే స్పేసుల్ని ఇండెంటేషన్ అంటాం. ఏ లైన్లు ఒకే పనికి సంబంధించినవో పైథాన్ వాటిని బట్టి తెలుసుకుంటుంది. if paid: తర్వాతి లైన్‌లో నాలుగు స్పేసులు ఇచ్చి print("Ship") అని రాయండి. డబ్బు కట్టిన ఆర్డర్లకే Ship కనిపిస్తుంది. తర్వాతి లైన్‌ని if కిందే మొదలుపెట్టి print("Checked") అని రాస్తే ప్రతి ఆర్డర్‌కీ Checked కనిపిస్తుంది.',
      hi: 'इंडेंटेशन पंक्ति की शुरुआत में छोड़ी गई खाली जगह है। इससे Python समझता है कि कौन से निर्देश साथ हैं। if paid: के बाद अगली पंक्ति में चार स्पेस छोड़कर print("Ship") लिखें। केवल भुगतान हो चुके ऑर्डर पर Ship दिखता है। इसके बाद if की सीध में लिखा print("Checked") हर ऑर्डर के लिए चलता है।',
      'te-Latn': 'Line starting lo vadile spaces ni indentation antam. Ye lines kalisi run avvalo Python aa spaces batti telusukuntundi. if paid: tarvata next line lo naalugu spaces ichchi print("Ship") ani rayandi. Payment ayina orders ke Ship kanipistundi. Tarvata if tho samaananga print("Checked") ani rasthe prathi order ki Checked kanipistundi.',
    },
  },
  {
    id: 'break', unit: 'loop-control',
    terms: ['break', 'break statement', 'break ante', 'బ్రేక్', 'బ్రేకు', 'ब्रेक'],
    answers: {
      en: 'Inside a loop, break ends the loop it belongs to. Imagine checking temperatures in order, looking for the first reading of at least 60. With [32, 68, 92], use break when you find 68. Python skips 92 and runs the next instruction after the loop.',
      te: 'లూప్‌లో మనం వెతికేది దొరికాక అక్కడే ఆపాలంటే break వాడతాం. మీటర్ రీడింగ్స్ [32, 68, 92] అనుకోండి. మొదటిసారి 60 లేదా అంతకంటే ఎక్కువ ఎప్పుడు వచ్చింది? 68 దగ్గరే దొరికింది కాబట్టి అక్కడ break వాడితే 92ని చూడకుండానే లూప్ నుంచి బయటకి వచ్చేస్తాం.',
      hi: 'लूप के अंदर break उस लूप को रोक देता है। मान लें कि तापमान की पहली ऐसी रीडिंग ढूँढनी है जो कम से कम 60 हो। [32, 68, 92] में 68 मिलने पर break चलाएँ। Python 92 को पढ़े बिना लूप के बाद वाला निर्देश चलाता है।',
      'te-Latn': 'Loop lo manam vethikedi dorikaka akkade aapali ante break vadatam. Meter readings [32, 68, 92] anukundam. 60 leda anthakante ekkuva unna first reading edi? 68 dorikindi kabatti akkada break vadithe 92 chudakundane loop nunchi bayataki vachestam.',
    },
  },
  {
    id: 'continue', unit: 'loop-control',
    terms: ['continue', 'continue statement', 'continue ante', 'కంటిన్యూ', 'కంటిన్యు', 'कंटिन्यू', 'कन्टिन्यू'],
    answers: {
      en: 'In a loop, continue skips the rest of just this turn. Suppose a meter uses zero to mean a reading is missing. In a loop over [0, 32, 68], use continue when you see 0. You still process 32 and 68.',
      te: 'లూప్‌లో ఒక్కసారి మాత్రమే మిగిలిన పని వదిలేసి తర్వాతి దానికి వెళ్లాలంటే continue వాడతాం. ఒక మీటర్‌లో 0 అంటే రీడింగ్ రాలేదనుకోండి. [0, 32, 68]లో 0 దగ్గర continue వాడండి. లూప్ ఆగదు, 32, 68 రెండూ చూస్తుంది.',
      hi: 'लूप में continue केवल इस बार का बचा हुआ काम छोड़ता है। मान लें कि मीटर में शून्य का मतलब है कि रीडिंग नहीं मिली। [0, 32, 68] पर लूप चलाते समय 0 दिखे तो continue इस्तेमाल करें। इसके बाद भी 32 और 68 दोनों पर काम होगा।',
      'te-Latn': 'Loop lo ee okkasariki migilina pani vadilesi next item ki vellali ante continue vadatam. Oka meter lo 0 ante reading raaledu anukundam. [0, 32, 68] lo 0 daggara continue vadandi. Loop aagadu, 32, 68 renditini chustundi.',
    },
  },
  {
    id: 'loop-control', unit: 'loop-control',
    terms: ['break or continue', 'break continue', 'continue break', 'break and continue', 'continue and break', 'break vs continue', 'continue vs break', 'difference between break and continue', 'difference between continue and break', 'break and continue statements', 'break continue difference', 'break ki continue ki difference', 'loop control', 'break ki continue ki', 'break mariyu continue', 'బ్రేక్ కంటిన్యూ', 'బ్రేక్ మరియు కంటిన్యూ', 'ब्रेक और कंटिन्यू', 'ब्रेक कंटिन्यू'],
    answers: {
      en: 'Use continue to skip one turn and break to leave the loop. A meter reports [0, 32, 68, 92], where 0 means missing. To find the first reading of at least 60, use continue at 0 and keep looking after 32. At 68 use break because you have your answer. The loop never checks 92.',
      te: 'ఈ ఒక్కటే వదిలేయాలంటే continue, ఇక్కడితో ఆపేయాలంటే break వాడతాం. మీటర్ రీడింగ్స్ [0, 32, 68, 92] అనుకోండి. ఇక్కడ 0 అంటే రీడింగ్ రాలేదు కాబట్టి continue తో ముందుకెళ్తాం. మనకి కనీసం 60 కావాలి కాబట్టి 32 తర్వాత కూడా చూస్తాం. 68 దగ్గర break వాడితే 92ని చూడాల్సిన పని లేదు.',
      hi: 'एक बार का काम छोड़ने के लिए continue और लूप से बाहर जाने के लिए break इस्तेमाल करें। मीटर ने [0, 32, 68, 92] दिखाया, जहाँ 0 का मतलब रीडिंग गायब है। कम से कम 60 वाली पहली रीडिंग खोजने के लिए 0 पर continue चलाएँ और 32 के बाद भी खोजें। 68 पर जवाब मिल गया, इसलिए break चलाएँ। लूप 92 तक नहीं पहुँचता।',
      'te-Latn': 'Ee okkati skip cheyali ante continue, ikkade aapeyali ante break vadatam. Meter readings [0, 32, 68, 92] anukundam. Ikkada 0 ante reading raaledu kabatti continue tho munduki veltham. Manaki kanisam 60 kavali kabatti 32 tarvata kuda chustam. 68 daggara break vadithe 92 chudalsina pani ledu.',
    },
  },
  {
    id: 'list-tuple', unit: 'tuple-unpacking',
    terms: ['list vs tuple', 'tuple vs list', 'lists vs tuples', 'list and tuple', 'tuple and list', 'list or tuple',
      'list tuple', 'list tuple difference', 'difference between list and tuple', 'difference between a list and a tuple',
      'difference between lists and tuples', 'difference between tuple and list', 'list ki tuple ki difference',
      'list ki tuple ki theda', 'list ki tuple ki teda', 'లిస్ట్ ట్యూపుల్ తేడా', 'లిస్ట్‌కి ట్యూపుల్‌కి తేడా',
      'లిస్ట్ మరియు ట్యూపుల్', 'लिस्ट और टपल', 'लिस्ट और टपल में अंतर', 'लिस्ट और ट्यूपल में फर्क'],
    answers: {
      en: 'Lists and tuples both keep items in order. A list can change, so you can add "tea" to a shopping list like ["milk", "rice"]. Use a tuple like ("B5", 2) for a fixed pair, a shelf number and a row. You can read both positions in the tuple, but you cannot replace the value at either position. To record a different row, make a new pair.',
      te: 'లిస్ట్‌లోనూ ట్యూపుల్‌లోనూ మనం పెట్టిన క్రమంలోనే వస్తువులు ఉంటాయి. లిస్ట్‌ని మార్చొచ్చు, కాబట్టి కొనాల్సినవి ["milk", "rice"] అని రాసుకున్నాక "tea" కూడా చేర్చొచ్చు. షాపులో సరుకు ఎక్కడుందో ("B5", 2) అనే ట్యూపుల్‌లో పెట్టామనుకోండి. ఇక్కడ B5 షెల్ఫ్ నంబర్, 2 రెండో వరుస. ట్యూపుల్‌లో ఆ రెండింటిలో దేన్నీ మార్చలేం కాబట్టి వరుస మారితే కొత్త జత రాయాలి.',
      hi: 'लिस्ट और टपल दोनों में चीज़ें क्रम से रहती हैं। लिस्ट बदल सकते हैं, इसलिए खरीदारी की लिस्ट ["milk", "rice"] में बाद में "tea" जोड़ सकते हैं। दुकान में सामान का पता ("B5", 2) वाले टपल में रखा है। B5 शेल्फ का नंबर है और 2 दूसरी कतार है। टपल में दोनों में से किसी भी जगह का मान बदल नहीं सकते, इसलिए कतार बदले तो नई जोड़ी बनाएँ।',
      'te-Latn': 'List lo, tuple lo items manam pettina order lone untayi. List ni marchachu kabatti shopping list ["milk", "rice"] lo tarvata "tea" kuda add cheyachu. Shop lo saruku ekkada undo ("B5", 2) ane tuple lo pettam anukundam. Ikkada B5 shelf number, 2 second row. Tuple lo ee rendu places lo values marchalem kabatti row marithe kotha pair rayali.',
    },
  },
  {
    id: 'class', unit: 'class-state',
    terms: ['class', 'classes', 'class and object', 'class and objects', 'classes and objects', 'class vs object',
      'object and class', 'class definition', 'class ante', 'క్లాస్', 'క్లాసు', 'క్లాస్ ఆబ్జెక్ట్', 'क्लास', 'क्लास और ऑब्जेक्ट'],
    answers: {
      en: 'A class describes what something keeps track of and what it can do. A warehouse class called Bin keeps an item count and can receive another item. Calling Bin(4) creates one bin with four items, and Bin(0) creates a separate empty bin. Each bin is called an object. Add one item to the first bin and the counts become 5 and 0.',
      te: 'ఒక వస్తువు గురించి ఏం గుర్తుపెట్టుకోవాలో, దానితో ఏం చేయొచ్చో క్లాస్‌లో రాస్తాం. గోదాములో పెట్టెల కోసం Bin అనే క్లాస్ రాశామనుకోండి. Bin(4)తో నాలుగు వస్తువులున్న పెట్టె, Bin(0)తో మరో ఖాళీ పెట్టె తయారవుతాయి. ఒక్కో పెట్టెని ఆబ్జెక్ట్ అంటాం. మొదటి పెట్టెలో ఇంకో వస్తువు పెడితే అందులో 5 ఉంటాయి, రెండోది ఖాళీగానే ఉంటుంది.',
      hi: 'क्लास में हम बताते हैं कि किसी चीज़ के बारे में क्या याद रखना है और वह क्या कर सकती है। गोदाम के डिब्बों के लिए Bin नाम की क्लास बनाते हैं। Bin(4) से चार सामान वाला डिब्बा बनता है और Bin(0) से एक अलग खाली डिब्बा। हर डिब्बे को ऑब्जेक्ट कहते हैं। पहले में एक और चीज़ डालें तो उसकी गिनती 5 होगी और दूसरे की 0 ही रहेगी।',
      'te-Latn': 'Oka item gurinchi em gurthupettukovalo, daanitho em cheyacho class lo rastam. Warehouse lo boxes kosam Bin ane class rasam anukundam. Bin(4) tho naalugu items unna box, Bin(0) tho inko khaali box vastayi. Okko box ni object antam. First box lo inko item vesthe andulo 5 untayi, second box khaali gaane untundi.',
    },
  },
];
