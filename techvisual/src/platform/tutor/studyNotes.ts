import type { ItemKey } from '../../data/types';
import { LANGUAGE_COURSES } from '../../programming/catalogue';
import type { LanguageId } from '../../programming/types';
import { courseNotes, type CourseNote } from './courseNotes';
import { codingIntent, courseSubject, namedLanguage, normalized } from './codingQuestions';
import { pythonBasics } from './pythonBasics';
import { spellingDistance } from '../search/spelling';

export const LANGUAGES = {
  en: { name: 'English', tag: 'en', instruction: 'English' },
  te: { name: 'తెలుగు (Telugu)', tag: 'te', instruction: 'Telugu in Telugu script' },
  hi: { name: 'हिन्दी (Hindi)', tag: 'hi', instruction: 'Hindi in Devanagari script' },
  'te-Latn': { name: 'Tenglish (Telugu + English)', tag: 'te-Latn', instruction: 'Tenglish, conversational Telugu written in Latin script with familiar English technical terms; do not use Telugu script' },
} as const;
export type TutorLanguage = keyof typeof LANGUAGES;

interface StudyNote {
  terms: readonly string[];
  source: ItemKey;
  related?: readonly ItemKey[];
  scope?: 'concept' | 'language' | 'career';
  exercise?: Partial<Record<LanguageId, string>>;
  answers: Record<TutorLanguage, string>;
}

const pythonVariableTerms = [
  'python variable', 'python variables', 'variable in python', 'variables in python',
  'python lo variable', 'python lo variables', 'variable python', 'variables python',
];

export const CAREER_QUESTIONS: Record<TutorLanguage, string> = {
  en: 'Which path is right for me if I have never coded?',
  te: 'నాకు కోడింగ్ రాదు. ఏ కెరీర్‌తో మొదలుపెట్టాలి?',
  hi: 'मुझे कोडिंग नहीं आती। कौन सा करियर चुनूँ?',
  'te-Latn': 'Naaku coding raadhu. Ye career tho start cheyali?',
};

const generalNotes: readonly StudyNote[] = [
  {
    terms: [
      ...Object.values(CAREER_QUESTIONS),
      'no coding experience', 'no coding background', 'i have never coded', 'no coding skills',
      'కోడింగ్ రాదు', 'कोडिंग नहीं आती', 'coding raadhu', 'coding raadu', 'coding radu',
      'which career', 'what career', 'choose a career', 'which career path', 'which learning path',
      'which path should I', 'what path should I', 'which path is right for me', 'first career path',
      'where should I start', 'where do I start', 'which course should I start', 'career without coding',
      'ఏ కెరీర్', 'ఏ కెరీర్‌తో', 'ఏ కోర్సు', 'ఎక్కడ మొదలుపెట్టాలి', 'ఎలా మొదలుపెట్టాలి',
      'कौन सा करियर', 'कौन सा करियर पथ', 'कौन सा कोर्स', 'कहाँ से शुरू', 'कहां से शुरू',
      'ye career', 'e career', 'ye path', 'e path', 'ekkada start cheyali', 'ekkada start cheyyali',
      'ye course tho start', 'e course tho start', 'career ela start',
    ],
    scope: 'career',
    source: 'lesson:requirements-acceptance-criteria',
    related: ['path:qa-engineer', 'path:business-analyst'],
    answers: {
      en: 'You can start without coding. Try the first lesson shared by these two paths. A library wants a reminder one day before a book is due. If you enjoy asking who should get it and how, explore Business Analyst. If you enjoy checking that a Friday deadline triggers a Thursday reminder, try Software QA Engineer.',
      te: 'కోడింగ్ రాకపోయినా మొదలుపెట్టవచ్చు. ఈ రెండు మార్గాల్లో మొదటి పాఠం ఒకటే. పుస్తకం తిరిగి ఇవ్వాల్సిన రోజుకు ఒక రోజు ముందే లైబ్రరీ గుర్తు చేయాలనుకుంటోంది. ఎవరికి, ఎలా గుర్తు చేయాలని అడగడం ఇష్టమైతే Business Analyst ఎంచుకోండి. గడువు శుక్రవారమైతే గురువారం సందేశం వచ్చిందో లేదో పరీక్షించడం ఇష్టమైతే Software QA Engineer ప్రయత్నించండి.',
      hi: 'कोडिंग जाने बिना भी शुरुआत कर सकते हैं। दोनों रास्तों का पहला पाठ एक ही है। लाइब्रेरी किताब लौटाने से एक दिन पहले याद दिलाना चाहती है। किसे और कैसे याद दिलाना है, यह जानना पसंद है तो Business Analyst को आज़माएँ। अगर किताब शुक्रवार को लौटानी है तो क्या गुरुवार को संदेश आया? ऐसी जाँच पसंद है तो Software QA Engineer को आज़माएँ।',
      'te-Latn': 'Coding raakapoina start cheyavachu. Ee rendu paths lo first lesson okate. Book return chese rojuki oka roju mundu library reminder pampali. Evariki, ela pampali ani adagadam ishtam ayithe Business Analyst try cheyandi. Friday book return cheyali ante Thursday reminder vachindo ledo check cheyadam ishtam ayithe Software QA Engineer try cheyandi.',
    },
  },
  {
    terms: ["kubernetes", "k8s", "కుబెర్నెటీస్", "कुबेरनेट्स"], source: "lesson:pods-deployments",
    answers: {
      en: "Kubernetes manages containerised applications across computers. Tell a Deployment you want three copies. If one Pod disappears, its controller works to create a replacement. A new copy can take time to become ready.",
      te: "Kubernetes అనేక కంప్యూటర్లలో కంటైనర్లను నడుపుతుంది. మూడు కాపీలు కావాలని చెబితే ఒక పాడ్ పోయినప్పుడు కంట్రోలర్ మరో పాడ్ సృష్టించడానికి ప్రయత్నిస్తుంది.",
      hi: "Kubernetes कई कंप्यूटरों पर कंटेनर चलाता है। अगर तीन प्रतियाँ चाहिए और एक पॉड हट जाता है तो कंट्रोलर उसकी जगह नया पॉड बनाने की कोशिश करता है।",
      'te-Latn': "Kubernetes chala computers lo containers ni manage chestundi. Moodu copies kavali ani chepte oka Pod poyina controller kotha Pod create cheyadaniki try chestundi.",
    },
  },
  {
    terms: ["pod", "pods", "kubernetes pod", "kubernetes pods", "పాడ్", "पॉड"], source: "lesson:pods-deployments",
    answers: {
      en: "A Pod is the smallest unit Kubernetes schedules on one machine. It can hold one or more containers that share a network address and can share storage. Two containers in one Pod move together. Two separate Pods can run on different machines.",
      te: "పాడ్ అంటే Kubernetes ఒకే యంత్రంపై ఉంచే చిన్న యూనిట్. అందులోని కంటైనర్లు ఒకే నెట్‌వర్క్ చిరునామా వాడతాయి. రెండు పాడ్లు వేర్వేరు యంత్రాలపై ఉండవచ్చు.",
      hi: "पॉड वह छोटी इकाई है जिसे Kubernetes एक ही मशीन पर रखता है। उसके कंटेनर एक नेटवर्क पता साझा करते हैं। दो अलग पॉड अलग मशीनों पर चल सकते हैं।",
      'te-Latn': "Pod ante Kubernetes oka machine meeda pette unit. Andulo containers ade network address ni share chestayi. Veru Pods veru machines meeda run avvachu.",
    },
  },
  {
    terms: ["docker", "డాకర్", "डॉकर"], source: "lesson:docker-image-vs-container",
    answers: {
      en: "Docker packages an app and the files it needs into an image. Run that image to start an isolated process called a container. Start it twice and you get two containers, each with its own writable layer.",
      te: "Docker యాప్‌ని దాని ఫైళ్లతో కలిపి ఇమేజ్‌గా తయారు చేస్తుంది. అదే ఇమేజ్‌ను రెండుసార్లు నడిపితే రెండు వేరు కంటైనర్లు వస్తాయి.",
      hi: "Docker ऐप और उसकी फ़ाइलों को एक इमेज में रखता है। एक ही इमेज को दो बार चलाने पर दो अलग कंटेनर बनते हैं।",
      'te-Latn': "Docker app ni files tho kalipi image ga pack chestundi. Ade image ni rendu sarlu run cheste rendu separate containers vastayi.",
    },
  },
  {
    terms: ["api", "apis", "application programming interface", "ఏపీఐ", "एपीआई"], source: "lesson:http-methods-status-codes",
    answers: {
      en: "An API (application programming interface) defines how one program can ask another to do something. A shop app might send GET /products/7. The web API defines the expected reply, including what happens if product 7 is missing.",
      te: "API ఒక ప్రోగ్రామ్ మరొకదాన్ని ఎలా అడగాలో చెప్పే నియమాలు. ఉదాహరణకు దుకాణం యాప్ వస్తువు వివరాలు అడిగితే ఏ సమాధానం రావాలో API చెబుతుంది.",
      hi: "API नियम तय करता है कि एक प्रोग्राम दूसरे से कैसे काम माँगे। दुकान का ऐप किसी सामान का विवरण माँगे तो क्या जवाब मिलेगा, यह भी उसमें तय होता है।",
      'te-Latn': "API ante oka program inkoka program ni ela adagalo cheppe rules. Shop app product details adigite elanti reply vastundo kuda aa rules lo untundi.",
    },
  },
  {
    terms: ["selenium", "webdriver", "సెలీనియం", "सेलेनियम"], source: "lesson:selenium",
    answers: {
      en: "Selenium WebDriver lets a test program control a browser. Find the checkout button, wait for it to become usable and click it. Then check for a receipt. A successful click alone cannot tell you that the purchase worked.",
      te: "Selenium WebDriver తో ప్రోగ్రామ్ బ్రౌజర్‌ను నడుపుతుంది. బటన్ నొక్కిన తరువాత రసీదు వచ్చిందో కూడా పరీక్షించాలి.",
      hi: "Selenium WebDriver से प्रोग्राम ब्राउज़र चलाता है। बटन दबाने के बाद यह भी जाँचें कि रसीद दिखी या नहीं।",
      'te-Latn': "Selenium WebDriver tho program browser ni nadipistundi. Button click tarvata receipt vachindo kuda check cheyandi.",
    },
  },
  {
    terms: ["cypress", "సైప్రస్", "साइप्रस"], source: "lesson:cypress",
    answers: {
      en: "Cypress tests web apps. After a click, a linked query and assertion can run again while the page updates. For example, it can keep checking for a receipt until it appears or time runs out, without repeating the purchase.",
      te: "Cypress వెబ్ యాప్‌ను పరీక్షిస్తుంది. కొనుగోలు బటన్ మళ్లీ నొక్కకుండా రసీదు కనిపించే వరకు లేదా గడువు ముగిసే వరకు తనిఖీ చేస్తుంది.",
      hi: "Cypress वेब ऐप जाँचता है। यह खरीद का बटन दोबारा दबाए बिना रसीद दिखने या समय खत्म होने तक जाँच दोहरा सकता है।",
      'te-Latn': "Cypress web app ni test chestundi. Purchase button malli click cheyakunda receipt kosam time limit varaku check chestundi.",
    },
  },
  {
    terms: ["jenkins", "జెంకిన్స్", "जेनकिंस"], source: "lesson:jenkins",
    answers: {
      en: "Jenkins automates work such as building and testing code. A Jenkinsfile describes the pipeline. An agent provides a place to run steps. A failing test command can stop a package from being published.",
      te: "Jenkins కోడ్‌ను నిర్మించి పరీక్షించే పనులు చేస్తుంది. Jenkinsfile లో దశలు రాస్తారు. పరీక్ష విఫలమైతే ప్యాకేజీ విడుదలను ఆపవచ్చు.",
      hi: "Jenkins कोड बनाने और जाँचने के काम चलाता है। Jenkinsfile में चरण लिखते हैं। जाँच विफल होने पर पैकेज जारी होने से रोका जा सकता है।",
      'te-Latn': "Jenkins code build chesi tests run chestundi. Jenkinsfile lo steps rastaru. Test fail ayite package publish kakunda apavvachu.",
    },
  },
  {
    terms: ["spark", "apache spark", "స్పార్క్", "स्पार्क"], source: "lesson:spark",
    answers: {
      en: "Apache Spark processes data in pieces called partitions. Several tasks can work on different pieces at once. To total sales by shop, Spark may need to move partial totals so the amounts for the same shop meet.",
      te: "Apache Spark డేటాను భాగాలుగా పంచి ఒకేసారి ప్రాసెస్ చేస్తుంది. ప్రతి దుకాణం మొత్తం కోసం ఒకే దుకాణానికి చెందిన లెక్కలను కలుపుతుంది.",
      hi: "Apache Spark डेटा को हिस्सों में बाँटकर एक साथ काम कर सकता है। हर दुकान की कुल बिक्री निकालने के लिए एक दुकान के आँकड़े साथ लाता है।",
      'te-Latn': "Apache Spark data ni partitions ga divide chesi okesari process cheyagaladu. Shop wise totals kosam ade shop amounts ni kaluputundi.",
    },
  },
  {
    terms: ["power bi", "powerbi", "పవర్ బీఐ", "पावर बीआई"], source: "lesson:power-bi",
    answers: {
      en: "Power BI connects tables and turns data into interactive reports. A slicer lets a reader select a region. A measure such as total sales is then calculated for the selected data when the filters reach the sales table.",
      te: "Power BI పట్టికలు కలిపి నివేదికలు చూపిస్తుంది. ఒక ప్రాంతం ఎంచుకుంటే ఫిల్టర్ అమ్మకాల పట్టికకు చేరినప్పుడు ఆ ప్రాంతం మొత్తం కనిపిస్తుంది.",
      hi: "Power BI तालिकाओं से रिपोर्ट बनाता है। क्षेत्र चुनने पर उसका फ़िल्टर बिक्री की तालिका तक पहुँचे तो उस क्षेत्र की कुल बिक्री दिखती है।",
      'te-Latn': "Power BI tables ni kalipi reports chupistundi. Oka region select cheste filter sales table ki cherinappudu aa region total kanipistundi.",
    },
  },
  {
    terms: ["aws", "amazon web services", "ఏడబ్ల్యూఎస్", "एडब्ल्यूएस"], source: "lab:aws-s3-access",
    answers: {
      en: "AWS (Amazon Web Services) offers computing, storage and other services over a network. For example, a virtual computer called an EC2 instance can read a report from S3 storage if its role has permission. Try that decision in the simulation without opening a cloud account.",
      te: "AWS కంప్యూటింగ్, నిల్వ వంటి సేవలు ఇస్తుంది. అనుమతి ఉన్న రోల్‌తో EC2 యంత్రం S3 నుంచి నివేదిక చదవగలదు. ల్యాబ్‌కు ఖాతా అవసరం లేదు.",
      hi: "AWS कंप्यूटिंग और स्टोरेज जैसी सेवाएँ देता है। सही अनुमति वाली भूमिका से EC2 की मशीन S3 में रखी रिपोर्ट पढ़ सकती है। अभ्यास के लिए खाते की ज़रूरत नहीं है।",
      'te-Latn': "AWS computing mariyu storage services istundi. Role ki permission unte EC2 machine S3 lo report chadavagaladu. Lab kosam account avasaram ledu.",
    },
  },
  {
    terms: ["azure", "అజూర్", "एज़्योर", "एज्योर"], source: "lab:azure-blob-access",
    answers: {
      en: "Microsoft Azure offers services for hosting apps, storing data and more. An app can use its own managed identity to request access to a file in Blob Storage. The role assigned to that identity determines what it can read.",
      te: "Azure యాప్‌లను నడపడానికి, డేటా ఉంచడానికి సేవలు ఇస్తుంది. యాప్‌కు ఇచ్చిన గుర్తింపు, రోల్ ఆధారంగా బ్లాబ్ ఫైల్ చదవగలదు.",
      hi: "Azure ऐप चलाने और डेटा रखने की सेवाएँ देता है। ऐप को मिली पहचान और भूमिका तय करती हैं कि वह कौन सी ब्लॉब फ़ाइल पढ़ सकता है।",
      'te-Latn': "Azure apps run cheyadaniki storage kosam services istundi. App identity ki ichina role batti blob file chadavagalado ledo telustundi.",
    },
  },
  {
    terms: ["etl", "etl testing", "ఈటీఎల్", "ईटीएल"], source: "lab:etl-reconciliation",
    answers: {
      en: "ETL means extract, transform and load. ETL testing checks that data survives that journey correctly. Compare each receipt ID and value before and after conversion. Two rows can still hide a missing receipt if another was loaded twice.",
      te: "ETL అంటే డేటా తీసి, మార్చి, గమ్యానికి పంపడం. ప్రతి రసీదు గుర్తింపు, మొత్తం సరిపోల్చండి. ఒకటి రెండుసార్లు వస్తే సంఖ్య సరిగ్గా కనిపించవచ్చు.",
      hi: "ETL में डेटा निकालते, बदलते और दूसरी जगह भरते हैं। हर रसीद की पहचान और रकम मिलाएँ। एक रसीद दो बार आने पर भी कुल गिनती सही दिख सकती है।",
      'te-Latn': "ETL ante data teesi marchi vere chota load cheyadam. Prati receipt ID mariyu amount compare cheyandi. Duplicate unte count correct ga unna oka receipt miss avvachu.",
    },
  },
  {
    terms: [...pythonVariableTerms, 'variable ante', 'variables ante',
      'వేరియబుల్', 'వేరియబుల్స్', 'చరరాశి', 'वेरिएबल', 'वैरिएबल', 'चर क्या है'],
    source: 'lesson:variables-types-memory',
    exercise: { python: 'start-1', javascript: 'start-1', java: 'start-1', typescript: 'start-1', rust: 'start-1' },
    answers: {
      en: 'A variable is a name for a value so you can use it again. In Python, tickets = 2 makes the name tickets refer to 2 open requests. When another request arrives, tickets = tickets + 1 makes the same name refer to 3.',
      te: 'ఒక విలువను మళ్లీ వాడేందుకు దానికి పెట్టే పేరే వేరియబుల్. పైథాన్‌లో tickets = 2 అని రాస్తే tickets అనే పేరు పెండింగ్‌లో ఉన్న 2 అభ్యర్థనల సంఖ్యను సూచిస్తుంది. మరొక అభ్యర్థన వచ్చినప్పుడు tickets = tickets + 1 అని రాస్తే అదే పేరు ఇప్పుడు 3ని సూచిస్తుంది.',
      hi: 'वेरिएबल किसी मान को दिया गया नाम है जिससे आप उस मान को फिर से इस्तेमाल कर सकते हैं। Python में tickets = 2 लिखने पर tickets नाम 2 खुले अनुरोधों की संख्या बताता है। एक और अनुरोध आने पर tickets = tickets + 1 लिखें। अब वही नाम 3 को दर्शाता है।',
      'te-Latn': 'Variable ante oka value ni malli vadataniki ichina peru. Python lo rendu requests pending unte tickets ane peru tho aa sankhyani suchistam. Inko request vaste peru tickets gane untundi. Aa peru ippudu moodu requests ni suchistundi.',
    },
  },
  {
    terms: ['changing b also changes a', 'changing b changes a', 'changing b also change a', 'changing b change a', 'b changes a', 'two names one list', 'shared reference', 'list alias', 'రెండు పేర్లు', 'दो नाम'], source: 'lesson:variables-types-memory',
    answers: {
      en: 'If a is a list and you set b = a, both names point to the same list. Adding a ticket through b changes what you see through a. Assigning b a different list moves only that name. For separate outer lists, use b = a.copy(). Objects nested inside can still be shared.',
      te: 'a ఒక జాబితా అయితే b = a చేసినప్పుడు రెండు పేర్లూ ఒకే జాబితాను సూచిస్తాయి. b ద్వారా అంశం చేరిస్తే a ద్వారా కూడా కనిపిస్తుంది. b = a.copy() చేస్తే వేరే బయటి జాబితా వస్తుంది. లోపల ఉన్న వస్తువులు ఇంకా పంచుకోవచ్చు.',
      hi: 'अगर a एक सूची है और आप b = a लिखते हैं, दोनों नाम एक ही सूची को दिखाते हैं। b से जोड़ा गया टिकट a से भी दिखता है। b = a.copy() से अलग बाहरी सूची मिलती है। भीतर की वस्तुएँ अब भी साझा हो सकती हैं।',
      'te-Latn': 'a oka list aithe b ki a assign cheste rendu perlu ade list ni chupistayi. b dvara ticket add cheste a lo kuda kanipistundi. a.copy() ni b ki assign cheste separate outer list vastundi. Lopala unna objects inka share avvachu.',
    },
  },
  {
    terms: ['what is a hash', 'hash table', 'hash bucket', 'hash ante', 'హాష్', 'हैश'], source: 'lesson:hashing',
    answers: {
      en: 'Imagine sorting name cards into drawers. A hash function computes a value from a key such as a name. A hash table uses that value to choose a bucket, then compares keys inside the bucket. Two different names may land in the same bucket. That is a collision.',
      te: 'పేర్ల కార్డులను సొరుగుల్లో వేరు చేస్తున్నట్టు ఊహించుకోండి. హాష్ ఫంక్షన్ పేరు నుంచి ఒక విలువ లెక్కిస్తుంది. ఆ విలువతో సొరుగు ఎంచుకుని అందులో పేరు సరిపోలుస్తాం. రెండు పేర్లకు ఒకే సొరుగు వస్తే దాన్ని కొలిజన్ అంటారు.',
      hi: 'सोचिए कि नाम के कार्ड दराज़ों में रखने हैं। हैश फ़ंक्शन नाम से एक मान निकालता है। हैश तालिका उस मान से दराज़ चुनती है और फिर कुंजी मिलाती है। दो अलग नाम एक ही दराज़ में जाएँ तो इसे कोलिज़न कहते हैं।',
      'te-Latn': 'Perla cards ni sorugullo pedutunnattu uhinchandi. Hash function peru nunchi oka value lekkistundi. Aa value tho bucket enchukoni andulo key saripolustam. Rendu perlu ade bucket loki vaste danini collision antaru.',
    },
  },
  {
    terms: ['ai engineer', 'ai engineering', 'ai road map', 'ఏఐ ఇంజనీర్', 'एआई इंजीनियर'], source: 'path:ai-engineer',
    answers: {
      en: 'For a first AI engineering project, learn Python, compare training and inference in the ML lab, and call an LLM from Python or start with a mock response. Add document sources and one bounded tool, then publish a runnable demo with evaluation examples.',
      te: 'మొదటి AI ప్రాజెక్ట్ కోసం Python నేర్చుకోండి. ML ల్యాబ్‌లో ట్రైనింగ్, ఇన్‌ఫరెన్స్ తేడా చూడండి. Python నుంచి LLM APIని వాడండి లేదా నమూనా జవాబుతో మొదలుపెట్టండి. తరువాత పత్రాల ఆధారాలు, పరిమిత టూల్, పరీక్షలతో ఒక డెమో తయారు చేయండి.',
      hi: 'पहले AI प्रोजेक्ट के लिए Python सीखें और ML लैब में ट्रेनिंग और इन्फ़रेंस का अंतर समझें। Python से LLM API चलाएँ या नकली जवाब से शुरुआत करें। फिर दस्तावेज़ों के स्रोत, एक सीमित टूल और परीक्षणों के साथ डेमो बनाएँ।',
      'te-Latn': 'First AI project kosam Python nerchukondi. ML lab lo training, inference difference chudandi. Python nunchi LLM API call cheyandi leda sample response tho start cheyandi. Documents sources, oka limited tool, tests tho demo build cheyandi.',
    },
  },
  {
    terms: ['network engineer', 'networking roadmap', 'network engineering', 'నెట్‌వర్క్ ఇంజనీర్', 'नेटवर्क इंजीनियर'], source: 'path:network-engineer',
    answers: {
      en: 'Trace a website request first. Then learn addresses and subnets, TCP and UDP, and how switches, routers and access rules guide traffic. Use the browser networking lab to diagnose a failure and publish a topology with your evidence.',
      te: 'ముందుగా వెబ్‌సైట్ అభ్యర్థన ఎలా వెళ్తుందో చూడండి. తర్వాత IP చిరునామాలు, సబ్‌నెట్‌లు, TCP, UDP, స్విచ్‌లు, రౌటర్లు నేర్చుకోండి. నెట్‌వర్కింగ్ ల్యాబ్‌లో ఒక సమస్యకు కారణం కనుగొని, ఆధారాలతో నెట్‌వర్క్ రేఖాచిత్రం తయారు చేయండి.',
      hi: 'पहले वेबसाइट की रिक्वेस्ट का रास्ता देखें। फिर IP पते, सबनेट, TCP, UDP, स्विच और राउटर सीखें। ब्राउज़र लैब में एक समस्या की वजह खोजें और प्रमाण के साथ नेटवर्क का नक्शा बनाएँ।',
      'te-Latn': 'Mundu website request route ela untundo chudandi. Tarvata IP addresses, subnets, TCP, UDP, switches, routers nerchukondi. Browser lab lo oka network failure diagnose chesi, evidence tho topology diagram tayaru cheyandi.',
    },
  },
  {
    terms: ['cloud engineer', 'cloud engineering', 'cloud roadmap', 'క్లౌడ్ ఇంజనీర్', 'क्लाउड इंजीनियर'], source: 'path:cloud',
    answers: {
      en: 'Start with Linux and networking. Then pick one provider to learn compute and storage examples, design a private network and least-privilege permissions, and review a Terraform plan. Show your design and recovery plan in a portfolio without creating cloud resources.',
      te: 'Linux, నెట్‌వర్కింగ్‌తో ప్రారంభించండి. ఒక క్లౌడ్ ప్రొవైడర్‌ను ఎంచుకుని కంప్యూట్, స్టోరేజ్ నేర్చుకోండి. ప్రైవేట్ నెట్‌వర్క్, అవసరమైనంత అనుమతులు రూపొందించి Terraform ప్లాన్ పరిశీలించండి. వనరులు సృష్టించకుండానే డిజైన్, రికవరీ ప్రణాళికను పోర్ట్‌ఫోలియోలో చూపించండి.',
      hi: 'Linux और नेटवर्किंग से शुरू करें। एक क्लाउड प्रदाता चुनकर कंप्यूट और स्टोरेज के उदाहरण सीखें। प्राइवेट नेटवर्क और सीमित अनुमतियों का डिज़ाइन बनाएँ और Terraform प्लान की समीक्षा करें। क्लाउड संसाधन बनाए बिना डिज़ाइन और रिकवरी योजना को पोर्टफ़ोलियो में दिखाएँ।',
      'te-Latn': 'Linux, networking tho start cheyandi. Oka cloud provider enchukoni compute, storage examples nerchukondi. Private network, minimum permissions design chesi Terraform plan review cheyandi. Cloud resources create cheyakunda design, recovery plan portfolio lo chupinchandi.',
    },
  },
  {
    terms: ['loop', 'loops', 'లూప్', 'లూపులు', 'లూప్‌లు', 'लूप'],
    source: 'lesson:control-flow-functions', scope: 'concept',
    exercise: { python: 'start-3', javascript: 'start-3', java: 'start-3', typescript: 'start-4', rust: 'start-3' },
    answers: {
      en: 'A loop repeats instructions. Imagine packing three parcels with two labels each. Start at zero and add two for each parcel. The total goes from 2 to 4 to 6. The loop stops when there are no parcels left. What would the total be after a fourth parcel?',
      te: 'ఒకే పనిని మళ్లీ మళ్లీ చేయించే సూచనను లూప్ అంటారు. మూడు పార్సిళ్లకు ఒక్కోదానికి రెండు లేబుళ్లు వేయాలి. సున్నా నుంచి మొదలుపెట్టి ప్రతిసారీ రెండు కలిపితే మొత్తం వరుసగా 2, 4, 6 అవుతుంది. పార్సిళ్లు అయిపోతే లూప్ ఆగుతుంది. నాలుగో పార్సిల్ వస్తే మొత్తం ఎన్ని లేబుళ్లు కావాలి?',
      hi: 'लूप एक ही काम को दोहराता है। तीन पार्सल हैं और हर एक पर दो लेबल लगाने हैं। शून्य से शुरू करके हर बार दो जोड़ें। कुल लेबल क्रम से 2, 4 और 6 हो जाते हैं। पार्सल खत्म होने पर लूप रुकता है। चौथे पार्सल के बाद कुल कितने लेबल होंगे?',
      'te-Latn': 'Loop ante oka panini malli malli cheyadam. Moodu parcels unnayi. Okko parcel ki rendu labels kavali. Zero nunchi start chesi prathi sari rendu kalipithe total 2, 4, 6 avutundi. Parcels ayipothe loop aagutundi. Inko parcel vaste total enni labels kavali?',
    },
  },
  {
    terms: ['function', 'functions', 'ఫంక్షన్', 'ఫంక్షన్లు', 'फ़ंक्शन', 'फंक्शन'],
    source: 'lesson:control-flow-functions', scope: 'concept',
    exercise: { python: 'start-4', javascript: 'start-4', java: 'start-4', typescript: 'start-2', rust: 'start-4' },
    answers: {
      en: 'A function is a set of instructions you can reuse. Calling it means asking it to run. A pricing function can take a quantity, multiply it by 5 per item and return the total to the caller. Give it 3 and it returns 15. Returning a number does not display it automatically.',
      te: 'మళ్లీ వాడగలిగే సూచనల సమూహమే ఫంక్షన్. దాన్ని పిలిస్తే ఆ పని జరుగుతుంది. ఒక్కో వస్తువు ధర 5 అనుకోండి. ధర లెక్కించే ఫంక్షన్‌కు వస్తువుల సంఖ్య 3 ఇస్తే అది 5తో గుణించి 15ని తిరిగి ఇస్తుంది. ఆ ఫలితాన్ని తెరపై చూపాలంటే వేరుగా చెప్పాలి.',
      hi: 'फ़ंक्शन निर्देशों का एक ऐसा समूह है जिसे बार बार इस्तेमाल कर सकते हैं। इसे बुलाने पर यह काम करता है। मान लें एक चीज़ की कीमत 5 है। दाम निकालने वाले फ़ंक्शन को 3 चीज़ों की गिनती दें। यह 5 से गुणा करके 15 लौटाता है। इसे स्क्रीन पर दिखाना अलग काम है।',
      'te-Latn': 'Function ante malli vadagalige instructions group. Daanini call chesthe aa pani chestundi. Oka item dhara 5 anukondi. Price function ki 3 items ani isthe, 5 tho guninchi 15 return chestundi. Aa result screen meeda chupinchalante vidiga cheppali.',
    },
  },
  {
    terms: ['if else', 'if and else', 'if statement', 'condition ante', 'conditions ante', 'షరతు', 'कंडीशन'],
    source: 'lesson:control-flow-functions', scope: 'concept',
    exercise: { python: 'start-2', javascript: 'start-2', java: 'start-2', typescript: 'start-5', rust: 'start-2' },
    answers: {
      en: 'A condition is a question with a yes or no answer. If the order total is at least 50, delivery is free. Otherwise, add a fee. The if branch runs for yes and the else branch runs for no. An order of exactly 50 qualifies. What happens at 49?',
      te: 'షరతు అంటే అవును లేదా కాదు అని జవాబు చెప్పగల ప్రశ్న. ఆర్డర్ విలువ కనీసం 50 ఉంటే డెలివరీ ఉచితం. లేదంటే రుసుము కలపాలి. అవును అయితే if భాగం, కాదు అయితే else భాగం నడుస్తుంది. సరిగ్గా 50 అయితే ఉచితం. మరి 49 అయితే?',
      hi: 'शर्त एक सवाल है जिसका जवाब हाँ या नहीं होता है। ऑर्डर कम से कम 50 का है तो डिलीवरी मुफ़्त है। वरना शुल्क जोड़ें। हाँ होने पर if वाला हिस्सा चलता है और नहीं होने पर else वाला। ठीक 50 पर डिलीवरी मुफ़्त है। 49 पर क्या होगा?',
      'te-Latn': 'Condition ante avunu leda kaadu ani cheppagalige prashna. Order total kanisam 50 unte delivery free. Lekapothe fee kalapali. Avunu ayithe if bhagam, kaadu ayithe else bhagam nadustundi. Sarigga 50 ayithe free. Mari 49 ayithe?',
    },
  },
  {
    terms: ['python', 'పైథాన్', 'पायथन', 'పైథాన్'], source: 'path:ai-engineer', scope: 'language',
    exercise: { python: 'first-greeting' },
    answers: {
      en: 'Python is a language for giving instructions to a computer. Try one instruction first. In print("Welcome"), the quotes mark the text and print shows Welcome on screen. Change the greeting and predict what the customer will see.',
      te: 'కంప్యూటర్‌కు సూచనలు ఇచ్చే భాష పైథాన్. ఒక్క సూచనతో మొదలుపెట్టండి. print("Welcome") లో కొటేషన్ గుర్తుల మధ్య ఉన్నది సందేశం. print దాన్ని తెరపై Welcome అని చూపిస్తుంది. సందేశం మార్చి కస్టమర్‌కు ఏమి కనిపిస్తుందో ఊహించండి.',
      hi: 'Python कंप्यूटर को निर्देश देने की एक भाषा है। एक निर्देश से शुरू करें। print("Welcome") में उद्धरण चिह्नों के बीच संदेश है। print स्क्रीन पर Welcome दिखाता है। संदेश बदलें और सोचें कि ग्राहक को क्या दिखाई देगा।',
      'te-Latn': 'Python ante computer ki instructions iche bhasha. Oka instruction tho start cheyandi. print("Welcome") lo quotes madhya unnadi message. Print chesthe screen meeda Welcome kanipistundi. Message marchi customer ki em kanipistundo oohinchandi.',
    },
  },
  {
    terms: ['overfitting', 'training vs inference', 'machine learning', 'ml basics', 'held out', 'ఓవర్‌ఫిట్టింగ్', 'मशीन लर्निंग', 'ओवरफिटिंग', 'अनुमान'], source: 'lesson:ml-training-overfitting',
    answers: {
      en: 'Training adjusts a model using examples. Inference uses the trained model to make a prediction on new input. A model can fit the training examples very well and still perform poorly on unseen examples. Use separate data to check how well it generalizes.',
      te: 'ట్రైనింగ్‌లో ఉదాహరణల ఆధారంగా మోడల్ మారుతుంది. ఇన్‌ఫరెన్స్‌లో ఆ మోడల్‌ను కొత్త ఇన్‌పుట్‌పై అంచనా వేయడానికి వాడతాం. ట్రైనింగ్ డేటాపై మంచి ఫలితం వచ్చినా, కొత్త డేటాపై తప్పులు రావచ్చు. అందుకే వేరే డేటాతో పరీక్షించాలి.',
      hi: 'ट्रेनिंग में उदाहरणों के आधार पर मॉडल बदलता है। इन्फ़रेंस में वही मॉडल नए इनपुट पर अनुमान लगाता है। ट्रेनिंग में अच्छे नतीजे आने के बाद भी नए उदाहरणों पर गलतियाँ हो सकती हैं। इसलिए अलग डेटा पर जाँचें।',
      'te-Latn': 'Training lo examples batti model ni adjust chestam. Inference lo ade model tho kotta input ki prediction istam. Training data meeda score bagunna kotta data meeda mistakes ravachu. Anduke separate data tho test cheyali.',
    },
  },
  {
    terms: ['llm', 'large language model', 'tokens', 'llms', 'ఎల్‌ఎల్‌ఎం', 'एलएलएम', 'टोकन'], source: 'lesson:how-llms-work',
    answers: {
      en: 'A language model turns text into tokens and predicts a distribution for the next token based on the context. It repeats that process to produce an answer. Fluent text can still contain factual errors, so test the answers against trusted sources.',
      te: 'భాషా మోడల్ పాఠ్యాన్ని టోకెన్లుగా విభజించి, ఇప్పటివరకు ఉన్న పాఠ్యం ఆధారంగా తదుపరి టోకెన్‌కు సంభావ్యతలను అంచనా వేస్తుంది. జవాబు రావడానికి ఇదే ప్రక్రియ పునరావృతమవుతుంది. భాష సహజంగా ఉన్నా విషయాలు తప్పవచ్చు, కాబట్టి నమ్మదగిన ఆధారాలతో చూసుకోండి.',
      hi: 'भाषा मॉडल पाठ को टोकन में बाँटता है और संदर्भ के आधार पर अगले टोकन की संभावनाएँ निकालता है। यह प्रक्रिया दोहराकर जवाब बनाता है। सहज लगने वाला जवाब भी गलत हो सकता है, इसलिए भरोसेमंद स्रोतों से जाँचें।',
      'te-Latn': 'Language model text ni tokens ga split chesi, context batti next token probabilities calculate chestundi. Ila repeat ayi answer vastundi. Answer fluent ga unna facts tappu undachu, kabatti trusted sources tho check cheyandi.',
    },
  },
  {
    terms: ['rag', 'retrieval', 'grounded answer', 'రాగ్', 'रैग', 'रिट्रीवल'], source: 'lesson:rag',
    answers: {
      en: 'RAG first retrieves relevant passages from a document collection, then sends them to the model with the question. It can provide current context and sources. If retrieval misses the right passage, the answer can still be wrong. Check retrieval and the final answer separately.',
      te: 'RAG ముందుగా పత్రాల నుంచి ప్రశ్నకు సంబంధించిన భాగాలను వెతుకుతుంది. తర్వాత ఆ భాగాలను ప్రశ్నతో పాటు మోడల్‌కు పంపుతుంది. సరైన భాగం దొరకకపోతే జవాబు తప్పవచ్చు. శోధన ఫలితాన్నీ, చివరి జవాబునీ విడిగా పరీక్షించండి.',
      hi: 'RAG पहले दस्तावेज़ों में सवाल से जुड़े अंश खोजता है और फिर उन्हें सवाल के साथ मॉडल को देता है। सही अंश न मिले तो जवाब गलत हो सकता है। खोज के नतीजों और अंतिम जवाब की अलग-अलग जाँच करें।',
      'te-Latn': 'RAG mundu documents lo question ki sambandhinchina passages vetukutundi. Aa passages ni question tho paatu model ki istundi. Correct passage dorakakapothe answer tappu avvachu. Retrieval ni, final answer ni separate ga test cheyandi.',
    },
  },
  {
    terms: ['agent', 'agentic', 'tool calling', 'tool call', 'ఏజెంట్', 'एजेंट', 'टूल कॉल'], source: 'lesson:ai-agent-loop',
    answers: {
      en: 'A tool-using agent can ask the application to run a defined tool, such as reading one record. Your code validates the arguments, decides whether the tool is allowed, and returns the result. Start with a read-only tool and a small call limit.',
      te: 'టూల్ వాడే ఏజెంట్ ఒక రికార్డు చదవడం వంటి పనిని చేయమని అప్లికేషన్‌ను అడగగలదు. మీ కోడ్ ఇన్‌పుట్‌ను పరీక్షించి, ఆ టూల్‌కు అనుమతి ఉందో చూసి ఫలితాన్ని తిరిగి ఇస్తుంది. మొదట రికార్డు చదివే టూల్‌తో, తక్కువ కాల్ పరిమితితో ప్రారంభించండి.',
      hi: 'टूल इस्तेमाल करने वाला एजेंट ऐप से एक तय काम करने को कह सकता है, जैसे कोई रिकॉर्ड पढ़ना। आपका कोड इनपुट की जाँच करता है, अनुमति तय करता है और परिणाम लौटाता है। शुरुआत केवल पढ़ने वाले टूल और छोटी कॉल सीमा से करें।',
      'te-Latn': 'Tool-using agent app ni oka record chadavamani adagagaladu. Mee code input valid aa, tool allowed aa ani check chesi result istundi. Mundu read-only tool tho start chesi, call limit pettandi.',
    },
  },
  {
    terms: ['dns', 'domain name', 'డీఎన్‌ఎస్', 'डीएनएस', 'डोमेन'], source: 'lesson:open-a-website',
    answers: {
      en: 'DNS answers questions about names. For a typical website, the browser or operating system asks a resolver for an IP address so it can start a connection. A DNS failure can stop the request before the web server ever sees it.',
      te: 'DNS వెబ్‌సైట్ పేరుకు సంబంధించిన IP చిరునామాను కనుగొనడంలో సహాయపడుతుంది. కనెక్షన్ మొదలుపెట్టడానికి బ్రౌజర్ లేదా ఆపరేటింగ్ సిస్టమ్ రిజాల్వర్‌ను అడుగుతుంది. DNS విఫలమైతే అభ్యర్థన వెబ్ సర్వర్‌ వరకు వెళ్లకపోవచ్చు.',
      hi: 'DNS वेबसाइट के नाम से उसका IP पता खोजने में मदद करता है। कनेक्शन शुरू करने से पहले ब्राउज़र या ऑपरेटिंग सिस्टम रिज़ॉल्वर से पता पूछता है। DNS विफल होने पर अनुरोध वेब सर्वर तक पहुँचने से पहले रुक सकता है।',
      'te-Latn': 'DNS website peru ki IP address kanukkovadaniki help chestundi. Connection start ayye mundu browser leda OS resolver ni address adugutundi. DNS fail ayite request web server varaku vellakapovachu.',
    },
  },
  {
    terms: ['subnet', 'cidr', 'subnetting', 'సబ్‌నెట్', 'सबनेट'], source: 'lesson:ip-subnets',
    answers: {
      en: 'A subnet is an address range on a network. In 192.168.10.0/26, the first 26 bits are the prefix, leaving 64 addresses in the block. If the destination is outside the local subnet, the host generally sends packets to a router.',
      te: 'సబ్‌నెట్ అంటే నెట్‌వర్క్‌లోని చిరునామాల పరిధి. 192.168.10.0/26లో మొదటి 26 బిట్లు ప్రిఫిక్స్. ఆ బ్లాక్‌లో 64 చిరునామాలు ఉంటాయి. గమ్యం స్థానిక సబ్‌నెట్ బయట ఉంటే సాధారణంగా ప్యాకెట్లు రౌటర్‌కు వెళ్తాయి.',
      hi: 'सबनेट नेटवर्क के पतों की एक सीमा है। 192.168.10.0/26 में पहले 26 बिट प्रीफ़िक्स हैं और उस ब्लॉक में 64 पते हैं। अगर गंतव्य स्थानीय सबनेट के बाहर है, तो होस्ट आम तौर पर पैकेट राउटर को भेजता है।',
      'te-Latn': 'Subnet ante network lo address range. 192.168.10.0/26 lo mundu 26 bits prefix. Aa block lo 64 addresses untayi. Destination local subnet bayata unte, host usually packets ni router ki pampistundi.',
    },
  },
  {
    terms: ['cloud', 'region', 'availability zone', 'క్లౌడ్', 'రీజియన్', 'क्लाउड', 'रीजन'], source: 'lesson:regions-availability-zones',
    answers: {
      en: 'A cloud region is a geographic area served by a cloud provider. Many regions have multiple availability zones designed to isolate some infrastructure failures. Check the provider’s regional service list and plan for what happens if a zone becomes unavailable.',
      te: 'క్లౌడ్ రీజియన్ అంటే క్లౌడ్ ప్రొవైడర్ సేవలు అందించే భౌగోళిక ప్రాంతం. చాలా రీజియన్లలో కొన్ని వైఫల్యాల ప్రభావాన్ని వేరు చేయడానికి పలు అవైలబిలిటీ జోన్లు ఉంటాయి. మీకు కావాల్సిన సేవలు ఏ ప్రాంతంలో ఉన్నాయో చూడండి. ఒక జోన్ అందుబాటులో లేకపోతే ఏమవుతుందో ముందే ఆలోచించండి.',
      hi: 'क्लाउड रीजन वह भौगोलिक क्षेत्र है जहाँ प्रदाता सेवाएँ देता है। कई रीजन में ऐसे अलग अवेलेबिलिटी ज़ोन होते हैं जो कुछ ढाँचागत विफलताओं का असर सीमित करते हैं। प्रदाता की सेवा सूची देखें और एक ज़ोन के बंद होने की योजना बनाएँ।',
      'te-Latn': 'Cloud region ante provider services andinche geographic area. Chala regions lo separate availability zones untayi, konni failures effect limit cheyadaniki. Mee service ekkada available undo check chesi, oka zone down ayite em chestaro plan cheyandi.',
    },
  },
  {
    terms: ['terraform', 'plan and apply', 'infrastructure as code', 'టెరాఫార్మ్', 'टेराफॉर्म'], source: 'lesson:terraform-plan-apply',
    answers: {
      en: 'A Terraform plan previews changes needed to bring infrastructure toward the declared configuration. Apply executes changes. Review replacements and deletions before applying. The TechVisual lab can teach that workflow without provisioning real resources.',
      te: 'Terraform ప్లాన్‌లో కాన్ఫిగరేషన్‌కు చేరుకోవడానికి అవసరమైన మార్పులు ముందుగా కనిపిస్తాయి. అప్లై ఆ మార్పులను అమలు చేస్తుంది. అమలు చేసే ముందు రీప్లేస్‌మెంట్‌లు, తొలగింపులు పరిశీలించండి. TechVisual ల్యాబ్‌లో నిజమైన వనరులు సృష్టించకుండా సాధన చేయవచ్చు.',
      hi: 'Terraform प्लान घोषित कॉन्फ़िगरेशन तक पहुँचने के लिए ज़रूरी बदलाव दिखाता है। अप्लाई उन्हें लागू करता है। लागू करने से पहले बदलने और हटाने वाले संसाधनों की जाँच करें। TechVisual लैब में असली संसाधन बनाए बिना अभ्यास करें।',
      'te-Latn': 'Terraform plan configuration ki match avvadaniki em changes kavalo munduga chupistundi. Apply aa changes execute chestundi. Apply mundu replacements, deletions check cheyandi. TechVisual lab lo real resources create cheyakunda practice cheyochu.',
    },
  },
  {
    terms: ['data science', 'data scientist', 'డేటా సైన్స్', 'డేటా సైంటిస్ట్', 'डेटा साइंस', 'डेटा साइंटिस्ट'],
    source: 'topic:data-science',
    answers: {
      en: 'Data science uses recorded observations to test ideas and make predictions. If a shop gets more orders, check how many people visited. More traffic alone could explain the increase. A fair test helps you measure the effect of changing the checkout.',
      te: 'నమోదైన వివరాలతో ఒక అంచనా సరైందో లేదో పరీక్షించడం, ముందేం జరగొచ్చో అంచనా వేయడం డేటా సైన్స్‌లో భాగం. ఆర్డర్లు పెరిగితే ఎంతమంది సైట్‌కు వచ్చారో కూడా చూడండి. ఎక్కువ మంది రావడం వల్లే ఆర్డర్లు పెరిగి ఉండొచ్చు.',
      hi: 'डेटा साइंस में दर्ज जानकारी से किसी विचार को परखते हैं और अनुमान लगाते हैं। किसी दुकान में ऑर्डर बढ़े तो यह भी देखें कि कितने लोग आए। हो सकता है कि ज़्यादा लोगों के आने से ही ऑर्डर बढ़े हों।',
      'te-Latn': 'Data science ante record chesina vivaralatho oka idea ni test cheyadam, mundu em jaragavachho anchana veyadam. Orders perigite site ki entha mandi vacharo kuda choodandi. Visitors peragadam valle orders perigi undavachu.',
    },
  },
  {
    terms: ['sample mean', 'median', 'sampling bias', 'sample average', 'మధ్యగతం', 'మధ్య విలువ', 'माध्यिका', 'औसत'],
    source: 'lesson:sampling-and-averages',
    answers: {
      en: 'The mean shares the total equally. The median is the middle of the sorted data, or the mean of the two middle values for an even count. For waits of 10, 11 and 60 minutes the mean is 27 and the median is 11. Both summaries can mislead if you only measure quiet hours.',
      te: '10, 11, 60 నిమిషాల నిరీక్షణ సమయాల మొత్తం 81. దాన్ని మూడుతో భాగిస్తే సగటు 27. క్రమంలో మధ్య విలువ 11 కాబట్టి అది మీడియన్. రద్దీ లేని సమయాలను మాత్రమే తీసుకుంటే రెండూ రోజంతటి పరిస్థితిని చూపకపోవచ్చు.',
      hi: '10, 11 और 60 मिनट का कुल इंतज़ार 81 मिनट है। तीन से भाग देने पर औसत 27 है। क्रम में बीच की संख्या 11 है, इसलिए माध्यिका 11 है। सिर्फ़ कम भीड़ वाले समय को मापने से दोनों आँकड़े भटका सकते हैं।',
      'te-Latn': '10, 11, 60 nimishala total 81. Moodutho divide chesthe mean 27. Order lo pettaka madhyalo unna 11 median avutundi. Quiet hours maatrame teesukunte rendu values rojantha ela undo cheppalevu.',
    },
  },
  {
    terms: ['pandas', 'numpy', 'data cleaning', 'డేటా క్లీనింగ్', 'डेटा क्लीनिंग'],
    source: 'lesson:cleaning-order-data',
    answers: {
      en: 'pandas helps Python work with tables. NumPy calculates with arrays of numbers. Before computing a mean, check repeated order IDs and set missing amounts aside. A recorded zero counts as an observation. A missing amount needs investigation.',
      te: 'పైథాన్‌లో పట్టికల కోసం pandas, సంఖ్యల సమూహాలపై గణనలకు NumPy వాడతాం. సగటు తీసుకునే ముందు ఒకే ఆర్డర్ రెండుసార్లు వచ్చిందేమో చూడండి. నమోదు చేసిన సున్నాను లెక్కలోకి తీసుకోండి. ఖాళీగా ఉన్న విలువను విడిగా పరిశీలించండి.',
      hi: 'Python में pandas से तालिकाओं पर काम करते हैं और NumPy से संख्याओं के समूह पर गणना करते हैं। औसत निकालने से पहले दोहराए गए ऑर्डर जाँचें। दर्ज शून्य को गिनें और खाली राशि की अलग से जाँच करें।',
      'te-Latn': 'Python lo tables kosam pandas, numbers meeda calculations kosam NumPy vadatham. Average mundu duplicate orders check cheyandi. Amount zero ayite lekkalo theesukovali. Missing amount ni separate ga investigate cheyandi.',
    },
  },
  {
    terms: ['churn', 'customer churn', 'classification threshold', 'చర్న్', 'चर्न'],
    source: 'lesson:churn-thresholds',
    answers: {
      en: 'Churn means customers stop using a service. A model gives each customer a risk score. Lowering the cutoff flags more people or the same number. It may catch more cancellations and also create more false alarms. Compare both costs on separate validation data.',
      te: 'కస్టమర్లు సేవ వాడటం మానేయడాన్ని చర్న్ అంటారు. మోడల్ ఇచ్చే స్కోర్‌కు పరిమితి తగ్గిస్తే ఎక్కువ మందిని గుర్తించవచ్చు. పొరపాటుగా హెచ్చరికలు కూడా పెరగవచ్చు. రెండింటి ఖర్చును వేరే డేటాపై పోల్చండి.',
      hi: 'ग्राहक का सेवा छोड़ना चर्न कहलाता है। मॉडल के स्कोर की सीमा घटाने पर सेवा छोड़ने वाले ज़्यादा ग्राहक मिल सकते हैं। साथ ही गलत चेतावनियाँ भी बढ़ सकती हैं। अलग रखे डेटा पर दोनों की लागत की तुलना करें।',
      'te-Latn': 'Churn ante customers service vadatam maneyadam. Model score cutoff taggisthe inka ekkuva cancellations munduga kanipinchavachu. False alarms kuda peragavachu. Rendu mistakes kharchu separate validation data meeda compare cheyandi.',
    },
  },
  {
    terms: ['A/B test', 'A/B testing', 'AB testing', 'ఏ బీ టెస్ట్', 'ए बी टेस्ट'],
    source: 'lesson:ab-testing',
    answers: {
      en: 'An A/B test randomly assigns each visitor to one version. If 20 of 100 buy in A and 24 of 100 buy in B, the observed gap is four percentage points. Check missing visits and uncertainty before recommending a change.',
      te: 'A/B పరీక్షలో ప్రతి సందర్శకుడికి యాదృచ్ఛికంగా ఒక వెర్షన్ చూపిస్తాం. వంద మందిలో Aలో 20 మంది, Bలో 24 మంది కొంటే తేడా నాలుగు శాతం పాయింట్లు. నిర్ణయం తీసుకునే ముందు మిస్సయిన వివరాలు, ఫలితంలోని అనిశ్చితి పరిశీలించండి.',
      hi: 'A/B परीक्षण में हर व्यक्ति को यादृच्छिक रूप से एक संस्करण मिलता है। सौ में से A में 20 और B में 24 लोग खरीदें तो अंतर चार प्रतिशत अंक है। बदलाव से पहले अधूरे रिकॉर्ड और नतीजे की अनिश्चितता जाँचें।',
      'te-Latn': 'A/B test ante okko visitor ki random ga oka version chupinchadam. 100 mandilo A lo 20, B lo 24 konte difference 4 percentage points. Change chese mundu missing visits, uncertainty check cheyandi.',
    },
  },
];

const pythonNotes: StudyNote[] = pythonBasics.map(({ unit, terms, answers }) => ({
  source: 'topic:programming', exercise: { python: unit }, terms, answers,
}));
// Keep course-specific aliases out of the global closest-match dictionary.
// "map" in one programming course is not a general search synonym.
export const unscopedNotes: readonly StudyNote[] = [...generalNotes, ...pythonNotes];
const indexes = new Map<LanguageId, ReturnType<typeof courseIndex>>();
function courseIndex(course: LanguageId, entries: CourseNote[]) {
  const byTerm = new Map<string, StudyNote>();
  const byId = new Map<string, StudyNote>();
  for (const { id, terms, answers, unit } of entries) {
    const note: StudyNote = { source: 'topic:programming', exercise: { [course]: unit }, terms, answers };
    byId.set(id, note);
    for (const term of terms) byTerm.set(courseSubject(term), note);
  }
  return { byTerm, byId };
}
for (const { id } of LANGUAGE_COURSES) {
  if (id !== 'python') indexes.set(id, courseIndex(id, courseNotes[id]));
}
export const STUDY_NOTES: readonly StudyNote[] = [
  ...unscopedNotes, ...Array.from(indexes.values()).flatMap(index => [...index.byId.values()]),
];

function courseAnswer(language: LanguageId, text: string) {
  const index = indexes.get(language);
  if (!index) return;
  const subject = courseSubject(text);
  if (!subject) return namedLanguage(text) ? index.byId.get('start') : undefined;
  const exact = index.byTerm.get(subject);
  if (exact) return exact;
  const intent = codingIntent(text, language);
  if (intent) return index.byId.get(intent);

  // Allow one inserted, missed or transposed letter in an otherwise complete
  // subject. Avoid short acronyms, arbitrary substitutions and ambiguous hits.
  if (!/^[a-z]{4,24}$/.test(subject)) return;
  let result: StudyNote | undefined;
  for (const [alias, note] of index.byTerm) {
    if (!/^[a-z]{4,24}$/.test(alias) || spellingDistance(subject, alias, 1) !== 1) continue;
    if (alias.length === subject.length && [...alias].sort().join('') !== [...subject].sort().join('')) continue;
    if (result && result !== note) return;
    result = note;
  }
  return result;
}

export const MAX_QUESTION = 360;

export const echoesQuestion = (answer: string, question: string): boolean => normalized(answer) === normalized(question);

// Short names like "set", "input" and "list" are also ordinary words.
// Match the whole subject after removing question framing. A linked list,
// a test input or "set up Docker" must not become a Python definition.
const pythonById = new Map(pythonBasics.map(({ id }, index) => [id, pythonNotes[index]!]));
const pythonByTerm = new Map(pythonNotes.flatMap(note =>
  note.terms.map(term => [normalized(term), note] as const)));

function questionSubject(text: string) {
  // Strip a language qualifier only as a complete word, then common ways
  // to ask for a definition. Preserve qualifiers such as "linked" and "test".
  const subject = text
    .replace(/(?:^| )(?:in python|python(?: lo| mein| में)?|పైథాన్(?: లో)?|पायथन(?: में)?)(?= |$)/gu, ' ')
    .replace(/\s+/gu, ' ').trim()
    .replace(/^(?:please |can you |could you |tell me about |explain (?:to me )?)+/, '')
    .replace(/^(?:what is the difference between|what (?:is|are|does)|how (?:do i|do we|can i|does)|how to|what s|define|meaning of|difference between) /, '')
    .replace(/^(?:use |read |reading |a |an |the )+/, '')
    .replace(/ (?:please|with (?:an )?example|in simple words)$/u, '')
    .replace(/ (?:ante (?:enti|emiti|yenti|em)|gurinchi cheppu|ela (?:vadali|vaadali)|అంటే (?:ఏంటి|ఏమిటి)|क्या (?:है|होता है|हैं)|mean|work|works|do|meaning|used for)$/u, '')
    .trim();
  if (/^(?:break|continue|break and continue) in (?:a )?(?:for |while )?loop$/.test(subject)) return subject.split(' in ')[0]!;
  return subject;
}

/** Context alone does not turn an unknown question into a request for a recap. */
export function asksForRecap(question: string): boolean {
  const text = normalized(question.slice(0, MAX_QUESTION));
  return /\b(this lesson|this topic|lesson summary|explain (it|that) again|summari[sz]e (it|this)|ee lesson|ee topic|malli cheppandi)\b/.test(text)
    || /ఈ పాఠం|ఈ అంశం|మళ్లీ చెప్పండి|इस पाठ|यह पाठ|फिर से समझा/.test(text);
}

// Allow one typing error per keyword only when the whole phrase is recognised.
// A lone “pythn” or “variabel” still belongs in Closest matches.
function pythonVariableAlias(phrase: string): string | undefined {
  const keywords = ['python', 'variable', 'variables'];
  const corrected = phrase.replace(/[a-z]+/g, word =>
    keywords.includes(word) ? word : keywords.find(key => spellingDistance(word, key, 1) === 1) ?? word,
  );
  return pythonVariableTerms.find(term => corrected.includes(` ${term} `));
}

// A short, specific term like "loop" or "API" beats "Python". Keep domain
// questions such as "agent loop" ahead of general programming vocabulary.
const priority = { topic: 0, concept: 1, language: 2, career: 3 };

export function studyExercise(note: StudyNote | undefined, question: string, selected?: LanguageId) {
  if (!note?.exercise) return;
  const language = namedLanguage(question.slice(0, MAX_QUESTION)) ?? selected ?? 'python';
  const course = LANGUAGE_COURSES.find(({ id }) => id === language);
  if (!course) return;
  const unit = note.exercise[course.id];
  return unit ? { course, unit } : undefined;
}

export function findStudyNote(question: string, lesson?: string, selected?: LanguageId): StudyNote | undefined {
  const phrase = ` ${normalized(question.slice(0, MAX_QUESTION))} `;
  const lang = namedLanguage(question.slice(0, MAX_QUESTION)) ?? selected;
  const python = !lang || lang === 'python';
  if (lang && lang !== 'python' && lang !== 'other') {
    const answer = courseAnswer(lang, phrase.trim());
    if (answer) return answer;
  }
  const subject = questionSubject(phrase.trim());
  if (python) {
    const intent = codingIntent(phrase.trim(), lang);
    const basic = pythonByTerm.get(phrase.trim()) ?? pythonByTerm.get(subject) ??
      (intent && pythonById.get(intent));
    if (basic) return basic;
    if (/^variables?$/.test(subject)) return generalNotes.find(n => n.terms.includes('python variable'));
    // A one-letter difference can be a real word such as "unction".
    // Only repair known spellings when the whole subject is a function.
    if (/^(?:fuction|funtion|funciton|fucntion)s?$/.test(subject)) return generalNotes.find(n => n.terms.includes('function'));
  }
  const alias = pythonVariableAlias(phrase);
  return generalNotes
    .filter(note => python || (note.scope !== 'language' && !note.exercise))
    // A language name by itself doesn't answer an unknown Python question.
    .filter(note => note.scope !== 'language' || !subject || /^(?:what is|what s|explain|ante enti|అంటే ఏమిటి|क्या है)$/.test(subject) ||
      /\b(start|learn|begin|install|valuable|course|roadmap|nerchukovali|nerchukovaali)\b|ప్రారంభ|शुरू/u.test(subject))
    .map((note) => ({
      note,
      score: Math.max(0, ...note.terms.map(normalized)
        .filter(term => term === alias || phrase.includes(` ${term} `))
        .map(term => term.length)),
    }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => priority[a.note.scope ?? 'topic'] - priority[b.note.scope ?? 'topic'] || b.score - a.score)[0]?.note
    ?? (lesson && asksForRecap(question) ? generalNotes.find((note) => note.source === `lesson:${lesson}`) : undefined);
}


/** Catch obvious language drift using scripts and common Roman Telugu words. */
export function usesAnswerScript(text: string, language: TutorLanguage): boolean {
  switch (language) {
    case 'te': return /\p{Script=Telugu}/u.test(text);
    case 'hi': return /\p{Script=Devanagari}/u.test(text);
    case 'te-Latn': return !/[\p{Script=Telugu}\p{Script=Devanagari}]/u.test(text)
      && /\b(?:ante|enti|idi|adi|ela|enduku|cheyandi|mundu|tarvata|lekapothe|ayite|ayithe|undi|untundi|untayi|oka|avvachu|avutundi|chestundi|kavali|tho|kosam|chesi|meeda|batti|kuda|vadutam|kotha|mee|ni|lo)\b/i.test(text);
    default: return /\p{Script=Latin}/u.test(text);
  }
}
