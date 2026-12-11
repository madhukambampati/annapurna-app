import type { ItemKey } from '../../data/types';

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
  answers: Record<TutorLanguage, string>;
}

export const STUDY_NOTES: readonly StudyNote[] = [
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
    terms: ['python', 'పైథాన్', 'पायथन', 'పైథాన్'], source: 'path:ai-engineer',
    answers: {
      en: 'Start by writing a small Python function that reads ticket records and counts them by priority. Learn lists, dictionaries, loops, and functions as you need them. Then try empty input and a missing priority.',
      te: 'ముందుగా టికెట్‌లను ప్రాధాన్యత ప్రకారం లెక్కించే చిన్న Python ఫంక్షన్ రాయండి. అవసరమైనప్పుడు లిస్టులు, డిక్షనరీలు, లూప్‌లు, ఫంక్షన్‌లు నేర్చుకోండి. తర్వాత ఖాళీ లిస్టుతో, ప్రాధాన్యత లేని టికెట్‌తో పరీక్షించండి.',
      hi: 'पहले एक छोटा Python फ़ंक्शन लिखें जो टिकटों को उनकी प्राथमिकता के अनुसार गिने। इसी अभ्यास से लिस्ट, डिक्शनरी, लूप और फ़ंक्शन सीखें। फिर खाली लिस्ट और बिना प्राथमिकता वाले टिकट से जाँचें।',
      'te-Latn': 'Munduga tickets ni priority batti count chese chinna Python function rayandi. Aa exercise lone lists, dictionaries, loops, functions nerchukondi. Tarvata empty list tho, priority leni ticket tho test cheyandi.',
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
];

export const MAX_QUESTION = 360;

const normalized = (s: string) => s.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)?.join(' ') ?? '';
export const echoesQuestion = (answer: string, question: string): boolean => normalized(answer) === normalized(question);

export function findStudyNote(question: string, lesson?: string): StudyNote | undefined {
  const phrase = ` ${normalized(question.slice(0, MAX_QUESTION))} `;
  return STUDY_NOTES
    .map((note) => ({
      note,
      score: Math.max(0, ...note.terms.filter((term) => phrase.includes(` ${normalized(term)} `)).map((term) => normalized(term).length)),
    }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)[0]?.note
    ?? STUDY_NOTES.find((note) => note.source === `lesson:${lesson}`);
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
