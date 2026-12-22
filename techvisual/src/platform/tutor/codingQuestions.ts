import type { LanguageId } from '../../programming/types';
import { spellingDistance } from '../search/spelling';

// Keep the learner's original wording on screen. Expand only the complete
// word for matching notes, lesson questions and excerpts.
export const expandWhats = (text: string) => text.replace(/\bwhat['’]?s\b/gi, 'what is');

export const normalized = (s: string) =>
  expandWhats(s).normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)?.join(' ') ?? '';

// Keep course selection separate from the language of the reply. Match whole
// words, so JavaScript never sends a learner to Java.
const languageNames: Record<LanguageId, string[]> = {
  java: ['java', 'जावा', 'జావా', 'జావాలో', 'jvaa', 'jva', 'javaa', 'jaav'],
  javascript: ['javascript', 'js', 'javscript', 'जावास्क्रिप्ट', 'జావాస్క్రిప్ట్', 'జావాస్క్రిప్టులో', 'జావాస్క్రిప్ట్‌లో'],
  typescript: ['typescript', 'ts', 'टाइपस्क्रिप्ट', 'టైప్‌స్క్రిప్ట్', 'టైప్స్క్రిప్ట్', 'టైపుస్క్రిప్ట్'],
  python: ['python', 'py', 'పైథాన్', 'పైథాన్‌లో', 'पायथन'],
  rust: ['rust', 'రస్ట్', 'రస్టు', 'రస్టులో', 'రస్ట్‌లో', 'rsut', 'ruts', 'rustt', 'रस्ट'],
};
const languages = new Map(Object.entries(languageNames).flatMap(([id, aliases]) =>
  aliases.map(alias => [normalized(alias), id as LanguageId] as const)));

// A zero-width joiner can split the written name in Telugu. Rejoin only
// known course names, including their common locative forms.
function courseWords(question: string) {
  return normalized(question)
    .replace(/\b(java|type) script\b/g, '$1script')
    .replace(/(జావా|టైప్) స్క్రిప్ట్/gu, '$1స్క్రిప్ట్')
    .replace(/(जावा|टाइप) स्क्रिप्ट/gu, '$1स्क्रिप्ट')
    .split(' ').map(word => {
      if (languages.has(word)) return languages.get(word)!;
      if (/^[a-z]{9,11}$/.test(word)) {
        for (const key of ['javascript', 'typescript']) {
          if (spellingDistance(word, key, 1) === 1) return key;
        }
      }
      return word;
    });
}

export function namedLanguage(question: string) {
  const words = courseWords(question);
  const mentioned = new Set(words.map(word => languages.get(word)).filter(id => id !== undefined));
  if (mentioned.size > 1 || /\b(?:kotlin|ruby|php|swift|golang|scala|perl|csharp|cpp|c|in go|go lang|in r|lua|dart|haskell|matlab)\b/.test(words.join(' '))
    || /\bc(?:\+\+|#)/i.test(question)) return 'other';
  return [...mentioned][0];
}

// Recognise an action + its object, whichever comes first. Only correct a
// short, bounded vocabulary, never guess a meaning for arbitrary identifiers.
const wordsByMeaning = {
  code: 'code program script కోడ్ కోడు ప్రోగ్రామ్ कोड प्रोग्राम',
  error: 'error errors exception traceback ఎర్రర్ ఎరర్ లోపం తప్పు एरर त्रुटि गलती',
  run: 'run running work working runs execute start pani రన్ నడవడం అవ్వడం పని काम चल चलता चलती रन',
  negative: 'not won doesn didn isn cant cannot wont doesnt broken failed failing fails avvatledu avvatledhu avvadamledu avvadamledhu avatledu avatledhu avvatle kavatledu kaavatledu cheyatledu cheyatledhu cheyaledu cheyadamledu cheyadamledhu cheydamledu cheyyadamledu cheyatle cheyattledu cheyyatledu ledu ledhu le లేదు అవ్వట్లేదు అవట్లేదు కావట్లేదు नहीं नही',
  list: 'list lists లిస్ట్ లిస్టు లిస్ట్‌లో లిస్టులో లిస్టుకి లిస్ట్‌కి లిస్ట్‌లోంచి లిస్టులోంచి జాబితా జాబితాలో लिस्ट सूची',
  dictionary: 'dictionary dictionaries dict డిక్షనరీ డిక్షనరి డిక్షనరీకి डिक्शनरी शब्दकोश',
  remove: 'remove removing delete deleting teeyali teeseyali tiseyali theeyali తీయాలి తీసేయాలి తొలగించాలి हटाना हटाएँ हटाएं हटाऊं निकालें निकालना',
  tuple: 'tuple tuples టుపుల్ ట్యూపిల్ టపుల్ ట్యూపుల్ टपल टुपल ट्यूपल',
  add: 'add adds adding append appending include జోడించాలి చేర్చాలి చేర్చడం పెట్టాలి కలపాలి యాడ్ जोड़ें जोड़ना जोड़ते डालें डालना जोड़ूं ऐड',
  class: 'class classes క్లాస్ తరగతి क्लास कक्षा',
  syntax: 'syntaxerror',
  string: 'string strings స్ట్రింగ్ స్ట్రింగ్స్ स्ट्रिंग स्ट्रिंग्स',
  compare: 'difference differences compare vs different between diff theda teda తేడా अंतर फर्क फ़र्क़',
};
const concepts = new Map(Object.entries(wordsByMeaning).flatMap(([key, words]) =>
  words.split(' ').map(word => [normalized(word), key] as const)));
const typoTerms = ['dictionary', 'syntaxerror', 'list', 'tuple', 'class', 'string', 'append', 'error', 'program', 'difference'];
// For a short subject, inserting or dropping a letter can make another
// word (sting, classy, staring). Restrict those edits to known typos.
const shortDefinitionTypos = new Set(['clas', 'classs', 'listt', 'tupl', 'tuplle', 'sring', 'strin', 'strng', 'stringg']);
function concept(word: string) {
  const exact = concepts.get(word);
  if (exact) return exact;
  // Only accept an extra, missing or transposed letter. Substitutions
  // would turn ordinary words like "glass" and "last" into code topics.
  if (!/^[a-z]{4,11}$/.test(word)) return;
  const corrected = typoTerms.find(key => spellingDistance(word, key, 1) === 1 &&
    (key.length !== word.length || [...key].sort().join('') === [...word].sort().join('')));
  return corrected && concepts.get(corrected);
}

export function codingIntent(text: string, course?: LanguageId) {
  const words = courseWords(text);
  if (words.some(word => /^(linked|linkedlist|adjacency|graph|queue|storage|css|school|classroom|deployment|quantum|git|docker|terraform|http|api|dns|rag|sql|लिंक्ड|లింక్డ్)$/.test(word))) return;
  const scoped = course && course !== 'python';
  const keys = new Set(words.map(concept));
  if (scoped) {
    const web = course === 'javascript' || course === 'typescript';
    // A fixed array in Java or Rust is not a growable list.
    const collection = web ? /^(arrays?|అర్రే|అరే|ऐरे|एरे)$/u
      : course === 'java' ? /^arraylists?$/ : /^(vec|vectors?)$/;
    if (words.some(w => collection.test(w))) keys.add('list');
    if (words.some(w => web ? /^objects?$/.test(w) : /^(hashmaps?|maps?)$/.test(w))) keys.add('dictionary');
    if (words.includes('push')) keys.add('add');
  }
  // A named error is more specific than "my code shows an error".
  if (!scoped && /\btype ?errors?\b|టైప్ ఎర్రర్|टाइप एरर/u.test(text)) return 'type-error';
  if (keys.has('syntax') || /\bsyntax errors?\b|సింటాక్స్ ఎర్రర్|सिंटैक्स एरर/u.test(text)) return 'syntax-error';
  if (scoped && /\b(reference ?error|cannot find (?:symbol|value)|not defined|undefined variable|case sensitive)\b/.test(text)) return 'name-error';
  if (/\bname ?error\b|నేమ్ ఎర్రర్|नेम एरर/u.test(text)) return 'name-error';
  const failure = keys.has('negative') || /\bcan t\b|ట్లేదు|టలేదు|vatle/u.test(text);
  if ((keys.has('code') && keys.has('error')) || (keys.has('run') && failure && (keys.has('code') || course))) return 'errors';
  if (keys.has('error') && /\b(getting|throws|shows|fix|stuck|reading|read|vasthe|vastundi|vasthundi|vachindi|ostundi)\b|వచ్చి|వస్తే|వస్తో|వస్తుంది|आए|आ रहा|दिख/u.test(text)) return 'errors';
  if (keys.has('list') && (keys.has('tuple') || keys.has('dictionary'))) {
    const pair = words.some(w => ['and', 'or', 'aur', 'ki', 'మరియు', 'और'].includes(w)) || words.length === 2;
    if (keys.has('compare') || pair) return keys.has('dictionary') ? 'list-dictionary' : 'list-tuple';
  }
  // A general removal example cannot also explain deduplication, popping
  // the last item, clearing the collection or deleting a particular index.
  if (keys.has('list') && keys.has('remove') && !keys.has('add') &&
      !/\b(index|position|duplicates?|all|every|last|empty|clear|pop|slice|dictionary|tuple)\b/.test(text)) return 'list-remove';
  if (keys.has('list') && keys.has('add') && !/\b(delete|remove|sort|prepend|front|index|position|beginning|first|insert)\b/.test(text)) return scoped ? 'list-add' : 'list';
  // A class definition is different from specific questions about class
  // attributes, inheritance, etc. Require a definition-shaped question.
  // Ignore a misspelt Python qualifier only inside a recognised definition.
  // A lone "pythn" still goes to the existing spelling suggestions.
  const subject = words.filter(word => !languages.has(word) && !intro.has(word)
    && !(/^[a-z]{5,7}$/.test(word) && spellingDistance(word, 'python', 1) === 1));
  if (subject.length === 1) {
    const word = subject[0]!;
    const name = concept(word);
    if (name === 'dictionary') return name;
    if (name === 'class' || name === 'string' || name === 'list' || name === 'tuple') {
      // Same-length corrections have already passed the transposition check.
      if (scoped || concepts.has(word) || word.length === name.length || shortDefinitionTypos.has(word)) return name;
    }
  }
}

// Only use a fully recognised subject. Keep qualifiers such as "linked"
// and "CSS" so an incidental keyword cannot answer a different question.
export function courseSubject(text: string) {
  return courseWords(text).filter(word => !languages.has(word) && !intro.has(word)).join(' ')
    .replace(/^how (?:do i|i|do we|to) /, '')
    .replace(/^(?:declare|create|define|write|read|take|use|show) /, '')
    .replace(/ (?:declare |create |print |write )?(?:cheyali|cheyyali|rayali|rayaali|ivvali|రాయాలి|చేయాలి|कैसे करें|कैसे लिखें)$/u, '');
}

const intro = new Set(normalized(
  'what s is are a an in does mean the explain tell me about define meaning of with example please simple words can you ' +
  'lo enti ante emiti yenti enthi gurinchi cheppu cheppandi ela vadali vaadali matlab kya hai mein ' +
  'లో అంటే ఏంటి ఏమిటి గురించి చెప్పండి చెప్పు ఎలా వాడాలి क्या है हैं होता होती में मतलब समझाओ बताइए का की',
).split(' '));
