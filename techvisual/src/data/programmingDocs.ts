import type { SearchDoc } from '../platform/search/search';
import { LANGUAGE_COURSES, PROGRAMMING } from '../programming/catalogue';

// These courses have their own checkpoints and do not change the lesson, topic or path totals.
const common = { kind: 'programming', topic: 'programming', level: 'beginner' } as const;
const aliases = { python: 'py', javascript: 'js', typescript: 'ts', java: 'java', rust: 'rust' };

// Discover common subtopics without loading executable workshop content in search.
const languageTerms = {
  java: ['Hello World', 'get started', 'syntax', 'comments', 'JDK', 'JRE', 'JVM', 'javac', 'main method', 'Scanner', 'keyboard input',
    'constants', 'precedence', 'primitive types', 'reference types', 'casting', 'wrapper classes', 'recursion', 'access modifiers', 'stack', 'heap',
    'garbage collection', 'class loaders', 'reflection', 'annotations', 'synchronized', 'deadlocks', 'executor framework', 'virtual threads', 'sealed classes',
    'performance', 'design patterns', 'memory leaks', 'student management', 'ATM simulator', 'banking', 'library management', 'strings', 'StringBuilder', 'arrays', 'constructors', 'interfaces', 'generics', 'OOP', 'method overloading', 'method overriding', 'streams', 'JDBC'],
  python: ['elif', 'if elif else', 'debugging', 'error messages', 'traceback', 'NameError', 'append', 'sets', 'slicing', 'string formatting', 'dictionaries', 'tuples', 'lists', 'decorators', 'generators', 'asyncio', 'classes', 'inheritance', 'Hello World', 'install Python', 'interpreter', 'syntax', 'comments', 'keyboard input',
    'constants', 'enumerate', 'recursion', 'lambda', 'map', 'filter', 'reduce', 'CSV', 'pip', 'venv', 'API requests', 'regular expressions', 'regex',
    'multiprocessing', 'garbage collection', 'GIL', 'bytecode', 'performance', 'packaging', 'calculator', 'guessing game', 'expense tracker', 'file organiser', 'weather API'],
  javascript: ['get started', 'Hello World', 'Node.js', 'browser', 'execution', 'syntax', 'comments', 'input', 'output', 'constants', 'let', 'var',
    'truthy', 'falsy', 'recursion', 'debugging', 'event bubbling', 'event capturing', 'localStorage', 'sessionStorage', 'execution context', 'call stack',
    'heap', 'garbage collection', 'lexical environment', 'hoisting', 'TDZ', 'currying', 'debounce', 'throttle', 'iterators', 'generators', 'Web Workers',
    'calculator', 'to-do list', 'quiz app', 'weather dashboard', 'shopping cart', 'string methods', 'arrays', 'prototypes', 'closures', 'DOM events', 'promises', 'fetch', 'maps', 'forms'],
  typescript: ['get started', 'Hello World', 'tsc', 'compiler', 'comments', 'input', 'output', 'constants', 'precedence', 'enums',
    'any', 'unknown', 'void', 'optional parameters', 'null', 'undefined', 'recursion', 'debugging', 'intersection types', 'type assertions',
    'abstract classes', 'tsconfig', 'structural typing', 'declaration files', 'module augmentation', 'decorators', 'type erasure',
    'calculator', 'student records', 'shopping cart', 'API client', 'strings', 'typed arrays', 'interfaces', 'type narrowing', 'generics', 'tuples', 'overloads', 'overriding', 'utility types'],
  rust: ['get started', 'Hello World', 'rustc', 'rustup', 'comments', 'input', 'output', 'constants', 'precedence', 'scalar', 'compound',
    'expressions', 'statements', 'stack', 'heap', 'recursion', 'debugging', 'move', 'Copy', 'Clone', 'Box', 'Rc', 'Arc', 'RefCell',
    'interior mutability', 'Mutex', 'Send', 'Sync', 'dyn Trait', 'dynamic dispatch', 'macros', 'async', 'await', 'futures', 'unsafe',
    'zero cost abstractions', 'FFI', 'WebAssembly', 'memory layout', 'calculator', 'guessing game', 'file reader', 'contact manager', 'task processor', 'strings', 'arrays', 'slices', 'borrowing', 'ownership', 'lifetimes', 'vectors', 'traits', 'channels', 'Cargo'],
};

export const PROGRAMMING_DOCS: readonly SearchDoc<'programming'>[] = [
  {
    ...common, key: 'programming:index', url: '/programming',
    title: PROGRAMMING.title, summary: PROGRAMMING.description,
    tags: ['coding', 'languages', 'courses', 'beginner'],
  },
  ...LANGUAGE_COURSES.map(({ id, name, summary }): SearchDoc<'programming'> => ({
    ...common, key: `programming:${id}`, url: '/programming/' + id,
    title: name + ' programming', summary,
    tags: [aliases[id], ...languageTerms[id], 'coding', 'language', 'course', 'foundations', 'beginner'],
  })),
];
