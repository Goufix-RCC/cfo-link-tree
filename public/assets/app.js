const USER_INFO_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyIrVLRCfPDbMQoarbGn1PEryTTqoHH-O8jKr5sJrQNBlXx4U1K2oBm2dGsAglj_QiToQ/exec';
const LINKS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzEUJ0_ICPM84MT3HUPJqP0u1acK86cc2ImVGokJ4DAVp5h4Q_CPfyvvAj2a6lnVhs/exec';
const THEME_STORAGE_KEY = 'cfo-theme';
const ASSET_BASE_URL = 'https://cfo-link-tree.goufix.dev/assets';

function appendStylesheet(href, options = {}) {
  const link = document.createElement('link');
  link.rel = options.rel || 'stylesheet';
  link.href = href;

  if (options.crossOrigin) {
    link.crossOrigin = options.crossOrigin;
  }

  document.head.append(link);
}

function preserveDocumentTitle(text) {
  const titleElement = document.querySelector('title') || document.createElement('title');
  titleElement.textContent = text;
  document.head.append(titleElement);
}

function renderDocument() {
  document.documentElement.lang = 'pt-BR';
  preserveDocumentTitle('CFO | Links Úteis');

  const themeColor = document.createElement('meta');
  themeColor.name = 'theme-color';
  themeColor.content = '#082f22';
  document.head.append(themeColor);

  appendStylesheet('https://fonts.googleapis.com', { rel: 'preconnect' });
  appendStylesheet('https://fonts.gstatic.com', { rel: 'preconnect', crossOrigin: 'anonymous' });
  appendStylesheet('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Poppins:wght@400;500;600;700&display=swap');
  appendStylesheet('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css');
  appendStylesheet(`${ASSET_BASE_URL}/styles.css`);

  document.body.innerHTML = `
    <div class="page-glow" aria-hidden="true"></div>

    <div class="page-shell">
      <header class="site-header">
        <a class="brand" href="/forum" aria-label="Voltar ao fórum do CFO">
          <img
            src="https://i.imgur.com/7Q1KoaM.png"
            alt="Brasão do Centro de Formação de Oficiais"
            referrerpolicy="no-referrer"
          />
          <span>
            <strong>CFO</strong>
            <small>Links úteis</small>
          </span>
        </a>

        <div class="header-actions">
          <button id="theme-toggle" class="theme-toggle" type="button" aria-label="Ativar tema escuro" aria-pressed="false">
            <svg class="theme-icon theme-icon-moon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z"></path>
            </svg>
            <svg class="theme-icon theme-icon-sun" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4"></circle>
              <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"></path>
            </svg>
          </button>

          <div class="mini-profile">
            <span>
              <strong id="profile-username">Carregando...</strong>
              <small id="profile-role">IDENTIFICANDO</small>
            </span>
            <img
              id="profile-avatar"
              src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=Visitante&direction=3&head_direction=3&gesture=sml&size=m&headonly=1"
              alt="Avatar do usuário logado"
              referrerpolicy="no-referrer"
            />
          </div>
        </div>
      </header>

      <main>
        <section class="welcome" aria-labelledby="page-title">
          <div class="welcome-avatar">
            <img
              id="identity-avatar"
              src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=Visitante&direction=2&head_direction=2&gesture=sml&size=l"
              alt="Avatar Habbo do usuário"
              referrerpolicy="no-referrer"
            />
          </div>

          <div class="welcome-copy">
            <p>Olá, <strong id="identity-username">visitante</strong></p>
            <h1 id="page-title">Onde você quer ir?</h1>
            <strong id="identity-role" hidden>CFO</strong>
          </div>
        </section>

        <section class="directory" aria-label="Links disponíveis">
          <label class="search-box" for="link-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7"></circle>
              <path d="m20 20-4-4"></path>
            </svg>
            <input id="link-search" type="search" placeholder="Encontrar um link..." autocomplete="off" disabled />
          </label>

          <div id="loading-state" class="message-card" role="status" aria-live="polite">
            <span class="loader" aria-hidden="true"></span>
            <div>
              <strong>Buscando seus links...</strong>
              <p>Isso leva só um instante.</p>
            </div>
          </div>

          <div id="error-state" class="message-card error-message" role="alert" hidden>
            <span class="message-symbol" aria-hidden="true">!</span>
            <div>
              <strong id="error-title">Não foi possível carregar</strong>
              <p id="error-message">Tente novamente em alguns instantes.</p>
              <button id="retry-button" type="button">Tentar novamente</button>
            </div>
          </div>

          <div id="empty-state" class="message-card" hidden>
            <span class="message-symbol" aria-hidden="true">0</span>
            <div>
              <strong>Nenhum link por aqui ainda</strong>
              <p>Não há atalhos ativos para o seu cargo.</p>
            </div>
          </div>

          <div id="groups-container" class="groups-container" aria-live="polite"></div>
          <p id="no-results" class="no-results" hidden>Nenhum link encontrado.</p>
        </section>
      </main>

      <footer>
        <span>© 2026 DIREITOS RESERVADOS À SUBCOMPANHIA</span>
        <span>DESENVOLVIDO POR <a href="https://wa.me/5541991524262" target="_blank" rel="noreferrer">GOUFIX</a></span>
      </footer>
    </div>
  `;
}

renderDocument();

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
    database: 'fa-solid fa-database',
    documento: 'fa-solid fa-file-lines',
    formulário: 'fa-solid fa-pen-to-square',
    planilha: 'fa-solid fa-table-cells',
    sistema: 'fa-solid fa-display',
    fórum: 'fa-solid fa-comments',
    link: 'fa-solid fa-link',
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
  const fontAwesomeClasses = namedIcons[iconName] || normalizeFontAwesomeClasses(iconName);

  if (fontAwesomeClasses) {
    const fontAwesomeIcon = document.createElement('i');
    fontAwesomeIcon.className = fontAwesomeClasses;
    fontAwesomeIcon.setAttribute('aria-hidden', 'true');
    icon.append(fontAwesomeIcon);
    return icon;
  }

  if (link.icone) {
    icon.textContent = link.icone.slice(0, 2);
    return icon;
  }

  const defaultIcon = document.createElement('i');
  defaultIcon.className = 'fa-solid fa-arrow-up-right-from-square';
  defaultIcon.setAttribute('aria-hidden', 'true');
  icon.append(defaultIcon);
  return icon;
}

function normalizeFontAwesomeClasses(value) {
  const classes = value.split(/\s+/).filter((className) => /^fa[\w-]+$/.test(className));
  const iconClass = classes.find((className) => className.startsWith('fa-') && ![
    'fa-solid',
    'fa-regular',
    'fa-brands',
    'fa-classic',
  ].includes(className));

  if (!iconClass) {
    return '';
  }

  const hasStyle = classes.some((className) => ['fa-solid', 'fa-regular', 'fa-brands'].includes(className));
  return hasStyle ? classes.join(' ') : `fa-solid ${classes.join(' ')}`;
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
