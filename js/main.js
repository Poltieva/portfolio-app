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

// Footer year ----------------------------------------------------------------
const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
