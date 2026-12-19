const gallery = document.querySelector('#films');
const video = gallery.querySelector('video');
const choices = [...gallery.querySelectorAll('.strip a')];
const toggle = gallery.querySelector('.toggle');
const slider = gallery.querySelector('input');
const time = gallery.querySelector('output');
const error = gallery.querySelector('.error');
const phone = matchMedia('(max-width:600px) and (orientation:portrait)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 0;
let inView = false;
let wantsMotion = !reduce.matches;
let resumeAt = 0;

function clock(seconds) {
  return '0:' + String(Math.floor(seconds)).padStart(2, '0');
}

function showTime(seconds) {
  const duration = video.duration || 10;
  slider.max = duration;
  slider.value = seconds;
  slider.setAttribute('aria-valuetext', seconds.toFixed(1) + ' seconds');
  slider.style.setProperty('--fill', (100 * seconds / duration) + '%');
  time.value = clock(seconds) + ' / ' + clock(duration);
}

function syncButton() {
  toggle.classList.toggle('playing', !video.paused);
  toggle.title = video.paused ? 'Play film' : 'Pause film';
  toggle.setAttribute('aria-label', toggle.title);
}

function syncPlayback() {
  if (!wantsMotion || !inView || document.hidden) {
    video.pause();
  } else if (!video.error) {
    video.muted = true;
    video.play().catch(syncButton);
  }
}

function choose(index, keepTime = false) {
  selected = (index + choices.length) % choices.length;
  const current = choices[selected];
  const name = current.getAttribute('aria-label') || current.textContent.trim();
  const base = current.getAttribute('href').slice(0, -4) + (phone.matches ? '-phone' : '');
  choices.forEach(link => link.removeAttribute('aria-current'));
  current.setAttribute('aria-current', 'true');
  gallery.querySelector('figcaption').textContent = name + ', film ' + (selected + 1) + ' of ' + choices.length;
  video.setAttribute('aria-label', name + ' in Cycles and EEVEE');
  error.hidden = true;
  error.querySelector('a').href = base + '.mp4';
  resumeAt = keepTime ? video.currentTime : 0;
  slider.disabled = true;
  video.classList.toggle('portrait', phone.matches);
  video.poster = base + '.jpg';
  video.src = base + '.mp4';
  video.preload = 'metadata';
  video.load();
  showTime(resumeAt);
  syncButton();
  syncPlayback();
}

video.controls = false;
gallery.querySelector('.controls').hidden = false;
video.addEventListener('play', syncButton);
video.addEventListener('pause', syncButton);
video.addEventListener('error', () => {
  error.hidden = false;
  slider.disabled = true;
  syncButton();
});
video.addEventListener('loadedmetadata', () => {
  slider.disabled = false;
  if (resumeAt) video.currentTime = resumeAt;
  resumeAt = 0;
  showTime(video.currentTime);
});
video.addEventListener('timeupdate', () => showTime(video.currentTime));
slider.addEventListener('input', () => {
  wantsMotion = false;
  video.pause();
  video.currentTime = slider.valueAsNumber;
  showTime(video.currentTime);
});
toggle.addEventListener('click', () => {
  wantsMotion = video.paused || Boolean(video.error);
  if (video.error) choose(selected);
  else syncPlayback();
});
gallery.querySelector('.previous').addEventListener('click', () => choose(selected - 1));
gallery.querySelector('.next').addEventListener('click', () => choose(selected + 1));
choices.forEach((link, i) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  choose(i);
}));
phone.addEventListener('change', () => choose(selected, true));
reduce.addEventListener('change', () => {
  if (reduce.matches) {
    wantsMotion = false;
    syncPlayback();
  }
});
document.addEventListener('visibilitychange', syncPlayback);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncPlayback();
}).observe(video);
choose(0);

// Keep the screenshots as ordinary links when the browser has no modal viewer.
const dialog = document.querySelector('dialog');
if (dialog.showModal) {
  const canvas = dialog.querySelector('.canvas');
  const image = canvas.querySelector('img');
  const zoom = dialog.querySelector('.zoom');
  const close = dialog.querySelector('.close');
  function setZoom(full) {
    canvas.classList.toggle('full', full);
    zoom.textContent = full ? 'Fit image' : 'Actual size';
    canvas.scrollTo(0, 0);
  }
  document.querySelectorAll('.shot a').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.querySelector('h3').textContent = link.nextElementSibling.textContent;
      zoom.hidden = true;
      image.removeAttribute('src');
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      dialog.showModal();
      setZoom(false);
    });
  });
  const updateZoom = () => {
    const fits = image.naturalWidth <= canvas.clientWidth && !canvas.classList.contains('full');
    if (fits && document.activeElement === zoom) close.focus();
    zoom.hidden = fits;
  };
  image.addEventListener('load', updateZoom);
  window.addEventListener('resize', updateZoom);
  zoom.addEventListener('click', () => setZoom(!canvas.classList.contains('full')));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}
