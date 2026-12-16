/** Copy for section index pages (titles, descriptions, intros). */

export interface PageCopy {
  title: string;
  description: string;
  intro: string;
}

export const LEARN_PAGE: PageCopy = {
  title: 'Explore technologies',
  description: 'Browse TechVisual lessons by technology: programming, networking, Docker, Kubernetes, cloud, testing, databases, Kafka, AI and security.',
  intro:
    'Pick a question that interests you. Each topic shows where to begin and gives you a working simulation to try. If you’re unsure, start with programming foundations.',
};

export const VISUAL_PAGE: PageCopy = {
  title: 'Visual learning',
  description: 'Animated, step-by-step diagrams of how technology really works: DNS, load balancing, Docker, Kubernetes self-healing, LLM token generation, RAG and AI agents.',
  intro:
    'Every diagram here animates real behaviour, one step at a time, with a written caption for each step. Switch between a simple view for beginners and the technical view, then play, pause, step backwards, change the speed or zoom. Every step is explained in writing, nothing needs sound, and reduced-motion settings are respected.',
};

export const SEARCH_PAGE: PageCopy = {
  title: 'Search',
  description: 'Search TechVisual lessons, labs, troubleshooting scenarios, projects, comparisons and career paths.',
  intro: 'Search the English catalogue. Your search words stay in this tab. You can share the filters using the page address.',
};

export const CAREER_PAGE: PageCopy = {
  title: 'Career paths',
  description: 'Free career roadmaps for QA automation, DevOps, cloud, AI engineering and more. Find guided practice, projects, interviews and assessments.',
  intro:
    'Choose the job you are aiming for and follow its roadmap from foundations to advanced skills. Each skill links to lessons, labs, troubleshooting scenarios and projects. Nothing assumes you already know Linux, networking or programming: foundations come first.',
};

export const HOME = {
  title: 'Understand technology visually, practise real-world scenarios, and prepare for your next career — completely free.',
  intro:
    'TechVisual turns complex technology into animated diagrams you can step through, simulations you can break, production incidents you can investigate and career roadmaps you can follow. It runs entirely in your browser.',
  promises: ['No sign-up', 'No paywalls or credits', 'Progress stays in your browser', 'Works on low-cost phones'],
  pillars: [
    { to: '/visual-learning', title: 'See it', text: 'Animated diagrams show what really happens, one captioned step at a time: DNS, Kubernetes, RAG and more.' },
    { to: '/labs', title: 'Try it', text: 'Browser labs with a simulated terminal: scale a deployment, kill a pod, fail a node and watch the system respond.' },
    { to: '/troubleshooting', title: 'Fix it', text: 'Investigate realistic production incidents with logs, metrics and commands. Find the root cause, not just the symptom.' },
    { to: '/interviews', title: 'Grow Your Career', text: 'Career roadmaps, projects for your portfolio, interview questions with model answers, and assessments.' },
  ],
  freeTitle: 'Free, private and honest',
  free: [
    'Every lesson, lab and scenario is free. There are no accounts and no adverts. Your progress, quiz answers and notes are stored only in this browser; you can export, import or delete them at any time from My Learning.',
    'Simulations are labelled as simulations: they are simplified, deterministic models built to teach, not live systems or live AI.',
  ],
};

export const LABS_PAGE: PageCopy = {
  title: 'Interactive labs',
  description: 'Free hands-on labs and guided simulations. Try SQL, build a form or run kubectl against a simulated Kubernetes cluster, break things safely and fix them. No sign-up, nothing to install.',
  intro:
    'Explore a guided simulation or practise in a virtual terminal. You complete realistic tasks, see the system react, and can break things without consequences. Everything runs in your browser; no real servers or accounts are involved.',
};

export const TROUBLESHOOTING_PAGE: PageCopy = {
  title: 'Production troubleshooting',
  description: 'Free, realistic incident scenarios: read the alert, investigate in a simulated terminal, find the root cause and choose the fix. Kubernetes, Linux, networking, databases, Kafka, CI/CD, APIs and AI.',
  intro:
    'Each scenario is a realistic incident. You get the alert, run commands in a simulated terminal to gather evidence, then decide on the root cause and the fix. Hints are there when you are stuck, and the debrief explains what happened and how to prevent it.',
};

export const COMPARE_PAGE: PageCopy = {
  title: 'Technology comparisons',
  description: 'Neutral side-by-side comparisons for engineers: containers vs VMs, TCP vs UDP, SQL vs NoSQL, Kafka vs RabbitMQ, RAG vs fine-tuning and more, with when to choose each.',
  intro: 'Side-by-side comparisons of technologies that are often confused or debated. Each one explains the difference, when to choose which, and the myths to avoid in interviews. Comparisons are neutral: nobody pays to be listed or recommended.',
};

export const INTERVIEWS_PAGE: PageCopy = {
  title: 'Interview preparation',
  description: 'Free interview practice for QA automation, DevOps, cloud, AI and agentic AI roles: realistic questions, model answers, scoring rubrics and red flags.',
  intro: 'Practise answering out loud or in writing first, then compare with the model answer and score yourself with the rubric. Questions reflect common interview themes; real interviews vary by company.',
};

export const ASSESSMENTS_PAGE: PageCopy = {
  title: 'Assessments',
  description: 'Free technical assessments for QA automation, DevOps, cloud and AI engineering. Instant scoring, explanations and weak-area analysis, saved only in your browser.',
  intro: 'Check what you know. Answer questions from lessons, labs and troubleshooting incidents. See your score, explanations and weak areas, then try again or start a shuffled attempt. 70% is a pass. Results stay in this browser.',
};

export const PROJECTS_PAGE: PageCopy = {
  title: 'Portfolio projects',
  description: 'Free portfolio project briefs for QA automation, DevOps, cloud, AI and data roles: requirements, step checklists, stretch goals and what to show employers.',
  intro: 'Projects you build yourself, with free tools, to show employers what you can do. Each brief lists requirements, steps you can tick off, stretch goals and what to put in your README. TechVisual does not host or grade your code; your checklist stays in this browser.',
};

export const WORKPLACE_PAGE: PageCopy = {
  title: 'Virtual workplace',
  description: 'Practise real work: write a test plan, review a pull request, handle an on-call alert, answer an access request or design an agent approval flow. Free, with reference approaches.',
  intro: 'Realistic tickets like the ones you will get in your first months on the job. Read the ticket and attachments, write your deliverable, check it against the acceptance criteria, then compare with a reference approach. Companies, people and systems are fictional.',
};
