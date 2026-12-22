/**
 * Site-level facts shown on the About, Privacy and Sponsors pages. Keep these
 * true: they are statements to learners.
 */

/**
 * Controls both the privacy disclosure and the two optional CSP origins.
 * Only change during an approved activation alongside the owner's Cloudflare
 * dashboard setting. See ANALYTICS_SETUP.md.
 */
export const ANALYTICS = { enabled: false, provider: 'Cloudflare Web Analytics', policyUrl: 'https://www.cloudflare.com/web-analytics/' } as const;

/** Verified sponsors only. Never add a placeholder or an unconfirmed name. */
export interface Sponsor {
  name: string;
  url: string;
  description: string;
}
export const SPONSORS: readonly Sponsor[] = [];

export interface Section {
  id?: string;
  heading: string;
  paragraphs: readonly string[];
  list?: readonly string[];
}

export const ABOUT: { title: string; description: string; intro: string; sections: readonly Section[] } = {
  title: 'About TechVisual',
  description: 'Why TechVisual exists, how it stays free, and how its lessons, labs and scenarios are made.',
  intro: 'TechVisual is a free, career-oriented learning platform: learn a concept visually, practise it in a simulation, investigate realistic incidents and prepare for interviews.',
  sections: [
    {
      heading: 'Why it is free',
      paragraphs: [
        'Your browser runs the lessons and labs and saves your progress. This keeps learning free without paid AI services. A separate visitor counter uses Cloudflare’s free plan.',
        'All learning is free. A tip through Buy Me a Coffee is optional. We list approved sponsors openly on the Sponsors page. Neither tips nor sponsorship change what you can access.',
      ],
    },
    {
      heading: 'How the content is made',
      paragraphs: [
        'Lessons follow one structure: an analogy, an explanation, a diagram you can step through, an experiment, what happens when it breaks, configuration examples, common mistakes, troubleshooting, how it is used at work, interview questions, a quiz and an assignment.',
        'Every lesson lists what it simplifies and links to official documentation. Each has a "last reviewed" date.',
      ],
    },
    {
      heading: 'Simulations, not real systems',
      paragraphs: [
        'Labs and troubleshooting scenarios run in your browser. They are deterministic teaching models: a simulated Kubernetes cluster, fixed command outputs for an incident. They are labelled as simulations and do not connect to real servers, clouds or AI models.',
        'Incidents, companies, hosts and numbers in scenarios are fictional and written for teaching.',
      ],
    },
    {
      heading: 'Honest limits',
      paragraphs: [
        'TechVisual helps you learn and practise; it is not a certification and does not guarantee a job. Career roadmaps describe common expectations, which vary by company and country.',
        'Material marked "Planned" does not exist yet. We would rather show an honest gap than a placeholder.',
      ],
    },
  ],
};

export const PRIVACY: { title: string; description: string; intro: string; sections: readonly Section[] } = {
  title: 'Privacy',
  description: 'TechVisual has no accounts and stores your learning progress only in your own browser. Here is exactly what is stored and how to delete it.',
  intro: 'Short version: no accounts, no adverts, no tracking cookies, and your progress never leaves your browser unless you export it yourself.',
  sections: [
    {
      heading: 'What is stored in your browser',
      paragraphs: ['Your browser keeps the following learning data and preferences on this device. The visitor counter has a separate entry described below.'],
      list: [
        'Learning progress: lesson sections finished, quiz scores, lab tasks, finished command exercises, solved scenarios, checklists and assessment results.',
        'This browser can keep up to 24 recent lesson drafts, including practice code, simulation inputs, diagram positions and unfinished lesson quiz answers. Use fictional data only. Anyone using the same browser profile can see these drafts. Older drafts may be removed to save space.',
        'Choose Start practice over in a lesson to clear its draft and keep earned progress. Drafts are excluded from backups and cleared when you replace or delete progress.',
        'In Python checkout practice, Save draft stores code in this browser only. A backup includes check counts, hint or example use and first pass times. It leaves out your code and explanations. Importing or deleting progress clears saved drafts.',
        'All 15 terminal labs save the simulation, recent commands and output in this browser. Anyone using this browser profile can see them. Use sample data only. Never enter real passwords or tokens. Reset the simulation to clear that workspace.',
        'Guided practice and Challenge commands clear when you leave the lab or reload. Troubleshooting terminal histories and rehearsal notes last only for the current session. Progress exports include task credit. All saved lab workspaces are separate and reset on import or deletion.',
        'Bookmarks, recently viewed pages and the career path you chose to follow.',
        'Your homepage language, colour theme and Read aloud preference. Diagram narration is off by default. Some browsers use an online voice from the browser maker under their own privacy policy. TechVisual automatically removes the old voice-narration setting when storage permits.',
      ],
    },
    {
      id: 'visitor-count',
      heading: 'How we count visitors',
      paragraphs: [
        '“Monthly visitors” estimates how many different browsers were active in the last 30 days. “Here now” counts browsers active in the last 5 minutes. The numbers refresh every 30 seconds near the footer. Refreshing the totals alone does not keep a visitor active.',
        'On the live site, your browser saves a random ID and the time of your last activity. Tabs and reloads share the ID. One person using two browsers can count twice. Two people sharing a browser can count once.',
        'Opening the site, tapping, typing or scrolling can signal activity. Reports contain only the ID and time since your last action. The counter stores the last activity time alongside a one-way hash of the ID. It uses no cookies and saves no IP addresses, page names or learning data.',
        'After 30 days without activity, the record stops counting. New activity reports trigger cleanup of expired records in batches. Your browser replaces an expired ID on your next visit.',
        'To opt out, turn on Global Privacy Control or Do Not Track in a browser that supports it. To clear the local ID, choose Delete progress and preferences in My Learning. This also deletes your local learning data. Progress backups never include the ID.',
      ],
    },
    {
      heading: 'What is not collected',
      paragraphs: [
        'Learning requires no sign-up. Your browser processes what you type into lab terminals, quizzes and scenarios locally.',
        'TechVisual does not use advertising, tracking cookies or third-party trackers.',
      ],
    },
    {
      heading: 'Optional support and sponsorship',
      paragraphs: [
        'Buy Me a Coffee handles tips and payments. X handles sponsorship enquiries. These services receive a request only when you follow their links, and their own privacy policies apply. TechVisual sends no learning history, project files or answers with either link.',
        'Copy enquiry copies a sample message to your clipboard. You decide what to send. If you contact the creator, they can see your message and the profile you use.',
      ],
    },
    {
      heading: 'Learning Help',
      paragraphs: [
        'Questions and replies stay in the tab and clear when you leave the help page. Study notes work without a model download.',
        'If you confirm the optional AI setup, your browser downloads public model files from Hugging Face and its model CDN. These hosts receive ordinary download metadata. Your questions, answers, and progress are processed locally.',
        'Use Remove downloaded model on Learning Help to delete the model from browser storage.',
      ],
    },
    {
      heading: 'Offline learning',
      paragraphs: [
        'If you choose Download offline lessons, your browser saves public site files in Cache Storage and registers a service worker to open them offline. This download contains no personal progress. Use Remove offline download on My Learning to remove the files and unregister the worker.',
      ],
    },
    {
      heading: 'Your control',
      paragraphs: [
        'My Learning lets you export and restore progress or delete progress, lesson drafts, saved preferences and saved lab workspaces and terminal histories. Progress does not sync across devices. If your browser blocks saving, export a copy before reloading or closing the tab.',
        'If a progress record is damaged, My Learning lets you download the most recent damaged record as a private text file. Deleting progress removes this local recovery copy and clears searches in this tab.',
        'Deleting progress leaves offline lessons and optional model files in place. Remove these downloads separately or clear this site’s data in your browser to remove all of them. Exported backup files stay wherever you saved them until you delete them yourself.',
      ],
    },
    {
      heading: 'Hosting',
      paragraphs: [
        'Catalogue searches run in your browser. Your search words stay in this tab. Filters appear in the address and can be shared. If you open an old link containing search words, the host can receive that first request before the browser removes the words from the address.',
        'The site is served by Cloudflare Pages. Like any web host, Cloudflare processes technical request data (such as IP addresses) to deliver pages and protect the service, under Cloudflare\'s own privacy policy.',
      ],
    },
  ],
};

/** Analytics paragraph for the privacy page, matching what is actually enabled. */
export const analyticsStatement = () =>
  ANALYTICS.enabled
    ? `To understand which pages are useful, TechVisual uses ${ANALYTICS.provider}. It counts page views in aggregate, does not use cookies or local storage, and does not build a profile of you.`
    : 'Cloudflare Web Analytics is off. The visitor counter described above works independently.';

export const SPONSORS_PAGE: { title: string; description: string; intro: string; sections: readonly Section[] } = {
  title: 'Sponsors',
  description: 'Support TechVisual with a voluntary tip or enquire about sponsorship. All lessons, labs and career paths remain free.',
  intro: 'TechVisual is free for everyone. Individuals can thank the creator and organisations can propose a sponsorship.',
  sections: [
    {
      heading: 'Sponsorship rules',
      paragraphs: [],
      list: [
        'We review each proposal and clearly label every approved placement.',
        'All learning stays free. Sponsors have no influence over lessons, technical recommendations, comparisons or assessment results.',
        'We never share learner data with sponsors or embed third-party advertising scripts or tracking pixels.',
      ],
    },
  ],
};
