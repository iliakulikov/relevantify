function prepareDemoChat() {
  const question = document.getElementById('demo-question');
  const answer = document.getElementById('demo-answer');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer;

  function render() {
    observer?.disconnect();
    question.style.removeProperty('opacity');
    answer.style.removeProperty('opacity');
    if (reduced.matches || !answer.animate) return;

    question.getAnimations().forEach(animation => animation.cancel());
    question.animate([{ opacity: 0 }, { opacity: 1 }], 150);
    const body = answer.firstChild;
    if (body.nodeType !== Node.TEXT_NODE) return;
    const paragraphs = body.textContent.split(/(\n\s*\n)/);
    const content = document.createDocumentFragment();
    const phrases = [];
    for (const paragraph of paragraphs) {
      if (!paragraph.trim()) {
        content.append(paragraph);
        continue;
      }
      const [label, ...rest] = paragraph.split(':');
      if (rest.length) {
        const heading = document.createElement('strong');
        heading.textContent = label + ':';
        content.append(heading);
        phrases.push(heading);
      }
      const prose = rest.length ? rest.join(':') : paragraph;
      for (const chunk of prose.match(/(?:\s*\S+){1,4}\s*|\s+/g) || []) {
        const span = document.createElement('span');
        span.textContent = chunk;
        content.append(span);
        phrases.push(span);
      }
    }
    body.replaceWith(content);
    phrases.push(answer.lastElementChild);
    phrases.forEach((phrase, index) => {
      phrase.animate([{ opacity: 0 }, { opacity: 1 }], {
        delay: 160 + index * 1450 / phrases.length,
        duration: 130,
        fill: 'backwards'
      });
    });
  }

  function revealWhenVisible() {
    observer?.disconnect();
    if (reduced.matches || !answer.animate || !('IntersectionObserver' in window)) {
      render();
      return;
    }

    // Reserve the transcript's full height while waiting for it to scroll into view.
    question.style.opacity = '0';
    answer.style.opacity = '0';
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= 0.15)) render();
    }, { threshold: 0.15 });
    observer.observe(answer);
  }

  revealWhenVisible();
  return revealWhenVisible;
}
