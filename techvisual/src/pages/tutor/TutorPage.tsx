import './tutor.css';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/ui';
import { loadContent } from '../../content/loader';
import type { LessonContent } from '../../content/schema';
import { CATALOG, findDoc } from '../../data/catalog';
import { findLesson, LESSONS } from '../../lessons/registry';
import { useI18n } from '../../i18n/useI18n';
import { expandWhats, namedLanguage } from '../../platform/tutor/codingQuestions';
import { closestMaterials } from '../../platform/tutor/closest';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { search } from '../../platform/search/search';
import { LANGUAGE_COURSES } from '../../programming/catalogue';
import { unitLink } from '../../programming/progression';
import { definitionSource } from '../../platform/tutor/definitions';
import { CAREER_QUESTIONS, LANGUAGES, MAX_QUESTION, STUDY_NOTES, asksForRecap, echoesQuestion, findStudyNote, studyExercise, usesAnswerScript, type TutorLanguage } from '../../platform/tutor/studyNotes';
import { MODEL_NAME, MAX_CONTEXT, type TutorRequest, type TutorResponse } from '../../platform/tutor/protocol';
import type { ItemKey } from '../../data/types';

const NO_ANSWER: Record<TutorLanguage, string> = {
  en: 'I couldn’t find an exact answer. This topic may help.',
  te: 'మీ ప్రశ్నకి సరైన జవాబు దొరకలేదు. ఈ పాఠం చూడండి.',
  hi: 'इस सवाल का सटीक जवाब नहीं मिला। यह पाठ काम आ सकता है।',
  'te-Latn': 'Mee question ki exact answer dorakaledu. Ee topic okasari chudandi.',
};

const RELATED: Record<TutorLanguage, string> = {
  en: 'I couldn’t match your question. Return to your lesson or ask about a specific term.',
  te: 'మీ ప్రశ్నకి సరైన జవాబు దొరకలేదు. పాఠానికి తిరిగి వెళ్లండి లేదా అందులోని పదం గురించి అడగండి.',
  hi: 'सटीक जवाब नहीं मिला। पाठ पर लौटें या किसी खास शब्द के बारे में पूछें।',
  'te-Latn': 'Mee question ki exact answer dorakaledu. Lesson ki tirigi vellandi leda andulo oka word gurinchi adagandi.',
};

const STARTERS: Record<TutorLanguage, string> = {
  en: 'I couldn’t find an exact answer. Try naming the topic and the language, or start here.',
  te: 'సరైన జవాబు దొరకలేదు. టాపిక్, ప్రోగ్రామింగ్ భాష పేరు చెప్పి అడగండి. లేదా ఇక్కడ మొదలుపెట్టండి.',
  hi: 'सटीक जवाब नहीं मिला। विषय और प्रोग्रामिंग भाषा का नाम बताकर पूछें या यहाँ से शुरू करें।',
  'te-Latn': 'Exact answer dorakaledu. Topic, programming language peru cheppi adagandi. Leda ikkada start cheyandi.',
};

const practiceLabels: Record<TutorLanguage, (course: string) => string> = {
  en: name => 'Try the ' + name + ' exercise',
  te: name => name + 'లో సాధన చేయండి',
  hi: name => name + ' में अभ्यास करें',
  'te-Latn': name => name + ' lo practice cheyandi',
};

interface Entry {
  id: number;
  question: string;
  answer: string;
  language: TutorLanguage;
  source?: ItemKey;
  related?: readonly ItemKey[];
  exercise?: ReturnType<typeof studyExercise>;
  kind: 'note' | 'no-match' | 'generated';
  studyNote?: string;
  matches?: ReturnType<typeof closestMaterials>;
}

const SUGGESTIONS: Record<TutorLanguage, readonly string[]> = {
  en: ['How do I start with Python?', 'What is RAG?', 'What does DNS do?', 'What is a cloud region?'],
  te: ['పైథాన్ ఎలా ప్రారంభించాలి?', 'RAG అంటే ఏమిటి?', 'DNS ఏం చేస్తుంది?', 'క్లౌడ్ రీజియన్ అంటే ఏమిటి?'],
  hi: ['पायथन कैसे शुरू करूँ?', 'RAG क्या है?', 'DNS क्या करता है?', 'क्लाउड रीजन क्या है?'],
  'te-Latn': ['Python ela start cheyali?', 'RAG ante enti?', 'DNS em chestundi?', 'Cloud region ante enti?'],
};

const COURSE_QUESTIONS: Record<TutorLanguage, string[]> = {
  en: ['What is a variable?', 'How do I add an item to a list?', 'My code is not working'],
  te: ['వేరియబుల్ అంటే ఏంటి?', 'లిస్ట్‌లో ఐటమ్ ఎలా చేర్చాలి?', 'నా కోడ్ పని చేయట్లేదు'],
  hi: ['वेरिएबल क्या है?', 'लिस्ट में एक चीज़ कैसे जोड़ें?', 'मेरा कोड काम नहीं कर रहा'],
  'te-Latn': ['Variable ante enti?', 'List lo item ela add cheyali?', 'Naa code pani cheyatledu'],
};

const questionWords = new Set(
  'the this that what when which have should would could does about please help with from explain lesson understand works work and for meaning mean know you how why your ante enti tell example simple words give'.split(' '),
);
function subjectWords(question: string) {
  const tokens = expandWhats(question).toLowerCase().match(/[a-z]{3,}/g) ?? [];
  return [...new Set(tokens.filter(word => !questionWords.has(word)))];
}

// A search hit is a suggestion. Require the complete subject in a lesson
// title and in its excerpt before showing a passage as an answer.
function getLessonForQuestion(question: string) {
  const terms = subjectWords(question);
  if (!terms.length) return;
  return search(CATALOG, terms.join(' '), { kinds: ['lesson'] }, 5)
    .find(({ doc }) => {
      const title = subjectWords(doc.title);
      return terms.every(term => title.includes(term));
    })?.doc.key;
}

const tutorIntroPrompt = 'Can you explain this lesson in simple words?';
const simpleLesson = /\b(explain this lesson|this lesson in (simple (words|terms)|plain english))\b/i;

// Search only published lesson prose. A matching excerpt is not generated advice.
function lessonExcerpt(content: LessonContent, text: string, inLesson: boolean, useIntro: boolean) {
  const { meaning, purpose, example } = content.introduction;
  if (useIntro) {
    return [meaning, purpose, example].join(' ');
  }
  const parts = [
    meaning + ' ' + purpose,
    ...content.explanation.paragraphs, ...content.summary, ...content.analogy.paragraphs,
    ...content.troubleshooting.map(t => [t.symptom, t.cause, t.check, t.fix].join(' ')),
    ...content.mistakes.map(t => t.mistake + ' ' + t.fix),
    ...content.interview.map(t => t.question + ' ' + t.answer),
  ];
  if (inLesson && asksForRecap(text)) return content.summary.join(' ');
  const words = subjectWords(text);
  if (!words.length) return inLesson && /\b(example|analogy)\b/i.test(text) ? example : undefined;
  if (inLesson && words.length === 1 && words[0] === 'analogy') return content.analogy.paragraphs[0];
  return parts.find(part => {
    const tokens = new Set(part.toLowerCase().match(/[a-z]{3,}/g));
    return words.every(word => tokens.has(word));
  });
}

type ModelState = 'disabled' | 'loading' | 'cancelling' | 'ready' | 'removing';
const CANCELLED = 'Model loading was cancelled.';

export default function TutorPage() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const lesson = findLesson(params.get('lesson') ?? undefined);
  const location = useLocation();
  const [language, setLanguage] = useState<TutorLanguage>(location.state?.answerLanguage === 'te' ? 'te' : 'en');
  const [course, setCourse] = useState(() => LANGUAGE_COURSES.find(c => c.id === location.state?.programmingCourse));
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Entry[]>([]);
  const [status, setStatus] = useState('');
  const [model, setModel] = useState<ModelState>('disabled');
  const [confirm, setConfirm] = useState(false);
  const [useModel, setUseModel] = useState(true);
  const [asking, setAsking] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const cancelling = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef<Entry | undefined>(undefined);
  const entryCount = useRef(0);
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const supported = window.isSecureContext && typeof Worker === 'function' && typeof WebAssembly === 'object'
    && typeof navigator.storage?.getDirectory === 'function' && (memory === undefined || memory >= 4);

  useDocumentHead({
    title: 'Learning Help – TechVisual',
    description: 'Ask questions about TechVisual lessons with study notes or optional on-device AI.',
    path: '/help',
    noindex: true,
  });

  useEffect(() => () => {
    clearTimeout(timer.current);
    workerRef.current?.terminate();
    workerRef.current = null;
    pending.current = undefined;
  }, []);

  function add(entry: Entry) {
    let message = entry;
    if (entry.kind === 'no-match') {
      const matches = closestMaterials(CATALOG, entry.question, lesson?.id, course?.id);
      const guidance = { starter: STARTERS, lesson: RELATED, question: NO_ANSWER }[matches.reason];
      message = { ...entry, source: undefined, matches, answer: guidance[entry.language] };
    }
    setMessages((history) => [...history, message].slice(-8));
  }

  function fail(message: string, useNote = false) {
    const entry = pending.current;
    if (useNote && entry?.studyNote) add({ ...entry, answer: entry.studyNote, kind: 'note' });
    setStatus(message);
    setModel('disabled');
    setAsking(false);
    pending.current = undefined;
    cancelling.current = false;
    clearTimeout(timer.current);
    workerRef.current?.terminate();
    workerRef.current = null;
  }

  function receive({ data }: MessageEvent<TutorResponse>) {
    // A ready message can already be in transit when the learner cancels.
    if (cancelling.current) {
      if (data.type !== 'progress') fail(CANCELLED);
      return;
    }
    if (data.type === 'progress') {
      setStatus(data.percent < 100 ? `Downloading model… ${data.percent}%` : 'Preparing the model…');
      return;
    }
    clearTimeout(timer.current);
    if (data.type === 'result' && pending.current) {
      const entry = pending.current;
      const languageMatches = usesAnswerScript(data.text, entry.language);
      const incomplete = data.truncated || echoesQuestion(data.text, entry.question);
      add(languageMatches && !incomplete
        ? { ...entry, answer: data.text, kind: 'generated' }
        : { ...entry, answer: entry.studyNote ?? '', kind: entry.studyNote ? 'note' : 'no-match' });
      pending.current = undefined;
      setAsking(false);
      setStatus(incomplete ? 'The model response was incomplete. Showing learning help instead.'
        : languageMatches ? '' : 'The model did not answer in the selected writing system. Showing learning help instead.');
    } else if (data.type === 'ready') {
      setModel('ready');
      setStatus('On-device AI is ready.');
    } else if (data.type === 'removed') {
      fail('The saved model files were removed.');
    } else if (data.type === 'absent') {
      fail('No saved model files were found in this browser.');
    } else if (data.type === 'cancelled') {
      fail(CANCELLED);
    } else if (data.type === 'error') {
      fail(data.operation === 'load'
        ? 'This device could not load the model. You can still use the study notes.'
        : data.operation === 'remove' ? 'Could not confirm model removal. Close other TechVisual tabs and try again.'
          : 'The model could not answer. Try again or use the study notes.', data.operation === 'ask');
    }
  }

  function getWorker(): Worker {
    if (!workerRef.current) {
      const worker = new Worker(new URL('../../platform/tutor/tutor.worker.ts', import.meta.url), { type: 'module' });
      worker.addEventListener('message', event => {
        if (workerRef.current === worker) receive(event);
      });
      worker.addEventListener('error', () => {
        if (workerRef.current === worker) fail(cancelling.current ? CANCELLED : 'This browser could not start on-device AI. Study notes are still available.');
      });
      workerRef.current = worker;
    }
    return workerRef.current;
  }

  function cancelLoading() {
    cancelling.current = true;
    setModel('cancelling');
    setStatus('Cancelling model loading…');
    clearTimeout(timer.current);
    // Let the worker abort its download and release storage first. A busy
    // runtime may be unable to process messages during model preparation.
    timer.current = setTimeout(() => fail(CANCELLED), 1500);
    try {
      workerRef.current?.postMessage({ type: 'cancel' } satisfies TutorRequest);
    } catch {
      fail(CANCELLED);
    }
  }

  function modelAction(type: 'load' | 'remove') {
    setConfirm(false);
    try {
      getWorker().postMessage({ type } satisfies TutorRequest);
      setModel(type === 'load' ? 'loading' : 'removing');
      setStatus(type === 'load' ? 'Checking for a saved model…' : 'Removing the model…');
      timer.current = setTimeout(() => fail('The model took too long. Check your connection and device storage, or use the study notes.'), 300_000);
    } catch {
      fail('This browser could not start on-device AI. Study notes are still available.');
    }
  }

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim().slice(0, MAX_QUESTION);
    if (!text || asking) return;
    setQuestion('');
    setStatus('');
    const programming = namedLanguage(text) ?? course?.id;
    // A lesson recap belongs to its source lesson. Do not turn a contextual
    // match on “this lesson” into an inferred Python exercise.
    const recap = language === 'en' && !!lesson && simpleLesson.test(text);
    const practice = recap ? undefined : findStudyNote(text, lesson?.id, course?.id);
    const definition = language === 'en' && !(programming && practice?.exercise) ? definitionSource(text) : undefined;
    const useIntro = !!definition || recap;
    const note = useIntro ? undefined : practice;
    const matched = definition ?? note?.source ?? (programming && !recap ? undefined : lesson ? `lesson:${lesson.id}` as const : getLessonForQuestion(text));
    const source = matched ?? (asksForRecap(text) ? messages.at(-1)?.source : undefined);
    const exercise = practice?.source === source ? studyExercise(practice, text, course?.id) : undefined;
    const start = { id: ++entryCount.current, question: text, language, source, related: note?.related, exercise };
    const topicDefinition = definition?.startsWith('topic:') ? findDoc(definition)?.summary : undefined;
    if (model !== 'ready' || !useModel || !source || !workerRef.current || topicDefinition || note?.source === 'topic:programming') {
      let answer = topicDefinition ?? note?.answers[language];
      if (!answer && language === 'en' && source?.startsWith('lesson:') && matched) {
        setAsking(true);
        const content = await loadContent<LessonContent>(source.slice(7), 'en').catch(() => null);
        setAsking(false);
        if (content) {
          const detail = lessonExcerpt(content, text, !!lesson, useIntro);
          if (detail) answer = 'From “' + content.title + '” — ' + detail;
        }
      }
      add({ ...start, answer: answer ?? '', kind: answer ? 'note' : 'no-match' });
      return;
    }
    const worker = workerRef.current;
    setAsking(true);
    setStatus('Generating an answer on this device…');
    pending.current = { ...start, answer: '', kind: 'generated', studyNote: note?.answers[language] };
    let context = note?.answers[language] ?? '';
    if (!context && source.startsWith('lesson:')) {
      const content = await loadContent<LessonContent>(source.slice(7), 'en').catch(() => null);
      if (content) context = [content.title, content.introduction.meaning, content.introduction.purpose,
        content.introduction.example, ...content.summary, content.explanation.paragraphs[0]].join(' ');
    }
    if (workerRef.current !== worker) return;
    worker.postMessage({ type: 'ask', language, context: context.slice(0, MAX_CONTEXT), question: text } satisfies TutorRequest);
    timer.current = setTimeout(() => fail('The answer took too long. Try the study notes or use a shorter question.', true), 90_000);
  }

  return (
    <article className="tutor" data-testid="learning-help">
      <PageHeader title="Learning Help" intro={<p>Ask about a technology or get help choosing your next step.</p>} />
      {lesson && <p className="meta-chip">Lesson context: {lesson.title}</p>}
      <section aria-labelledby="tutor-question-heading">
        <h2 id="tutor-question-heading">Ask a question</h2>
        <form onSubmit={(event) => { void ask(event); }}>
          <div className="field">
            <label htmlFor="tutor-language">Answer language</label>
            <select id="tutor-language" value={language} onChange={(event) => setLanguage(event.target.value as TutorLanguage)}>
              {Object.entries(LANGUAGES).map(([id, { name, tag }]) => <option key={id} value={id} lang={tag}>{name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="tutor-course">Programming course (optional)</label>
            <select id="tutor-course" value={course?.id ?? ''} aria-describedby="tutor-course-hint"
              onChange={event => setCourse(LANGUAGE_COURSES.find(c => c.id === event.target.value))}>
              <option value="">Auto</option>
              {LANGUAGE_COURSES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <span id="tutor-course-hint" className="small muted">Choose a course for short questions like “What is a list?” Naming a language in your question overrides this choice.</span>
          </div>
          <div className="field">
            <label htmlFor="tutor-question">Your question</label>
            <textarea id="tutor-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={MAX_QUESTION} rows={3} required />
          </div>
          {model === 'ready' && (
            <label className="quiz__opt">
              <input type="checkbox" checked={useModel} disabled={asking} onChange={(event) => setUseModel(event.target.checked)} />
              <span>Generate an on-device AI explanation</span>
            </label>
          )}
          <div className="quiz__actions">
            <button type="submit" className="btn btn--primary" disabled={asking || !question.trim()}>Ask</button>
            {asking && <button type="button" className="btn" onClick={() => fail('Answer cancelled.')}>Stop answer</button>}
            {messages.length > 0 && <button type="button" className="btn" onClick={() => setMessages([])} disabled={asking}>Clear conversation</button>}
          </div>
        </form>
        <ul className="chip-list" aria-label="Example questions">
          {lesson && language === 'en' && <li><button className="btn" type="button"
            onClick={() => setQuestion(tutorIntroPrompt)}>{tutorIntroPrompt}</button></li>}
          {(course ? COURSE_QUESTIONS[language] : [CAREER_QUESTIONS[language], ...SUGGESTIONS[language]]).map((suggestion) => (
            <li key={suggestion}><button type="button" className="btn" lang={LANGUAGES[language].tag} onClick={() => setQuestion(suggestion)}>{suggestion}</button></li>
          ))}
        </ul>
        <div role="log" aria-label="Answers" className="tutor__answers">
          {messages.map((entry) => {
            const source = entry.source ? findDoc(entry.source) : undefined;
            return (
              <section key={entry.id} className="skill">
                <h3>{entry.question}</h3>
                {entry.kind !== 'no-match' && <p className="small muted">{entry.kind === 'generated' ? 'On-device AI answer · Check against the linked material' : 'From TechVisual study notes'}{entry.exercise && ' · ' + entry.exercise.course.name}</p>}
                {entry.kind === 'generated' && entry.studyNote && (
                  <div className="tutor__note">
                    <strong>TechVisual study note</strong>
                    <p lang={LANGUAGES[entry.language].tag}>{entry.studyNote}</p>
                  </div>
                )}
                <p className="tutor__answer" lang={LANGUAGES[entry.language].tag}>
                  {entry.answer}
                </p>
                {entry.matches && <>
                  <h4>{t(entry.matches.reason === 'question' ? 'help.closest' : entry.matches.reason === 'lesson' ? 'help.related' : 'help.starters')}</h4>
                  <ul className="link-list" data-testid="closest-matches">
                    {entry.matches.links.map(doc => (
                      <li key={doc.key}><Link className="btn" to={doc.url}>{doc.title}</Link></li>
                    ))}
                  </ul>
                </>}
                {entry.exercise && <p>
                  <Link className="btn" lang={LANGUAGES[entry.language].tag} to={unitLink(entry.exercise.course.id, entry.exercise.unit)}>
                    {practiceLabels[entry.language](entry.exercise.course.name)}
                  </Link>
                </p>}
                {source && !(entry.exercise && entry.source === 'topic:programming') && (entry.related ? (
                  <ul className="link-list">
                    <li><Link className="btn" to={source.url}>{source.title}</Link></li>
                    {entry.related.map(key => {
                      const doc = findDoc(key);
                      return doc && <li key={key}><Link className="btn" to={doc.url}>{doc.title}</Link></li>;
                    })}
                  </ul>
                ) : <Link to={source.url}>{source.title}</Link>)}
              </section>
            );
          })}
        </div>
        {messages.length === 0 && <p className="muted">Ask in English about any of the <Link to="/learn">{LESSONS.length} lessons</Link>. {STUDY_NOTES.length} study notes are available in English, Telugu, Hindi and Tenglish.</p>}
      </section>
      <section aria-labelledby="local-model-heading">
        <h2 id="local-model-heading">Optional on-device AI</h2>
        <p>{MODEL_NAME} generates answers on this device. Replies can take a minute and may contain errors, especially in Telugu and Tenglish. Questions and replies stay in this tab.</p>
        <p className="small muted">About 650 MB on the first download, including the model and runtime. Use Wi-Fi and allow space in browser storage. Study notes work without a model.</p>
        {supported ? (
          <div className="quiz__actions">
            {model === 'disabled' && !confirm && <button type="button" className="btn" onClick={() => setConfirm(true)}>Set up on-device AI</button>}
            {confirm && <>
              <button type="button" className="btn btn--primary" onClick={() => modelAction('load')}>Confirm model download</button>
              <button type="button" className="btn" onClick={() => setConfirm(false)}>Cancel</button>
            </>}
            {model === 'loading' && <button type="button" className="btn" onClick={cancelLoading}>Cancel loading</button>}
            {(model === 'ready' || (model === 'disabled' && !confirm)) && <button type="button" className="btn" onClick={() => modelAction('remove')} disabled={asking}>Remove downloaded model</button>}
          </div>
        ) : <p className="notice">On-device AI needs a secure, compatible browser with enough memory and local storage.</p>}
        <p role="status" data-testid="tutor-status">{status}</p>
      </section>
    </article>
  );
}
