const LINK_TREE_SHEET_SETUP = {
  sheetName: 'Links',
  headers: ['Cargo', 'Categoria', 'Título', 'Descrição', 'URL', 'Ícone', 'Ordem', 'Ativo'],
  cargos: [
    'Líder',
    'Vice-Líder',
    'Conselheiro',
    'Estagiário',
    'Fiscalizador',
    'Avaliador',
    'Professor',
  ],
};

function criarEstruturaLinks() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(LINK_TREE_SHEET_SETUP.sheetName)
    || spreadsheet.insertSheet(LINK_TREE_SHEET_SETUP.sheetName);

  const headerRange = sheet.getRange(1, 1, 1, LINK_TREE_SHEET_SETUP.headers.length);
  headerRange
    .setValues([LINK_TREE_SHEET_SETUP.headers])
    .setBackground('#0b3d2c')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  const availableRows = Math.max(sheet.getMaxRows() - 1, 1);
  const cargoValidation = SpreadsheetApp.newDataValidation()
    .requireValueInList(LINK_TREE_SHEET_SETUP.cargos, true)
    .setAllowInvalid(false)
    .setHelpText('Selecione o cargo ao qual este link pertence.')
    .build();
  const activeValidation = SpreadsheetApp.newDataValidation()
    .requireCheckbox()
    .setAllowInvalid(false)
    .setHelpText('Marque para disponibilizar o link na API.')
    .build();

  sheet.getRange(2, 1, availableRows, 1).setDataValidation(cargoValidation);
  sheet.getRange(2, 7, availableRows, 1).setNumberFormat('0');
  sheet.getRange(2, 8, availableRows, 1).setDataValidation(activeValidation);
  sheet.getRange(1, 1, sheet.getMaxRows(), LINK_TREE_SHEET_SETUP.headers.length).setBorder(
    true,
    true,
    true,
    true,
    true,
    true,
    '#dbe4df',
    SpreadsheetApp.BorderStyle.SOLID,
  );

  sheet.setFrozenRows(1);
  sheet.setHiddenGridlines(true);
  sheet.setColumnWidth(1, 150);
  sheet.setColumnWidth(2, 170);
  sheet.setColumnWidth(3, 240);
  sheet.setColumnWidth(4, 360);
  sheet.setColumnWidth(5, 360);
  sheet.setColumnWidth(6, 180);
  sheet.setColumnWidth(7, 80);
  sheet.setColumnWidth(8, 80);

  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, sheet.getMaxRows(), LINK_TREE_SHEET_SETUP.headers.length).createFilter();
  }

  headerRange.setNotes([[
    'Cargo proprietário do link.',
    'Grupo visual do link, como Sistemas ou Documentos.',
    'Nome exibido no botão ou cartão.',
    'Texto curto explicando a finalidade do link.',
    'Endereço completo, começando com https://.',
    'Classe Font Awesome, como fa-solid fa-link, emoji ou URL de uma imagem.',
    'Ordem de exibição dentro do cargo e da categoria.',
    'Somente linhas marcadas serão retornadas pela API.',
  ]]);

  SpreadsheetApp.getUi().alert('A aba "Links" está pronta para uso.');
}
