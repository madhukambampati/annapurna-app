import type { LanguageId } from '../../programming/types';
import type { TutorLanguage } from './studyNotes';
import { javaNotes } from './javaNotes';
import { rustNotes } from './rustNotes';
import { javascriptNotes, typescriptNotes } from './webNotes';

/** Each note belongs to a course. Units are existing workshop or foundation IDs. */
export interface CourseNote {
  id: string;
  unit: string;
  terms: string[];
  answers: Record<TutorLanguage, string>;
}

export type AdditionalCourse = Exclude<LanguageId, 'python'>;

function introduction(answers: CourseNote['answers']): CourseNote {
  return {
    id: 'start', unit: 'first-instructions', answers,
    terms: ['start', 'how do i start', 'how do i start with', 'how to start', 'how to learn',
      'where do i start', 'where do i start with', 'how can i learn', 'first program', 'programming',
      'start cheyali', 'start cheyyali', 'nerchukovali', 'మొదలుపెట్టాలి', 'స్టార్ట్ చేయాలి',
      'ఎక్కడ మొదలుపెట్టాలి', 'कैसे शुरू करूँ', 'कैसे शुरू करूं', 'कैसे सीखें'],
  };
}

const javaString: CourseNote = {
  id: 'string', unit: 'string-equality',
  terms: ['string', 'strings', 'స్ట్రింగ్', 'స్ట్రింగ్స్', 'स्ट्रिंग', 'स्ट्रिंग्स'],
  answers: {
    en: 'In Java, a String holds text. A ticket desk can save the word "OPEN" in a String called label. To check the text, use "OPEN".equals(label). Two labels can contain the same word even if they are separate objects.',
    te: 'జావాలో టెక్స్ట్‌ని దాచుకోవడానికి String వాడతాం. టికెట్ ఇంకా తెరిచే ఉంటే label అనే పేరుతో "OPEN" అని పెట్టామనుకోండి. అందులో "OPEN" ఉందో లేదో చూడటానికి "OPEN".equals(label) అని రాయండి. వేర్వేరు టికెట్లపై ఒకే మాట ఉండొచ్చు కదా!',
    hi: 'Java में String में हम टेक्स्ट रखते हैं। मान लीजिए टिकट का हाल बताने के लिए label में "OPEN" लिखा है। यह जाँचने के लिए कि उसमें "OPEN" है या नहीं, "OPEN".equals(label) लिखें। दो अलग लेबल पर एक ही शब्द लिखा हो सकता है।',
    'te-Latn': 'Java lo text ni String lo pettukuntam. Ticket inka open ga unte label lo "OPEN" ani pettam anukondi. Aa maata unda leda ani chudataniki "OPEN".equals(label) rayandi. Rendu veru veru tickets meeda oke maata undochu kada!',
  },
};

export const courseNotes: Record<AdditionalCourse, CourseNote[]> = {
  java: [introduction({
    en: 'Java is a language for giving a computer instructions. Imagine a ticket desk that needs to show a bus stop. First give the stop a name, then tell Java to display it. Try changing the destination and predict what the customer will see.',
    te: 'కంప్యూటర్‌కి ఏం చేయాలో చెప్పడానికి జావా వాడతాం. బస్సు ఎక్కడ ఆగుతుందో టికెట్ కౌంటర్ దగ్గర చూపించాలి అనుకోండి. ముందు ఆ ఊరి పేరు రాసి, తర్వాత దాన్ని చూపించమని చెబుతాం. ఊరి పేరు మారిస్తే ఏం కనిపిస్తుందో ఊహించండి.',
    hi: 'Java में हम कंप्यूटर को बताते हैं कि क्या करना है। मान लीजिए टिकट काउंटर पर बस के अगले स्टॉप का नाम दिखाना है। पहले नाम लिखें, फिर Java से उसे दिखाने को कहें। नाम बदलकर देखिए कि स्क्रीन पर क्या आता है।',
    'te-Latn': 'Computer ki em cheyalo cheppadaniki Java vadatam. Ticket counter daggara bus ekkada aaguthundo chupinchali anukondi. Mundu aa place peru raasi, tarvata adi chupinchamani cheptham. Peru maaristhe em kanipisthundo oohinchandi.',
  }), javaString, ...javaNotes],
  javascript: [introduction({
    en: 'JavaScript lets a web page respond to what you do. Imagine choosing delivery at checkout. Start by printing “On the way” in the console, the place where a program shows messages. Switch to pickup and see how the message changes.',
    te: 'వెబ్ పేజీలో మీరు ఎంచుకున్నదాన్ని బట్టి ఏం జరగాలో JavaScript లో రాయొచ్చు. ఆర్డర్ ఇంటికి పంపమని అడిగారనుకోండి. ముందు ప్రోగ్రామ్ మెసేజ్‌లు కనిపించే కన్సోల్‌లో “On the way” చూపించండి. మీరే వెళ్లి తీసుకుంటే మెసేజ్ ఎలా మారుతుందో చూడండి.',
    hi: 'JavaScript से वेब पेज आपकी पसंद के हिसाब से बदल सकता है। मान लीजिए आपने सामान घर मँगाया। पहले कंसोल में “On the way” दिखाएँ, जहाँ प्रोग्राम के संदेश आते हैं। अब दुकान से लेने का विकल्प चुनें और संदेश देखें।',
    'te-Latn': 'Web page lo meeru em select chesthe em jaragalo JavaScript lo rayachu. Order intiki pampamani adigaru anukondi. Program messages kanipinche console lo “On the way” chupinchandi. Pickup select chesthe message ela maruthundo chudandi.',
  }), ...javascriptNotes],
  typescript: [introduction({
    en: 'TypeScript adds checks to JavaScript so you can catch some mistakes before running a program. Imagine a sign that tells visitors which desk to go to. Say the desk label must be text. Try a number instead and see why the check matters.',
    te: 'JavaScript కోడ్ రన్ చేసే ముందే కొన్ని తప్పులు పట్టుకోవడానికి TypeScript ఉపయోగపడుతుంది. వచ్చినవాళ్లు ఏ డెస్క్‌కి వెళ్లాలో చూపించాలనుకోండి. డెస్క్ పేరు టెక్స్ట్‌గా ఉండాలని చెబుతాం. బదులుగా నంబర్ ఇస్తే ఏం చెబుతుందో చూడండి.',
    hi: 'TypeScript से JavaScript प्रोग्राम चलाने से पहले ही कुछ गलतियाँ पकड़ सकते हैं। मान लीजिए मेहमानों को सही काउंटर तक भेजना है। तय करें कि काउंटर का नाम टेक्स्ट में होना चाहिए। उसकी जगह संख्या देकर देखिए कि क्या गलती दिखती है।',
    'te-Latn': 'JavaScript code lo konni mistakes run chese munde pattukodaniki TypeScript panikostundi. Visitors ye desk ki vellalo chupinchali anukondi. Desk peru text ga undalani cheptham. Number isthe em chepthundo chudandi.',
  }), ...typescriptNotes],
  rust: [introduction({
    en: 'Rust is a language that checks many rules before your program runs. Imagine a driver looking for the right place to load a truck. Name the spot with let bay = "C4"; and use println!("{bay}"); to show it. Try a second spot and predict the new output.',
    te: 'Rust లో ప్రోగ్రామ్ నడిచే ముందే చాలా తప్పులు తెలుస్తాయి. డ్రైవర్ లారీ ఎక్కడ ఆపాలో వెతుకుతున్నారనుకోండి. ఆ చోటుకి let bay = "C4"; అని కోడ్ ఇచ్చి println!("{bay}"); తో చూపించండి. వేరే చోటు ఎంచుకుంటే ఏం కనిపిస్తుందో ఊహించండి.',
    hi: 'Rust में प्रोग्राम चलने से पहले कई गलतियाँ पता चल जाती हैं। एक ड्राइवर को बताना है कि ट्रक में सामान कहाँ भरना है। उस जगह का कोड let bay = "C4"; लिखें और println!("{bay}"); से दिखाएँ। दूसरी जगह चुनकर बताइए कि अब क्या दिखेगा।',
    'te-Latn': 'Rust lo program run ayye munde chala mistakes telustayi. Driver ki truck ekkada aapalo cheppali anukondi. Aa place ki let bay = "C4"; ani code ichi println!("{bay}"); tho chupinchandi. Place maaristhe em kanipisthundo oohinchandi.',
  }), ...rustNotes],
};
