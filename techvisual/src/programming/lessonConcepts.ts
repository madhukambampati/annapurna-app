import type { Topic } from './courses/model';
import type { LanguageId } from './types';

// Keep the stable workshop and foundation ids for saved work. These names
// explain the skill before the learner reads the business task.
const foundations: Record<LanguageId, string[]> = {
  python: ['Variables', 'Conditions with if and else', 'Loops with for and range()', 'Functions and return values', 'Lists and dictionaries'],
  javascript: ['Variables and types', 'Conditions', 'Loops', 'Functions', 'Arrays and objects'],
  typescript: ['Type inference', 'Function types', 'Object types', 'Array types', 'Union types and narrowing'],
  java: ['Variables', 'Conditions with if and else', 'While loops', 'Methods and return values', 'Classes and objects'],
  rust: ['Variables and mutability', 'Conditions with if and else', 'Loops and ranges', 'Functions and return values', 'Ownership and borrowing'],
};

export function foundationConcept(language: LanguageId, index: number) {
  return foundations[language][index]!;
}

// Many workshops already have a descriptive first tag. Give abbreviations,
// isolated keywords and punctuation a more recognisable name in the outline.
const shared: Record<string, string> = {
  'first-greeting': 'What is programming?',
  'first-instructions': 'What is programming?',
  'first-hello': 'Setup and Hello World',
  'first-execution': 'How code runs',
  'first-comments': 'Comments and syntax',
  'first-input': 'Input and output',
  'string-methods': 'String methods',
  'loop-control': 'Loop control with break and continue',
  'operator-precedence': 'Operator precedence',
  'boundary-tests': 'Automated boundary tests',
  constants: 'Constants',
  inheritance: 'Inheritance',
  exceptions: 'Exception handling',
  recursion: 'Recursion',
  'step-debugging': 'Step-by-step debugging',
  'garbage-collection': 'Garbage collection',
};

const specific: Record<LanguageId, Record<string, string>> = {
  python: {
    'type-conversion': 'Converting text to numbers', division: 'Division and remainders',
    truth: 'Booleans and logical operators', elif: 'More choices with elif',
    'error-messages': 'Reading error messages', 'string-slices': 'Strings, indexing and slicing',
    'split-join': 'Splitting and joining strings', 'string-formatting': 'Formatting with f-strings',
    enumerate: 'Numbering items with enumerate()', 'list-copy': 'Lists, append and copying',
    'tuple-unpacking': 'Tuples and unpacking', sets: 'Sets and membership',
    'dictionary-counts': 'Counting with dictionaries', matrices: 'Nested lists',
    sorting: 'List comprehensions and sorting', 'function-scope': 'Parameters and scope',
    'file-reading': 'Reading files and closing them safely', modules: 'Modules and imports',
    lambda: 'Lambda functions', map: 'Transforming with map()', filter: 'Selecting with filter()',
    reduce: 'Combining with reduce()', 'virtual-environments': 'Virtual environments',
    pip: 'Installing packages with pip', 'regular-expressions': 'Regular expressions',
    'class-state': 'Class instances and state', polymorphism: 'Polymorphism and duck typing',
    annotations: 'Type hints and data classes', generators: 'Generators and yield',
    decorators: 'Function decorators', multiprocessing: 'Multiprocessing', timestamps: 'Dates and times',
    'async-await': 'Async functions and await', workers: 'Threads and worker pools',
    gil: 'Global interpreter lock', bytecode: 'How CPython runs bytecode',
    'cache-misses': 'Caching and performance', 'package-version': 'Packaging and distribution',
  },
  javascript: {
    'string-positions': 'Strings and indexing', 'format-labels': 'Template literals',
    'numeric-input': 'Converting text to numbers', 'switch-routing': 'Choosing with switch',
    'loop-controls': 'Loop control with for…of', declarations: 'Declaring variables with var, let and const',
    'array-copies': 'Changing and copying arrays', 'transform-lists': 'Array transformations',
    'numeric-sort': 'Sorting numbers', 'sets-and-maps': 'Sets and maps',
    closures: 'Closures and lexical scope', 'method-receiver': 'Methods and this',
    'private-fields': 'Classes and private fields', 'method-overriding': 'Method overriding',
    'json-errors': 'Handling JSON errors', 'promise-chains': 'Promise chains',
    'hoisting-tdz': 'Hoisting and the temporal dead zone', 'fetch-response': 'Fetch and async responses',
    'dom-events': 'DOM events', 'heap-gc': 'Heap memory and garbage collection',
  },
  java: {
    'first-tools': 'JDK, JRE and JVM', 'first-input': 'Input and output with Scanner',
    division: 'Integer and decimal division', 'boolean-logic': 'Boolean logic',
    switch: 'Choosing with switch', 'for-loop': 'For loops', 'string-equality': 'Comparing strings',
    substring: 'Finding and extracting text', arrays: 'Arrays and indexing',
    matrices: 'Two-dimensional arrays', 'primitive-reference': 'Primitive and reference types',
    'type-casting': 'Type casting', 'wrapper-classes': 'Wrapper classes', constructors: 'Constructors',
    'static-fields': 'Static and instance fields', encapsulation: 'Encapsulation',
    'method-overloading': 'Method overloading', 'method-overriding': 'Method overriding',
    abstraction: 'Abstraction', interfaces: 'Interfaces', generics: 'Generics',
    'array-list': 'Lists and ArrayList', sets: 'Sets and HashSet', maps: 'Maps and HashMap',
    'access-modifiers': 'Access modifiers', 'record-enum': 'Records and enums',
    lambdas: 'Lambda expressions', streams: 'Streams', files: 'File paths and reading files',
    'atomic-counter': 'Threads and atomic counters', 'stack-heap': 'Stack and heap memory',
    'class-loaders': 'Class loaders', reflection: 'Reflection', annotations: 'Annotations',
    synchronized: 'Thread synchronization', deadlocks: 'Deadlocks', 'virtual-threads': 'Virtual threads',
    'sealed-classes': 'Sealed classes', 'dependency-injection': 'Dependency injection',
    'design-patterns': 'Design patterns', 'memory-leaks': 'Memory leaks',
  },
  typescript: {
    strings: 'Strings', slicing: 'String indexing and slicing', 'array-transform': 'Array transformations',
    'any-vs-unknown': 'Comparing any and unknown', void: 'Functions returning void',
    'null-undefined': 'Missing values with null and undefined', interfaces: 'Interfaces',
    unknown: 'Narrowing unknown values', classes: 'Classes and constructors', overriding: 'Method overriding',
    overloads: 'Function overloads', generics: 'Generic functions', tsconfig: 'Compiler settings in tsconfig.json',
    exhaustive: 'Exhaustive checks', keyof: 'Key constraints with keyof',
    'utility-types': 'Utility types', 'strict-null': 'Strict null checks',
    promises: 'Typed promises', errors: 'Handling rejected promises', 'runtime-validation': 'Runtime validation',
  },
  rust: {
    'numeric-types': 'Numeric types', 'boolean-operators': 'Boolean operators',
    'string-append': 'Appending to a String', 'utf8-length': 'UTF-8 bytes and characters',
    'expressions-statements': 'Expressions and statements', vectors: 'Vectors',
    'mutable-borrows': 'Mutable borrowing', 'hash-maps': 'Hash maps', 'struct-methods': 'Structs and methods',
    'enum-match': 'Enums and pattern matching', option: 'Optional values with Option',
    result: 'Error handling with Result', traits: 'Traits', iterators: 'Iterators',
    modules: 'Modules and visibility', box: 'Heap allocation with Box', refcell: 'Interior mutability with RefCell',
    mutex: 'Shared access with Mutex', 'send-sync': 'Send and Sync', 'trait-objects': 'Dynamic dispatch with dyn Trait',
    'buffered-logs': 'Buffered file reading', 'thread-join': 'Starting and joining threads',
    channels: 'Message channels', 'cargo-tests': 'Testing with Cargo', ffi: 'Foreign function interfaces',
  },
};

export function workshopConcept(language: LanguageId, topic: Topic) {
  return specific[language][topic.id] ?? shared[topic.id] ?? topic.concepts[0]!;
}
