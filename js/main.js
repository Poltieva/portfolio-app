// Theme toggle ---------------------------------------------------------------
const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

function currentTheme() {
  return root.dataset.theme || (prefersDark.matches ? 'dark' : 'light');
}

themeToggle?.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {}
});

// Lightbox -------------------------------------------------------------------
// <a data-lightbox="dialog-id"> opens that <dialog class="lightbox">.
// Without JavaScript the link simply opens the image.
document.querySelectorAll('a[data-lightbox]').forEach((link) => {
  const dialog = document.getElementById(link.dataset.lightbox);
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const body = dialog.querySelector('.lightbox-body');
  const img = body.querySelector('img');
  const naturalWidth = Number(img.getAttribute('width'));
  const naturalHeight = Number(img.getAttribute('height'));
  let scale = 1;

  // Zoom between "whole image visible" and actual size, keeping the view centred
  function zoomTo(next) {
    const min = Math.min(1, body.clientWidth / naturalWidth, body.clientHeight / naturalHeight);
    next = Math.min(1, Math.max(min, next));
    const ratio = next / scale;
    const centerX = body.scrollLeft + body.clientWidth / 2;
    const centerY = body.scrollTop + body.clientHeight / 2;
    scale = next;
    img.style.width = `${naturalWidth * scale}px`;
    img.style.height = `${naturalHeight * scale}px`;
    body.scrollTo(centerX * ratio - body.clientWidth / 2, centerY * ratio - body.clientHeight / 2);
  }

  dialog.querySelectorAll('[data-zoom]').forEach((button) => {
    button.addEventListener('click', () => zoomTo(scale * (button.dataset.zoom === 'in' ? 1.5 : 1 / 1.5)));
  });

  link.addEventListener('click', (event) => {
    event.preventDefault();
    dialog.showModal();
    // Show the whole image if it stays readable (at least 50%),
    // otherwise fit it to the screen height and start at the left edge
    const fitAll = Math.min(body.clientWidth / naturalWidth, body.clientHeight / naturalHeight);
    zoomTo(fitAll >= 0.5 ? fitAll : body.clientHeight / naturalHeight);
    body.scrollTo(0, 0);
  });

  // Drag to pan with a mouse; touch and trackpads scroll natively
  let drag = null;
  body.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, left: body.scrollLeft, top: body.scrollTop };
    body.setPointerCapture(event.pointerId);
    body.classList.add('is-dragging');
  });
  body.addEventListener('pointermove', (event) => {
    if (!drag) return;
    body.scrollLeft = drag.left - (event.clientX - drag.x);
    body.scrollTop = drag.top - (event.clientY - drag.y);
  });
  const endDrag = () => {
    drag = null;
    body.classList.remove('is-dragging');
  };
  body.addEventListener('pointerup', endDrag);
  body.addEventListener('pointercancel', endDrag);
});

// Code highlighting ----------------------------------------------------------
// Colours <code class="language-ruby"> with .tok-* spans styled in css/style.css.
// Without JavaScript, or in browsers without regex lookbehind, the code stays plain.
function rubyPattern() {
  const id = String.raw`[a-z_]\w*(?:[?!](?!=))?`;
  const keywords = 'alias|and|begin|break|case|class|def|do|else|elsif|end|ensure|for|if|in|module|next|not|or|redo|rescue|retry|return|super|then|undef|unless|until|when|while|yield';
  try {
    return new RegExp([
      String.raw`(?<comment>#.*)`,
      String.raw`(?<string>'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")`,
      String.raw`(?<def>\bdef[ \t]+(?:self\.)?[a-zA-Z_]\w*[?!=]?)`,
      String.raw`(?<params>(?<=\b(?:do|\{)[ \t]*)\|[^|\n]*\|)`,
      String.raw`(?<symbol>\b${id}:(?!:)|(?<![:\w]):${id})`,
      String.raw`(?<variable>@@?[a-zA-Z_]\w*)`,
      String.raw`(?<keyword>(?<![.\w])(?:${keywords})\b(?![?!]))`,
      String.raw`(?<constant>(?<![.\w])(?:true|false|nil|self)\b(?![?!]))`,
      // method calls: after a dot, before "(", or a bare call at the start of a line
      String.raw`(?<function>(?<=\.)${id}|\b${id}(?=\()|(?<=^[ \t]*)${id}(?=[ \t]+[^\s=]|[ \t]*$))`,
      String.raw`(?<type>\b[A-Z]\w*)`,
      String.raw`(?<number>\b\d[\d_]*(?:\.\d+)?\b)`,
    ].join('|'), 'gm');
  } catch {
    return null;
  }
}

function escapeHtml(text) {
  return text.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char]);
}

function token(kind, text) {
  return `<span class="tok-${kind}">${escapeHtml(text)}</span>`;
}

function highlightRuby(source, pattern) {
  let html = '';
  let last = 0;
  for (const match of source.matchAll(pattern)) {
    const [text] = match;
    const kind = Object.keys(match.groups).find((name) => match.groups[name] !== undefined);
    html += escapeHtml(source.slice(last, match.index));
    if (kind === 'def') {
      const [, def, space, self, name] = text.match(/^(def)(\s+)(self\.)?(.*)$/);
      html += token('keyword', def) + space + (self ? `${token('constant', 'self')}.` : '') + token('function', name);
    } else if (kind === 'params') {
      // block parameters, e.g. |_, action, args|
      html += text.split(/([a-zA-Z_]\w*)/).map((part, i) => (i % 2 ? token('variable', part) : escapeHtml(part))).join('');
    } else {
      html += token(kind, text);
    }
    last = match.index + text.length;
  }
  return html + escapeHtml(source.slice(last));
}

const ruby = rubyPattern();
if (ruby) {
  document.querySelectorAll('code.language-ruby').forEach((code) => {
    code.innerHTML = highlightRuby(code.textContent, ruby);
  });
}

// Footer year ----------------------------------------------------------------
const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
