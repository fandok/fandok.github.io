import { For } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './EngineeringGuide.module.css'

type Link = { label: string; href: string }

type Stage = {
  id: string
  name: string
  /** One line for the short version at the top of the page. */
  short: string
  intro: string
  steps: { title: string; text: string }[]
  mistakes: string[]
  idea: { from: string; text: string; link: Link }
  ready: string
}

const stages: Stage[] = [
  {
    id: 'task',
    name: 'Get the task',
    short: 'Say the problem in your own words and ask your questions before you start.',
    intro:
      'A question costs a minute today and a rewrite next week. Spend the first part of any task making sure you are solving the right problem.',
    steps: [
      {
        title: 'Restate it',
        text: 'Write one or two sentences: who has the problem, and what will be different when it is fixed. If you can’t, you are not ready to code.',
      },
      {
        title: 'Look for the edges',
        text: 'What happens with empty data, a user without permission, a double click, or old records created before this feature?',
      },
      {
        title: 'Ask early, and in one go',
        text: 'Collect your questions and suggest an answer to each: “I plan to hide the button for guests. OK?” is easier to answer than “What about guests?”',
      },
      {
        title: 'Split big work',
        text: 'If it won’t fit in one or two days, find a smaller piece that can be merged and tested by itself.',
      },
    ],
    mistakes: [
      'Starting to code because the title looked clear.',
      'Agreeing to a deadline before reading the code you will change.',
      'Leaving out-of-scope work unsaid, so everyone assumes it is included.',
    ],
    idea: {
      from: 'Linear',
      text: 'Linear writes short, plain-language issues with a clear outcome instead of user stories, and the person doing the work writes the issue. Try rewriting a vague ticket this way before you pick it up.',
      link: { label: 'Write issues, not user stories', href: 'https://linear.app/method/write-issues-not-user-stories' },
    },
    ready: 'you can explain what “done” means, and what you are not doing, without opening the ticket.',
  },
  {
    id: 'work',
    name: 'Work on it',
    short: 'Read the code first, settle the data and API, then build in small steps.',
    intro:
      'Most of the hard decisions are about data and boundaries. Get those right and the code in between is easy to change later.',
    steps: [
      {
        title: 'Read before writing',
        text: 'Find the closest existing feature and follow its path from request to database. Copy its patterns unless you have a good reason not to.',
      },
      {
        title: 'Start with the data',
        text: 'What is stored, who writes it, and what happens if two writes arrive together? Tables and API contracts are much harder to change than functions.',
      },
      {
        title: 'Expect every call to fail',
        text: 'Any network call can time out after the other side has already done the work. Set a timeout, and make retries safe.',
      },
      {
        title: 'Count the round trips',
        text: 'A query inside a loop is the most common slow page. Fetch in one batch, and test with a realistic number of rows.',
      },
      {
        title: 'Commit small',
        text: 'One idea per commit. Keep refactoring separate from behaviour changes, so either one can be reviewed or reverted alone.',
      },
      {
        title: 'Give AI agents a way to check',
        text: 'Ask for a plan first, then give the agent a test or command that proves the result. Read every line before you put your name on it.',
      },
    ],
    mistakes: [
      'Adding a new pattern next to an old one that already works.',
      'Being stuck for hours in silence. After about 30 minutes, write down what you tried and ask.',
      'Optimising by feeling instead of measuring.',
    ],
    idea: {
      from: 'Stripe',
      text: 'A client can send a unique idempotency key with a request. If the connection drops, it retries with the same key and the customer isn’t charged twice. Use the same idea for anything that must happen only once: payments, emails, orders.',
      link: { label: 'Idempotent requests', href: 'https://docs.stripe.com/api/idempotent_requests' },
    },
    ready: 'it works on your machine, including at least one failure case, and you have removed the debug code.',
  },
  {
    id: 'pull-request',
    name: 'Create the pull request',
    short: 'Keep it small, review your own diff first, and explain why.',
    intro:
      'A pull request is a message to a busy person. Make it easy to say yes, and easy to spot a mistake.',
    steps: [
      {
        title: 'Be your own first reviewer',
        text: 'Read the full diff in the browser, not your editor. You will find leftover logs, unrelated files and at least one bad name.',
      },
      {
        title: 'Keep it small',
        text: 'A few hundred lines gets a real review. A few thousand gets “LGTM”. If it must be large, tell the reviewer where to start.',
      },
      {
        title: 'Explain why',
        text: 'The diff already shows what changed. Write the reason, the option you rejected, how you tested it, and what worries you. Add screenshots for UI changes.',
      },
      {
        title: 'Treat comments as questions',
        text: 'Answer every one, with a change or a reason. If a reviewer was confused, the next reader will be too, so fix the code instead of only replying.',
      },
    ],
    mistakes: [
      'Mixing a bug fix, a refactor and formatting in one PR.',
      'Asking for review while the automated checks are red.',
      'Pushing big new changes after approval without saying so.',
    ],
    idea: {
      from: 'SQLite',
      text: 'SQLite doesn’t treat a reported bug as fixed until a test that reproduces it has joined the test suite. You don’t need their whole process, but this one habit fits any team: write the failing test first, then fix the bug.',
      link: { label: 'How SQLite is tested', href: 'https://www.sqlite.org/testing.html' },
    },
    ready: 'checks are green, comments are answered, and a teammate could explain the change without you.',
  },
  {
    id: 'uat',
    name: 'Merge to UAT',
    short: 'Check migrations and config, then confirm your version is really running.',
    intro:
      'Merging is not the finish line. UAT is a rehearsal for production, so practise the steps you will need on the real day.',
    steps: [
      {
        title: 'List what isn’t code',
        text: 'Migrations, environment variables, feature flags, permissions, scheduled jobs. Write them down now; this becomes your deploy plan.',
      },
      {
        title: 'Keep migrations compatible',
        text: 'Old and new code often run together for a while. Add the new column first, move the code over, and remove the old column in a later release.',
      },
      {
        title: 'Confirm the deploy',
        text: 'Check that the pipeline finished and that UAT is running your version. Many “bugs” are just the old build.',
      },
      {
        title: 'Hand over properly',
        text: 'Tell QA what changed, where to click, which account or data to use, and what else might be affected.',
      },
    ],
    mistakes: [
      'Fixing UAT by hand and forgetting to do the same in production.',
      'Merging and leaving for the day.',
      'Writing only “ready to test” in the ticket.',
    ],
    idea: {
      from: 'real incident reports',
      text: 'In Dan Luu’s collection of public post-mortems, configuration mistakes are one of the biggest groups. Treat a config change like code: review it, try it in UAT, and know how to undo it.',
      link: { label: 'A collection of post-mortems', href: 'https://github.com/danluu/post-mortems' },
    },
    ready: 'your version is live in UAT, you clicked through it once, and QA has what they need.',
  },
  {
    id: 'testing',
    name: 'Self test or QA test',
    short: 'Try to break it: bad input, double clicks, slow network, wrong user.',
    intro:
      'You built it, so you naturally use it the right way. Testing means using it the wrong way on purpose. Do this even when QA will test it too.',
    steps: [
      {
        title: 'Normal path first',
        text: 'Go from start to finish as a real user would, then check the saved data and not only the success message.',
      },
      {
        title: 'Then bad input',
        text: 'Empty, very long, negative, emoji, another time zone, a past date, a file that is too big.',
      },
      {
        title: 'Then bad timing',
        text: 'Double-click submit, press back halfway, refresh, open two tabs, and slow the network down in your browser’s dev tools.',
      },
      {
        title: 'Then the wrong person',
        text: 'Log in with a different role. Change the ID in the URL. Can you see someone else’s data?',
      },
      {
        title: 'Check the neighbours',
        text: 'Test the features that share the code or table you changed. That is where surprises appear.',
      },
      {
        title: 'Write bugs people can repeat',
        text: 'Steps, what you expected, what happened, the account, the time and a screenshot. When you receive a bug, reproduce it before you fix it.',
      },
    ],
    mistakes: [
      'Saying “works for me” instead of asking for the steps.',
      'Leaving all the testing to QA.',
      'Fixing a bug and retesting only that bug.',
    ],
    idea: {
      from: 'Netflix and chaos engineering',
      text: 'Decide what “normal” looks like, cause a realistic failure, and see whether normal holds. You can start small in UAT: point one dependency at a wrong address and check that users get a clear message instead of an endless spinner.',
      link: { label: 'Principles of chaos engineering', href: 'https://principlesofchaos.org/' },
    },
    ready: 'the ticket’s requirements pass, known issues are written down, and someone has agreed to any you are leaving.',
  },
  {
    id: 'deploy',
    name: 'Prepare the deploy',
    short: 'Know the order, the rollback and what you will watch afterwards.',
    intro:
      'A good deploy is boring. Make the decisions while you are calm, so nobody has to invent a plan while users are waiting.',
    steps: [
      {
        title: 'Write the order',
        text: 'For example: migration, config, backend, frontend, then flag on. Put a name next to each step.',
      },
      {
        title: 'Write the rollback',
        text: 'How do you undo it, how long does it take, and which step can’t be undone? Agree now on what would make you roll back.',
      },
      {
        title: 'Release to a few first',
        text: 'If you have flags or gradual rollout, start with your own team or a small share of users.',
      },
      {
        title: 'Choose what to watch',
        text: 'Pick two or three signals: errors, response time, and one business number such as completed orders. Know the normal values before you start.',
      },
      {
        title: 'Stay and verify',
        text: 'Check the real feature in production, watch your signals for a while, then tell the team it is done.',
      },
      {
        title: 'Think about the bill',
        text: 'New logs, storage, background jobs and data transfer all cost money. Look at the cost by service a few days later.',
      },
    ],
    mistakes: [
      'Deploying just before you go offline or before the weekend.',
      'Debugging in production when you could roll back first.',
      'Having a rollback plan that nobody has tried.',
    ],
    idea: {
      from: 'Cloudflare',
      text: 'In November 2025, a database permissions change made one generated file double in size. It was pushed to the whole network, went over a limit in the software reading it, and caused a major outage. Small changes can fail big, so roll out in steps and keep the last good version ready.',
      link: { label: 'Cloudflare outage on November 18, 2025', href: 'https://blog.cloudflare.com/18-november-2025-outage/' },
    },
    ready: 'someone else could run the deploy, and the rollback, using only your notes.',
  },
]

const rhythm = [
  {
    when: 'Start of the day',
    text: 'Unblock others first: answer reviews and QA questions. Then choose the one thing that must move today.',
  },
  {
    when: 'Middle of the day',
    text: 'Protect one long block for the hard part. Keep chat closed, and leave small tasks for when your energy is low.',
  },
  {
    when: 'End of the day',
    text: 'Push your work, update the ticket, and leave yourself a note with the next step. Tomorrow starts faster.',
  },
]

/** Rough figures from the well-known "latency numbers" list: the scale matters, not the exact value. */
const latency = [
  { what: 'Read from memory', time: '100 ns' },
  { what: 'Random read from SSD', time: '150 µs' },
  { what: 'Round trip inside a data centre', time: '500 µs' },
  { what: 'Round trip between continents', time: '150 ms' },
]

const reading: { title: string; why: string; href: string }[] = [
  {
    title: 'Designing Data-Intensive Applications',
    why: 'Read it slowly, a chapter at a time. The second edition came out in 2026.',
    href: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html',
  },
  {
    title: 'Cloudflare post-mortems',
    why: 'One a week. Ask: could this happen in our system?',
    href: 'https://blog.cloudflare.com/tag/post-mortem/',
  },
  {
    title: 'More real incident reports',
    why: 'The same habit, with many different companies.',
    href: 'https://github.com/danluu/post-mortems',
  },
  {
    title: 'Stripe API reference',
    why: 'Look at naming, errors, paging and versioning before you design an endpoint.',
    href: 'https://docs.stripe.com/api',
  },
  {
    title: 'Your cloud bill',
    why: 'Group it by service, then by usage type, and explain the three biggest lines. This guide is for AWS.',
    href: 'https://docs.aws.amazon.com/cost-management/latest/userguide/ce-filtering.html',
  },
  {
    title: 'Anthropic’s engineering blog',
    why: 'For working with AI agents, or building them.',
    href: 'https://www.anthropic.com/engineering',
  },
  {
    title: 'Latency numbers',
    why: 'Remember the scale, not the exact figures. Many are old.',
    href: 'https://gist.github.com/jboner/2841832',
  },
  {
    title: 'How SQLite is tested',
    why: 'Take the mindset, not the whole process.',
    href: 'https://www.sqlite.org/testing.html',
  },
  {
    title: 'Principles of chaos engineering',
    why: 'Most useful once you have monitoring and a tested rollback.',
    href: 'https://principlesofchaos.org/',
  },
  {
    title: 'The Linear Method',
    why: 'Short opinions on scope, focus and quality.',
    href: 'https://linear.app/method',
  },
]

function EngineeringGuide() {
  return (
    <main class={styles.page}>
      <Title>Daily Engineering Guide · Edogawa</Title>

      <header class={styles.header}>
        <p class={styles.kicker}>Working guide</p>
        <h1 class={styles.title}>Daily Engineering Guide</h1>
        <p class={styles.lead}>
          From picking up a task to shipping it, with one idea worth borrowing at every stage.
        </p>
      </header>

      <nav class={styles.overview} aria-labelledby="short-version">
        <h2 id="short-version">The one-minute version</h2>
        <ol>
          <For each={stages}>
            {(s) => (
              <li>
                {/* external: let the browser handle the hash, so clicking the same link twice still scrolls. */}
                <a href={`#${s.id}`} rel="external">
                  {s.name}
                </a>
                <p>{s.short}</p>
              </li>
            )}
          </For>
        </ol>
      </nav>

      <For each={stages}>
        {(s, i) => (
          <section class={styles.stage} id={s.id} aria-labelledby={`${s.id}-title`}>
            <p class={styles.kicker}>Stage {i() + 1}</p>
            <h2 id={`${s.id}-title`}>{s.name}</h2>
            <p>{s.intro}</p>

            <h3>What to do</h3>
            <ul class={styles.steps}>
              <For each={s.steps}>
                {(step) => (
                  <li>
                    <strong>{step.title}.</strong> {step.text}
                  </li>
                )}
              </For>
            </ul>

            <h3>Common mistakes</h3>
            <ul class={styles.steps}>
              <For each={s.mistakes}>{(m) => <li>{m}</li>}</For>
            </ul>

            <aside class={styles.idea}>
              <h3>Borrowed from {s.idea.from}</h3>
              <p>{s.idea.text}</p>
              <a href={s.idea.link.href}>{s.idea.link.label}</a>
            </aside>

            <p>
              <strong>Move on when</strong> {s.ready}
            </p>
          </section>
        )}
      </For>

      <section class={styles.stage}>
        <h2>A simple daily rhythm</h2>
        <dl class={styles.rhythm}>
          <For each={rhythm}>
            {(r) => (
              <div>
                <dt>{r.when}</dt>
                <dd>{r.text}</dd>
              </div>
            )}
          </For>
        </dl>
      </section>

      <section class={styles.stage}>
        <h2>Numbers to keep in your head</h2>
        <p>
          These are rough and a little old, but the gaps between them still explain most slow pages. A hundred queries
          one after another cost far more than one query that returns a hundred rows.
        </p>
        <table class={styles.latency}>
          <tbody>
            <For each={latency}>
              {(l) => (
                <tr>
                  <th scope="row">{l.what}</th>
                  <td>{l.time}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </section>

      <section class={styles.stage}>
        <h2>Where to read more</h2>
        <p>In the order I would read them. If you only choose two, take the first two.</p>
        <ol class={styles.steps}>
          <For each={reading}>
            {(r) => (
              <li>
                <a href={r.href}>{r.title}</a>
                <br />
                {r.why}
              </li>
            )}
          </For>
        </ol>
      </section>
    </main>
  )
}

export default EngineeringGuide
