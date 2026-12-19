// Individual notes remain readable with JavaScript switched off.
const allNotes = [...document.querySelectorAll('#notes details')];
const expand = document.querySelector('.archive-head button');
function updateLabel() {
  expand.textContent = allNotes.every(note => note.open) ? 'Collapse all' : 'Expand all';
}
expand.addEventListener('click', () => {
  const open = allNotes.some(note => !note.open);
  allNotes.forEach(note => { note.open = open; });
  updateLabel();
});
allNotes.forEach(note => note.addEventListener('toggle', updateLabel));
updateLabel();
expand.hidden = false;

// Keep the screenshots as ordinary links when the browser has no modal viewer.
const dialog = document.querySelector('dialog');
if (dialog.showModal) {
  const canvas = dialog.querySelector('.canvas');
  const image = canvas.querySelector('img');
  const unavailable = dialog.querySelector('.unavailable');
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
      unavailable.hidden = true;
      unavailable.querySelector('a').href = link.href;
      canvas.hidden = false;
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
  image.addEventListener('error', () => {
    zoom.hidden = true;
    canvas.hidden = true;
    unavailable.hidden = false;
  });
  window.addEventListener('resize', updateZoom);
  zoom.addEventListener('click', () => setZoom(!canvas.classList.contains('full')));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}
