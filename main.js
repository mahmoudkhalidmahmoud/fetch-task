// ...existing code...
/*
  Fetch recipes from dummyjson and render cards.
  Click a card to open a modal with instructions.
*/
const API = 'https://dummyjson.com/recipes';

const app = document.getElementById('app');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const modalMeta = document.getElementById('modalMeta');
const modalClose = document.getElementById('modalClose');

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

async function fetchRecipes() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.recipes ?? [];
  } catch (err) {
    console.error('Fetch error', err);
    return { error: err.message };
  }
}

function createCard(recipe) {
  const card = document.createElement('article');
  card.className = 'card';
  card.tabIndex = 0;

  const img = document.createElement('div');
  img.className = 'media';
  img.style.backgroundImage = recipe.thumbnail ? `url(${recipe.thumbnail})` : `linear-gradient(135deg,#0b2233,#09253b)`;
  card.appendChild(img);

  const content = document.createElement('div');
  content.className = 'content';

  const headline = document.createElement('div');
  headline.className = 'headline';

  const title = document.createElement('h3');
  title.className = 'title';
  title.textContent = recipe.title || 'Untitled';

  const rating = document.createElement('div');
  rating.className = 'rating';
  rating.textContent = recipe.rating ? `${recipe.rating.toFixed(1)}★` : '';

  headline.appendChild(title);
  headline.appendChild(rating);

  const meta = document.createElement('div');
  meta.className = 'meta row';
  meta.innerHTML = `<span class="stat">⏱ ${recipe.prepTime ?? recipe.cookingMinutes ?? 'N/A'} min</span>
                    <span class="stat">🍽 ${recipe.servings ?? '—'}</span>`;

  const ingContainer = document.createElement('div');
  ingContainer.className = 'ingredients';
  (recipe.ingredients || []).slice(0, 6).forEach(i => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = i;
    ingContainer.appendChild(chip);
  });

  const tags = document.createElement('div');
  tags.className = 'tags';
  (recipe.tags || []).slice(0, 4).forEach(t => {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = t;
    tags.appendChild(tag);
  });

  content.appendChild(headline);
  content.appendChild(meta);
  content.appendChild(ingContainer);
  if ((recipe.tags || []).length) content.appendChild(tags);

  // store full instructions on dataset for quick access
  card.dataset.title = recipe.title || '';
  card.dataset.instructions = (recipe.instructions || []).join('\n\n') || recipe.instructions || 'Instructions not available';
  card.dataset.meta = `${recipe.servings ? recipe.servings + ' servings • ' : ''}${recipe.prepTime ?? recipe.cookingMinutes ?? ''} min`;

  card.appendChild(content);

  card.addEventListener('click', () => openModal(card));
  card.addEventListener('keypress', (e) => { if (e.key === 'Enter') openModal(card); });

  return card;
}

function render(recipes) {
  app.innerHTML = '';
  if (!Array.isArray(recipes)) {
    app.innerHTML = `<div class="loader">Failed to load recipes. ${recipes.error ?? ''}</div>`;
    return;
  }
  if (!recipes.length) {
    app.innerHTML = `<div class="loader">No recipes found.</div>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  recipes.forEach(r => fragment.appendChild(createCard(r)));
  app.appendChild(fragment);
}

function openModal(card) {
  modalTitle.textContent = card.dataset.title;
  modalMeta.textContent = card.dataset.meta || '';
  modalBody.textContent = card.dataset.instructions;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

/* Init */
(async function init(){
  const data = await fetchRecipes();
  if (data.error) {
    render({ error: data.error });
    return;
  }
  render(data);
})();

