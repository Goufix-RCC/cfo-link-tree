const LINK_TREE_API = {
  sheetName: 'Links',
  headers: {
    cargo: 'Cargo',
    category: 'Categoria',
    title: 'Título',
    description: 'Descrição',
    url: 'URL',
    icon: 'Ícone',
    order: 'Ordem',
    active: 'Ativo',
  },
  hierarchy: [
    'Professor',
    'Avaliador',
    'Fiscalizador',
    'Estagiário',
    'Conselheiro',
    'Vice-Líder',
    'Líder',
  ],
  cargoTokens: {
    'Líder': 'a8f3c1d9e7',
    'Vice-Líder': 'b2e6f4a1c8',
    'Conselheiro': 'd7c9a3f5b1',
    'Estagiário': 'e4b8d2c6f9',
    'Fiscalizador': 'f1a7c3e9b5',
    'Avaliador': 'c6d2f8a4e1',
    'Professor': 'b9e3a7d1c5',
  },
};

function doGet(event) {
  try {
    const token = String(event && event.parameter && event.parameter.token || '').trim();
    const currentCargo = getCargoByToken(token);

    if (!currentCargo) {
      return createJsonResponse({
        success: false,
        error: 'Acesso não disponível.',
      });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LINK_TREE_API.sheetName);

    if (!sheet) {
      throw new Error('A aba "Links" não foi encontrada.');
    }

    const links = readAuthorizedLinks(sheet, currentCargo);

    return createJsonResponse({
      success: true,
      cargo: currentCargo,
      grupos: groupLinksByCargoAndCategory(links, currentCargo),
    });
  } catch (error) {
    console.error(error);

    return createJsonResponse({
      success: false,
      error: 'Não foi possível carregar os links.',
    });
  }
}

function getCargoByToken(token) {
  return Object.keys(LINK_TREE_API.cargoTokens).find((cargo) => (
    LINK_TREE_API.cargoTokens[cargo] === token
  )) || null;
}

function readAuthorizedLinks(sheet, currentCargo) {
  const values = sheet.getDataRange().getValues();

  if (values.length < 2) {
    return [];
  }

  const headerIndexes = getHeaderIndexes(values[0]);
  const currentCargoLevel = LINK_TREE_API.hierarchy.indexOf(currentCargo);

  return values.slice(1)
    .map((row) => ({
      cargo: String(row[headerIndexes.cargo] || '').trim(),
      categoria: String(row[headerIndexes.category] || 'Outros').trim() || 'Outros',
      titulo: String(row[headerIndexes.title] || '').trim(),
      descricao: String(row[headerIndexes.description] || '').trim(),
      url: String(row[headerIndexes.url] || '').trim(),
      icone: String(row[headerIndexes.icon] || '').trim(),
      ordem: Number(row[headerIndexes.order]) || 0,
      ativo: row[headerIndexes.active] === true,
    }))
    .filter((link) => {
      const linkCargoLevel = LINK_TREE_API.hierarchy.indexOf(link.cargo);

      return link.ativo
        && link.titulo
        && isValidHttpUrl(link.url)
        && linkCargoLevel >= 0
        && linkCargoLevel <= currentCargoLevel;
    });
}

function getHeaderIndexes(headerRow) {
  const indexes = {};

  Object.keys(LINK_TREE_API.headers).forEach((field) => {
    const header = LINK_TREE_API.headers[field];
    const index = headerRow.indexOf(header);

    if (index === -1) {
      throw new Error(`A coluna obrigatória "${header}" não foi encontrada.`);
    }

    indexes[field] = index;
  });

  return indexes;
}

function groupLinksByCargoAndCategory(links, currentCargo) {
  const currentCargoLevel = LINK_TREE_API.hierarchy.indexOf(currentCargo);
  const visibleCargos = LINK_TREE_API.hierarchy
    .slice(0, currentCargoLevel + 1)
    .reverse();

  return visibleCargos
    .map((cargo) => {
      const cargoLinks = links.filter((link) => link.cargo === cargo);
      const categoryNames = [...new Set(cargoLinks.map((link) => link.categoria))];
      const categorias = categoryNames.map((categoryName) => ({
        nome: categoryName,
        links: cargoLinks
          .filter((link) => link.categoria === categoryName)
          .sort((firstLink, secondLink) => (
            firstLink.ordem - secondLink.ordem
            || firstLink.titulo.localeCompare(secondLink.titulo, 'pt-BR')
          ))
          .map(({ ativo, ...link }) => link),
      }));

      return {
        cargo,
        destaque: cargo === currentCargo,
        categorias,
      };
    })
    .filter((group) => group.categorias.length > 0);
}

function isValidHttpUrl(value) {
  return /^https?:\/\/[^\s]+$/i.test(value);
}

function createJsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
