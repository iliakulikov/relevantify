const lightMode = document.getElementById('light-mode');
lightMode.checked = document.documentElement.dataset.theme === 'light';
lightMode.parentElement.hidden = false;
lightMode.addEventListener('change', () => {
  const theme = lightMode.checked ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = lightMode.checked ? '#ffffff' : '#101114';
  try {
    localStorage.setItem('relevantify-ai-theme', theme);
  } catch { /* Keep the selected appearance for this visit. */ }
});

const menu = document.querySelector('.menu');
const navigation = document.getElementById('nav-links');
const header = document.querySelector('.header');
const story = navigation.querySelector('.nav-story');
const note = story.querySelector('.nav-note');
const compactNav = matchMedia('(max-width:760px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let appearances = 0;

for (const link of story.querySelectorAll('a')) {
  const label = link.textContent;
  const split = Math.ceil(label.length / 2);
  link.setAttribute('aria-label', label);
  link.replaceChildren(...[label.slice(0, split), label.slice(split)].map(part => {
    const fragment = document.createElement('span');
    fragment.textContent = part;
    return fragment;
  }));
}

function placeNote() {
  header.classList.remove('telling');
  (compactNav.matches ? header.querySelector('.brand-slot') : story).append(note);
}
placeNote();
compactNav.addEventListener('change', placeNote);

function showNavStory() {
  if (appearances >= 2 || reducedMotion.matches || header.matches(':focus-within') ||
      navigation.classList.contains('open') || story.matches(':hover') ||
      header.classList.contains('telling')) return;
  appearances++;
  header.classList.add('telling');
}

function updateNavFrost() {
  header.classList.toggle('is-scrolled', window.scrollY > 48);
  if (appearances === 1 && window.scrollY >= (document.documentElement.scrollHeight - innerHeight) / 2) showNavStory();
}

window.addEventListener('scroll', updateNavFrost, { passive:true });
updateNavFrost();
setTimeout(showNavStory, 1100);
note.addEventListener('animationend', event => {
  if (event.animationName === 'nav-caption') header.classList.remove('telling');
});
header.addEventListener('focusin', () => header.classList.remove('telling'));
story.addEventListener('pointerenter', () => header.classList.remove('telling'));

function setMenu(open) {
  navigation.classList.toggle('open', open);
  header.classList.remove('telling');
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menu.textContent = open ? '×' : '☰';
}

menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const enquiry = document.getElementById('enquiry-form');
const system = document.getElementById('system');
for (const button of document.querySelectorAll('.choose-plan')) {
  button.addEventListener('click', () => {
    system.value = button.dataset.plan;
    document.getElementById('contact').scrollIntoView();
  });
}
// Keep the system choice in the existing spreadsheet's details column.
enquiry.addEventListener('formdata', event => {
  const fields = event.formData;
  fields.set('details', 'AI consultation: ' + system.value + '\n\n' + fields.get('details'));
  fields.delete('system');
});

const examples = [
  {
    title: document.getElementById('demo-title').textContent,
    context: document.getElementById('demo-context').textContent,
    question: document.getElementById('demo-question').textContent,
    answer: document.getElementById('demo-answer').firstChild.textContent,
    source: document.querySelector('#demo-answer .source').textContent
  },
  {
    title: 'Spot a gap before a tender goes out.',
    context: 'You’re preparing a tender for your law firm, and the draft proposal needs to stay in the office. Use the local AI to check your draft against the tender brief before you submit it. No client files are involved.',
    question: 'Compare our draft with the tender brief. What have we covered, what’s missing, and what should I ask the team before we submit?',
    answer: 'Covered: the brief asks for a fixed fee and a delivery timetable. The draft quotes €4,800 and sets out a four-week schedule.\n\nMissing: the brief also asks how often we’ll report progress. The draft promises an update at the end but says nothing about updates during the work.\n\nNote to the team: “How often can we update the buyer during those four weeks, and who will send the updates? I’ll add the agreed wording before we submit.”',
    source: 'Sample sources: Tender brief, §2 · Draft proposal, “Fees and delivery”'
  },
  {
    title: 'Finish the handover before the next shift.',
    context: 'Your cloud plan has run out of tokens halfway through a stock check. The next shift starts in ten minutes. Use your local AI to turn the count sheet and delivery note into a handover.',
    question: 'We counted 18 boxes this morning. The delivery note lists 12 more, but only 10 arrived. What should the next shift record and follow up?',
    answer: 'Record 28 boxes on hand: 18 from the morning count plus the 10 that arrived.\n\nShift handover: "We received 10 of the 12 boxes on the delivery note. Please ask the supplier about the two missing boxes before signing off the delivery."',
    source: 'Sample sources: Morning count sheet · Delivery note'
  }
];
const showDemoReply = prepareDemoChat();
const prompts = document.querySelectorAll('[data-demo]');
for (const prompt of prompts) {
  prompt.addEventListener('click', () => {
    const example = examples[prompt.dataset.demo];
    document.getElementById('demo-title').textContent = example.title;
    document.getElementById('demo-context').textContent = example.context;
    document.getElementById('demo-question').textContent = example.question;
    const source = document.createElement('span');
    source.className = 'source';
    source.textContent = example.source;
    document.getElementById('demo-answer').replaceChildren(example.answer, source);
    showDemoReply();
    for (const option of prompts) {
      option.setAttribute('aria-pressed', String(option === prompt));
    }
  });
}

const internet = document.getElementById('internet-toggle');
internet.addEventListener('click', () => {
  const online = internet.getAttribute('aria-checked') === 'false';
  internet.setAttribute('aria-checked', String(online));
  document.getElementById('network-status').textContent = online
    ? 'Internet on. Still processing locally.'
    : 'Internet off. Local AI ready.';
});

const comparison = {
  "local": {
    "eyebrow": "Control comes first",
    "title": "Run the model in your office.",
    "intro": "Useful for everyday work with internal documents, especially when your team needs access during an internet outage.",
    "location": "On your company’s AI computer.",
    "internet": "Installed models work offline while your computer and company network are running.",
    "data": "You decide who has access and what to keep. Check separately what any connected service receives.",
    "tradeoff": "Your hardware limits which models you can run. You’ll need to maintain the system, test it on real tasks and check its answers."
  },
  "cloud": {
    "eyebrow": "Capability comes first",
    "title": "Use a model hosted by a provider.",
    "intro": "If the material is cleared for an external service and your connection is reliable, a hosted model lets you try a demanding task without buying a workstation.",
    "location": "On the provider’s infrastructure, outside your premises.",
    "internet": "Required to send requests to the model service and receive responses.",
    "data": "Check where the provider processes requests, how long it keeps them and whether it can use them for training.",
    "tradeoff": "Dependence on connectivity, provider policies and service availability; usage or subscription charges may apply."
  }
};
const tabs = Array.from(document.querySelectorAll('[data-mode]'));

function showComparison(tab) {
  for (const option of tabs) {
    option.tabIndex = option === tab ? 0 : -1;
    option.setAttribute('aria-selected', String(option === tab));
  }
  document.getElementById('comparison-panel').setAttribute('aria-labelledby', tab.id);
  for (const [field, copy] of Object.entries(comparison[tab.dataset.mode])) {
    document.getElementById('comparison-' + field).textContent = copy;
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showComparison(tab));
  tab.addEventListener('keydown', event => {
    const destinations = {
      Home: 0,
      End: tabs.length - 1,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = tabs[destinations[event.key]];
    next.focus();
    showComparison(next);
  });
});
