const USER_INFO_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyIrVLRCfPDbMQoarbGn1PEryTTqoHH-O8jKr5sJrQNBlXx4U1K2oBm2dGsAglj_QiToQ/exec';
const LINKS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzEUJ0_ICPM84MT3HUPJqP0u1acK86cc2ImVGokJ4DAVp5h4Q_CPfyvvAj2a6lnVhs/exec';
const THEME_STORAGE_KEY = 'cfo-theme';

const elements = {
  themeToggle: document.querySelector('#theme-toggle'),
  profileUsername: document.querySelector('#profile-username'),
  profileRole: document.querySelector('#profile-role'),
  profileAvatar: document.querySelector('#profile-avatar'),
  identityUsername: document.querySelector('#identity-username'),
  identityRole: document.querySelector('#identity-role'),
  identityAvatar: document.querySelector('#identity-avatar'),
  searchInput: document.querySelector('#link-search'),
  loadingState: document.querySelector('#loading-state'),
  errorState: document.querySelector('#error-state'),
  errorTitle: document.querySelector('#error-title'),
  errorMessage: document.querySelector('#error-message'),
  retryButton: document.querySelector('#retry-button'),
  emptyState: document.querySelector('#empty-state'),
  groupsContainer: document.querySelector('#groups-container'),
  noResults: document.querySelector('#no-results'),
};

const state = {
  groups: [],
  currentCargo: '',
};

class UserFacingError extends Error {
  constructor(title, message) {
    super(message);
    this.name = 'UserFacingError';
    this.title = title;
  }
}

async function getUsernameFromForum() {
  try {
    const response = await fetch('/forum', { cache: 'no-store' });

    if (!response.ok) {
      return null;
    }

    const html = await response.text();
    const usernameMatch = /_userdata\["username"\]\s*=\s*"([^"]+)"/.exec(html);
    const username = usernameMatch && usernameMatch[1] ? usernameMatch[1].trim() : '';

    return username && username !== 'Convidado' ? username : null;
  } catch {
    return null;
  }
}

async function fetchJson(url) {
  const response = await fetch(url, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`A requisição falhou com status ${response.status}.`);
  }

  return response.json();
}

async function getUserInfo(username) {
  const url = new URL(USER_INFO_ENDPOINT);
  url.searchParams.set('nick', username);

  const data = await fetchJson(url);

  if (!data.success || !data.token || !data.cargo) {
    throw new UserFacingError(
      'Perfil sem acesso',
      'Seu usuário não possui um cargo habilitado na central de links.',
    );
  }

  return data;
}

async function getAuthorizedLinks(token) {
  const url = new URL(LINKS_ENDPOINT);
  url.searchParams.set('token', token);

  const data = await fetchJson(url);

  if (!data.success) {
    throw new UserFacingError(
      'Acesso não disponível',
      'Não foi possível validar as permissões do seu cargo.',
    );
  }

  return data;
}

function getAvatarUrl(username, options = {}) {
  const parameters = new URLSearchParams({
    user: username,
    direction: String(options.direction || 3),
    head_direction: String(options.headDirection || 3),
    gesture: 'sml',
    size: options.size || 'm',
  });

  if (options.headOnly) {
    parameters.set('headonly', '1');
  }

  return `https://www.habbo.com.br/habbo-imaging/avatarimage?${parameters.toString()}`;
}

function updateIdentity(username, cargo) {
  elements.profileUsername.textContent = username;
  elements.profileRole.textContent = cargo.toUpperCase();
  elements.identityUsername.textContent = username;
  elements.identityRole.textContent = cargo;
  elements.profileAvatar.src = getAvatarUrl(username, { headOnly: true });
  elements.identityAvatar.src = getAvatarUrl(username, {
    direction: 2,
    headDirection: 2,
    size: 'l',
  });
}

function setView(view) {
  elements.loadingState.hidden = view !== 'loading';
  elements.errorState.hidden = view !== 'error';
  elements.emptyState.hidden = view !== 'empty';
  elements.groupsContainer.hidden = view !== 'content';
  elements.noResults.hidden = true;
}

function showError(error) {
  const isExpectedError = error instanceof UserFacingError;

  elements.errorTitle.textContent = isExpectedError ? error.title : 'Não foi possível carregar';
  elements.errorMessage.textContent = isExpectedError
    ? error.message
    : 'Ocorreu uma falha ao consultar os dados. Tente novamente em alguns instantes.';
  setView('error');
}

function createSvg(pathData) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  const path = document.createElementNS(namespace, 'path');

  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', pathData);
  svg.append(path);

  return svg;
}

function isImageUrl(value) {
  return /^https?:\/\/[^\s]+$/i.test(value);
}

function createLinkIcon(link) {
  const icon = document.createElement('span');
  const namedIcons = {
    database: 'M4 6c0 1.66 3.58 3 8 3s8-1.34 8-3-3.58-3-8-3-8 1.34-8 3Zm0 0v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6',
    documento: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 13h8M8 17h8',
    formulário: 'M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4M9 15l11-11 2 2-11 11-4 1Z',
    planilha: 'M4 3h16v18H4ZM4 9h16M10 9v12M4 15h16',
    sistema: 'M4 5h16v12H4ZM8 21h8M12 17v4',
    fórum: 'M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z',
    link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  };
  icon.className = 'link-icon';

  if (isImageUrl(link.icone)) {
    const image = document.createElement('img');
    image.src = link.icone;
    image.alt = '';
    image.loading = 'lazy';
    image.referrerPolicy = 'no-referrer';
    icon.append(image);
    return icon;
  }

  const iconName = String(link.icone || '').toLocaleLowerCase('pt-BR');

  if (namedIcons[iconName]) {
    icon.append(createSvg(namedIcons[iconName]));
    return icon;
  }

  if (link.icone) {
    icon.textContent = link.icone.slice(0, 2);
    return icon;
  }

  icon.append(createSvg('M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5'));
  return icon;
}

function createLinkCard(link, searchText) {
  const searchableContent = `${link.titulo} ${link.descricao} ${link.categoria}`.toLocaleLowerCase('pt-BR');

  if (searchText && !searchableContent.includes(searchText)) {
    return null;
  }

  const card = document.createElement('a');
  const copy = document.createElement('span');
  const title = document.createElement('strong');
  const description = document.createElement('span');

  card.className = 'link-card';
  card.href = link.url;
  card.target = '_blank';
  card.rel = 'noopener noreferrer';
  card.append(createLinkIcon(link));

  copy.className = 'link-copy';
  title.textContent = link.titulo;
  description.textContent = link.descricao || getLinkHostname(link.url);
  copy.append(title, description);
  card.append(copy);
  card.append(createSvg('M7 17 17 7M7 7h10v10'));
  card.lastElementChild.classList.add('link-arrow');

  return card;
}

function getLinkHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Abrir atalho';
  }
}

function createCategory(category, searchText) {
  const cards = category.links
    .map((link) => createLinkCard({ ...link, categoria: category.nome }, searchText))
    .filter(Boolean);

  if (cards.length === 0) {
    return null;
  }

  const section = document.createElement('section');
  const heading = document.createElement('h4');
  const grid = document.createElement('div');

  section.className = 'category-section';
  heading.className = 'category-heading';
  heading.textContent = category.nome;
  grid.className = 'links-grid';
  grid.append(...cards);
  section.append(heading, grid);

  return section;
}

function countGroupLinks(group) {
  return group.categorias.reduce((total, category) => total + category.links.length, 0);
}

function createCargoGroup(group, groupIndex, searchText) {
  const categories = group.categorias
    .map((category) => createCategory(category, searchText))
    .filter(Boolean);

  if (categories.length === 0) {
    return null;
  }

  const details = document.createElement('details');
  const summary = document.createElement('summary');
  const index = document.createElement('span');
  const heading = document.createElement('span');
  const label = document.createElement('small');
  const title = document.createElement('strong');
  const count = document.createElement('span');
  const content = document.createElement('div');

  details.className = `cargo-group${group.destaque ? ' current' : ''}`;
  const hasCurrentCargoGroup = state.groups.some((candidate) => candidate.destaque);
  details.open = group.destaque || (!hasCurrentCargoGroup && groupIndex === 0) || Boolean(searchText);
  index.className = 'cargo-index';
  index.textContent = String(groupIndex + 1).padStart(2, '0');
  heading.className = 'group-heading';
  label.textContent = group.destaque ? 'Seu cargo' : 'Acesso herdado';
  title.className = 'group-title';
  title.textContent = group.cargo;
  heading.append(label, title);
  count.className = 'group-count';
  count.textContent = `${countGroupLinks(group)} ${countGroupLinks(group) === 1 ? 'link' : 'links'}`;
  summary.append(index, heading, count, createSvg('m6 9 6 6 6-6'));
  summary.lastElementChild.classList.add('group-chevron');
  content.className = 'group-content';
  content.append(...categories);
  details.append(summary, content);

  return details;
}

function renderGroups(searchValue = '') {
  const searchText = searchValue.trim().toLocaleLowerCase('pt-BR');
  const renderedGroups = state.groups
    .map((group, groupIndex) => createCargoGroup(group, groupIndex, searchText))
    .filter(Boolean);

  elements.groupsContainer.replaceChildren(...renderedGroups);
  elements.noResults.hidden = !searchText || renderedGroups.length > 0;
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.body.classList.toggle('theme-dark', isDark);
  elements.themeToggle.setAttribute('aria-pressed', String(isDark));
  elements.themeToggle.setAttribute('aria-label', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
}

function getInitialTheme() {
  const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);

  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains('theme-dark') ? 'light' : 'dark';
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
}

async function loadApplication() {
  setView('loading');
  elements.searchInput.disabled = true;

  try {
    const username = await getUsernameFromForum();

    if (!username) {
      throw new UserFacingError(
        'Sessão não identificada',
        'Entre no fórum com sua conta e atualize esta página para acessar os atalhos.',
      );
    }

    const userInfo = await getUserInfo(username);
    updateIdentity(userInfo.nick || username, userInfo.cargo);

    const linksData = await getAuthorizedLinks(userInfo.token);
    state.groups = Array.isArray(linksData.grupos) ? linksData.grupos : [];
    state.currentCargo = linksData.cargo || userInfo.cargo;

    if (state.groups.length === 0) {
      setView('empty');
      return;
    }

    renderGroups();
    elements.searchInput.disabled = false;
    setView('content');
  } catch (error) {
    console.error(error);
    showError(error);
  }
}

elements.themeToggle.addEventListener('click', toggleTheme);
elements.retryButton.addEventListener('click', loadApplication);
elements.searchInput.addEventListener('input', (event) => renderGroups(event.target.value));
document.addEventListener('keydown', (event) => {
  const target = event.target;
  const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

  if (event.key === '/' && !isTyping && !elements.searchInput.disabled) {
    event.preventDefault();
    elements.searchInput.focus();
  }
});

applyTheme(getInitialTheme());
loadApplication();
