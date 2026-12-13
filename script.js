const year = document.getElementById('year');
year.textContent = new Date().getFullYear();

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const grid = document.getElementById('art-grid');
const dialog = document.querySelector('.art-dialog');
const dialogTitle = dialog.querySelector('h3');
const dialogMedium = dialog.querySelector('.dialog-medium');
const dialogDescription = dialog.querySelector('.dialog-description');
const dialogImage = dialog.querySelector('.dialog-image');

function makeArtworkCard(item, index) {
  const card = document.createElement('button');
  card.className = 'art-card';
  card.dataset.category = (item.category || 'Other').toLowerCase();
  card.dataset.title = item.title || 'Untitled';
  card.dataset.medium = item.medium || '';
  card.dataset.year = item.year || '';
  card.dataset.description = item.description || '';

  const image = document.createElement('div');
  image.className = `art-image placeholder p-${['one','two','three','four','five','six'][index % 6]}`;
  if (item.image) {
    image.classList.remove('placeholder');
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.title ? `${item.title}, artwork by Taylor Invie` : 'Artwork by Taylor Invie';
    image.appendChild(img);
  } else {
    const label = document.createElement('span');
    label.className = 'placeholder-label';
    label.innerHTML = 'ADD ARTWORK IMAGE<br><small>Upload in your portfolio editor</small>';
    image.appendChild(label);
  }
  const number = document.createElement('span');
  number.className = 'art-number';
  number.textContent = String(index + 1).padStart(2, '0');
  image.appendChild(number);

  const meta = document.createElement('span');
  meta.className = 'art-meta';
  const title = document.createElement('strong');
  title.textContent = item.title || 'Untitled';
  const details = document.createElement('small');
  details.textContent = `${item.category || 'Artwork'} · ${item.year || ''}`;
  meta.append(title, details);
  card.append(image, meta);

  card.addEventListener('click', () => {
    dialogTitle.textContent = item.title || 'Untitled';
    dialogMedium.textContent = `${item.medium || ''}${item.year ? ' · ' + item.year : ''}`;
    dialogDescription.textContent = item.description || '';
    dialogImage.className = `dialog-image p-${['one','two','three','four','five','six'][index % 6]}`;
    dialogImage.replaceChildren();
    if (item.image) {
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.title || 'Artwork';
      img.className = 'dialog-upload-image';
      img.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;background:#10141b';
      dialogImage.appendChild(img);
    }
    dialog.showModal();
  });
  return card;
}

async function loadPortfolio() {
  try {
    const [artResponse, siteResponse] = await Promise.all([
      fetch('content/artworks.json'),
      fetch('data/site.json')
    ]);
    if (!artResponse.ok || !siteResponse.ok) throw new Error('Portfolio content could not be loaded');
    const artworks = await artResponse.json();
    const site = await siteResponse.json();

    if (Array.isArray(artworks)) {
      grid.replaceChildren(...artworks.map(makeArtworkCard));
      const filters = document.querySelectorAll('.filter');
      const count = document.querySelector('.filter[data-filter="all"] span');
      if (count) count.textContent = String(artworks.length).padStart(2, '0');
      filters.forEach(filter => filter.addEventListener('click', () => {
        filters.forEach(item => item.classList.remove('active'));
        filter.classList.add('active');
        const selected = filter.dataset.filter;
        grid.querySelectorAll('.art-card').forEach(card => {
          card.hidden = selected !== 'all' && card.dataset.category !== selected;
        });
      }));
    }

    if (site.artist_name) document.title = `${site.brand || 'INVIE'} — ${site.artist_name}, Artist`;
    const intro = document.querySelector('.hero-copy');
    if (intro && site.intro) intro.textContent = site.intro;
    const lead = document.querySelector('.about-lead');
    if (lead && site.about_lead) lead.textContent = site.about_lead;
    const paragraphs = document.querySelectorAll('.about-copy p:not(.about-lead)');
    if (paragraphs.length && site.artist_statement) paragraphs[0].textContent = site.artist_statement;
    const emailLink = document.querySelector('.email-link');
    const emailNote = document.querySelector('.contact-detail small');
    if (emailLink && site.contact_email) {
      emailLink.href = `mailto:${site.contact_email}`;
      emailLink.innerHTML = `${site.contact_email} <span>↗</span>`;
      if (emailNote) emailNote.textContent = 'For artwork inquiries and collaborations.';
    }
    if (site.hero_image) {
      const target = document.getElementById('hero-art-inner');
      target.classList.add('has-upload');
      target.replaceChildren();
      const img = document.createElement('img');
      img.src = site.hero_image;
      img.alt = 'Featured artwork by Taylor Invie';
      img.className = 'hero-upload-image';
      target.appendChild(img);
    }
    if (site.about_image) {
      const target = document.getElementById('about-image-art');
      target.classList.add('has-upload');
      target.replaceChildren();
      const img = document.createElement('img');
      img.src = site.about_image;
      img.alt = 'Artist studio or process photograph';
      img.className = 'about-upload-image';
      target.appendChild(img);
    }
  } catch (error) {
    grid.innerHTML = '<p class="portfolio-note">Portfolio content is being prepared. Please check back soon.</p>';
    console.error(error);
  }
}
loadPortfolio();

dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
