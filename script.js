// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Close' : 'Menu';
}

menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

// Gallery filters
const buttons = document.querySelectorAll('.filters button');
const pieces = document.querySelectorAll('.gallery figure');

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    buttons.forEach((b) => b.setAttribute('aria-pressed', b === button));
    pieces.forEach((piece) => {
      piece.hidden = filter !== 'all' && piece.dataset.type !== filter;
    });
    document.querySelector('.empty').hidden = [...pieces].some((piece) => !piece.hidden);
  });
});

// Footer year
document.querySelector('#year').textContent = new Date().getFullYear();

// Your details. Fill these in once; the contact page and commission form use them.
const WHATSAPP_NUMBER = ''; // country code first, digits only, e.g. 2348012345678
const EMAIL = '';           // commission requests are sent here
const INSTAGRAM = '';       // handle without the @

// Contact page
const contacts = {
  whatsapp: [WHATSAPP_NUMBER, `+${WHATSAPP_NUMBER}`, `https://wa.me/${WHATSAPP_NUMBER}`],
  email: [EMAIL, EMAIL, `mailto:${EMAIL}`],
  instagram: [INSTAGRAM, `@${INSTAGRAM}`, `https://instagram.com/${INSTAGRAM}`],
};
document.querySelectorAll('[data-contact]').forEach((link) => {
  const [value, label, href] = contacts[link.dataset.contact];
  if (value) {
    link.textContent = label;
    link.href = href;
  }
});

// Commission form (pictures are delivered by formsubmit.co)
const form = document.querySelector('#commission');

if (form) {
  const fields = form.elements;
  const status = document.querySelector('#status');
  const files = form.querySelectorAll('input[type="file"]');
  const previews = document.querySelector('#previews');
  const MAX_BYTES = 10 * 1024 * 1024;

  if (EMAIL) form.action = `https://formsubmit.co/${EMAIL}`;
  fields._next.value = new URL('thank-you.html', location.href).href;

  if (new URLSearchParams(location.search).get('style') === 'colour' && fields.colours) {
    fields.colours.value = 'Custom colours';
  }

  // Tattoos have a placement instead of a frame size
  fields.type?.addEventListener('change', () => {
    const body = fields.type.value === 'Tattoo';
    document.querySelector('#frame-field').hidden = body;
    document.querySelector('#placement-field').hidden = !body;
    fields.frame_size.disabled = body;
    fields.placement.disabled = !body;
    fields.placement.required = body;
  });

  files.forEach((input) => input.addEventListener('change', () => {
    status.textContent = '';
    previews.replaceChildren(...[...files].filter((f) => f.files[0]?.type.startsWith('image/')).map((f) => {
      const img = new Image();
      img.src = URL.createObjectURL(f.files[0]);
      img.alt = `Selected picture: ${f.files[0].name}`;
      return img;
    }));
  }));

  form.addEventListener('submit', (e) => {
    const size = [...files].reduce((sum, f) => sum + (f.files[0]?.size || 0), 0);
    if (!EMAIL) {
      e.preventDefault();
      status.textContent = "Requests can't be sent yet. Please check back soon.";
    } else if (size > MAX_BYTES) {
      e.preventDefault();
      status.textContent = 'Your pictures are over 10MB together. Choose smaller ones.';
    }
  });
}
