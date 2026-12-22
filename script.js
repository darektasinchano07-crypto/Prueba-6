// Running head: the name appears once the cover has scrolled away.
const head = document.querySelector('.head');
new IntersectionObserver(([entry]) => head.classList.toggle('past-cover', !entry.isIntersecting))
  .observe(document.querySelector('.cover h1'));

// Index tabs: mark the chapter being read.
const tabs = [...document.querySelectorAll('.tabs a')];
const reading = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const tab = tabs.find((a) => a.hash === '#' + target.id);
    if (isIntersecting) tab?.setAttribute('aria-current', 'true');
    else tab?.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -55% 0px' });
document.querySelectorAll('.chapter').forEach((chapter) => reading.observe(chapter));

// Soft fades as each part of a chapter comes into view.
const parts = document.querySelectorAll('.chapter > *:not(.bill), .bill > *');
const fades = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('seen');
    fades.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px -8% 0px' });
parts.forEach((part) => { part.classList.add('fade'); fades.observe(part); });

// Contents page on phones.
const contents = document.querySelector('#contents');
document.querySelector('.head-open').addEventListener('click', () => contents.showModal());
contents.querySelector('.contents-close').addEventListener('click', () => contents.close());
contents.addEventListener('click', (event) => { if (event.target.closest('a')) contents.close(); });
matchMedia('(min-width: 1000px)').addEventListener('change', () => contents.close());

// Demonstration form: checks the fields and shows a message. It makes no network request and stores nothing.
const form = document.querySelector('form');
const done = document.querySelector('.done');
const checks = [
  [form.querySelector('#f-name'), () => 'Please enter a name.'],
  [form.querySelector('#f-email'), (field) => field.validity.valueMissing ? 'Please enter an email address.' : 'Please enter an email address in the form name@example.com.'],
];
const validate = ([field, message]) => {
  const ok = field.value.trim() !== '' && field.validity.valid;
  field.toggleAttribute('aria-invalid', false);
  if (!ok) field.setAttribute('aria-invalid', 'true');
  document.getElementById(field.getAttribute('aria-describedby')).textContent = ok ? '' : message(field);
  return ok;
};
form.noValidate = true;
checks.forEach((check) => check[0].addEventListener('input', () => { if (check[0].hasAttribute('aria-invalid')) validate(check); }));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const wrong = checks.filter((check) => !validate(check));
  if (wrong.length) { wrong[0][0].focus(); return; }
  form.reset();
  form.hidden = true;
  done.hidden = false;
  done.focus();
});
document.querySelector('.again').addEventListener('click', () => {
  done.hidden = true;
  form.hidden = false;
  checks[0][0].focus();
});
