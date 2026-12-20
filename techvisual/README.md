# TechVisual

**Learn. Visualize. Practice. Grow Your Career.**

A free, privacy-first technical learning platform: animated lessons you can
break and watch recover, a simulated terminal lab, troubleshooting incidents,
career-path roadmaps, interview practice, assessments, projects and a virtual
workplace. No sign-up; progress stays in your browser.

Career paths start with a checklist of what to learn, practise and demonstrate.
The homepage has an optional Telugu view, including the web request simulation.
Lessons and labs are in English. Learning Help provides study notes in
English, Telugu, Hindi and Tenglish, with optional on-device AI after a
confirmed model download.

[Programming courses](/programming) cover Python, JavaScript, TypeScript, Java
and Rust. Try writing code from the first module. Each course has an initial
goal of five foundations and the beginner workshops. Learners can pause
there or finish the other three levels, four writing tasks, a portfolio
project with local tests and an eight-question assessment.

Beginners should learn JavaScript before TypeScript. The [curriculum](CURRICULUM.md) lists the
142 additional workshops and sources separately from the 137 lessons.
The browser editor implements a small teaching subset of each language.
Use the optional local setup to build and test a full project.

The Data Scientist roadmap (`/career-paths/data-scientist`)
starts with Python and SQL. Learners compare samples, clean orders, choose a
churn cutoff and check a checkout experiment before recommending a release.
The checkout lab and portfolio project use the same simulated visitors.

Each of the 137 lessons and 18 projects has a **Try it here or set up locally**
panel. Start with the browser activity. Expand the instructions for an
optional local exercise, expected output and troubleshooting steps.
Docker and local Kubernetes guides include a system selector. The pull
request lesson lets you practise fixing a check, requesting review and
combining commits without a second person or a GitHub account.
See [Round 8 verification](ROUND8.md) for teaching corrections and the
throttled phone test.

## Computer Science courses

Open **Computer Science** on the homepage or select that filter under Career Paths. Each course starts with a definition and a hands-on prediction. Follow the five milestones and use the final project, interview and assessment to check your understanding.

| Course | First exercise | Browser lab | Portfolio project |
|---|---|---|---|
| [Data Structures](/career-paths/data-structures) | Make space in a row of records | [Structure workbench](/labs/structure-workbench) | [Prioritise support tickets](/projects/ticket-priority) |
| [Algorithms](/career-paths/algorithms) | Compare search methods | [Search race](/labs/algorithm-race) | [Investigate a missed order](/projects/search-audit) |
| [Quantum Computing](/career-paths/quantum-computing) | Compare one outcome with repeated measurements | [Circuit lab](/labs/quantum-circuits) | [Report paired measurements](/projects/quantum-evidence) |

## Local development

```bash
cd techvisual
npm ci
npm run dev        # http://localhost:5173/
```

After editing catalogue entries, run `npm run docs:catalogue` to regenerate the reference guides and the lightweight roadmap index in `src/data/studyLinks.json`.

See [AGENTS.md](AGENTS.md) for commands and rules, and the other docs:
[PRODUCT_VISION](PRODUCT_VISION.md) · [REQUIREMENTS](REQUIREMENTS.md) ·
[ARCHITECTURE](ARCHITECTURE.md) · [ROADMAP](ROADMAP.md) · [PROGRESS](PROGRESS.md) ·
[DECISIONS](DECISIONS.md) · [CHANGELOG](CHANGELOG.md) · [KNOWN_LIMITATIONS](KNOWN_LIMITATIONS.md)

Content: [CONTENT_STANDARDS](CONTENT_STANDARDS.md) · [LESSON_SCHEMA](LESSON_SCHEMA.md) ·
[CURRICULUM](CURRICULUM.md) · [CAREER_PATHS](CAREER_PATHS.md) ·
[PROJECT_CATALOGUE](PROJECT_CATALOGUE.md) · [TROUBLESHOOTING_SCENARIOS](TROUBLESHOOTING_SCENARIOS.md) ·
[VIRTUAL_WORKPLACE](VIRTUAL_WORKPLACE.md) · [TECHNICAL_REFERENCES](TECHNICAL_REFERENCES.md)

Engines: [VISUALIZATION_ENGINE](VISUALIZATION_ENGINE.md) · [SIMULATION_ENGINE](SIMULATION_ENGINE.md)

Policy and operations: [PRIVACY](PRIVACY.md) · [SECURITY](SECURITY.md) ·
[ANALYTICS_SETUP](ANALYTICS_SETUP.md) · [MONETIZATION](MONETIZATION.md) ·
[COST_CONTROL](COST_CONTROL.md) · [SEO_STRATEGY](SEO_STRATEGY.md) ·
[QA_MASTER_PLAN](QA_MASTER_PLAN.md) · [RELEASE_CHECKLIST](RELEASE_CHECKLIST.md) · [DEPLOYMENT](DEPLOYMENT.md)

## Deployment

Cloudflare Pages previews use `noindex`. Public production deployment needs the owner’s approval. See [DEPLOYMENT.md](./DEPLOYMENT.md).

The [production visitor counter](VISITORS.md) uses a separate Cloudflare Free
Pages Function and D1 database. Local builds, previews and offline lessons
do not need either service. See [Privacy](PRIVACY.md) for data and opt-outs.
