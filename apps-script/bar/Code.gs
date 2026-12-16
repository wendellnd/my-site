/**
 * Backend da planilha do /bar. Script vinculado à planilha (Extensões > Apps Script),
 * publicado como Web App. Passo a passo em apps-script/bar/README.md.
 *
 * GET  ?secret=...                       -> { data: { drinks, ingredientes, estoque } }
 * POST { secret, action, ... } (JSON)    -> { data } com as três abas já atualizadas
 * Erros voltam como { error } com status 200: Web App não define status HTTP.
 */

var HEADERS = {
  drinks: ['id', 'nome', 'destilado', 'copo', 'potencia', 'guarnicao', 'perfil', 'preparo', 'ativo', 'imagem'],
  ingredientes: ['drink_id', 'ordem', 'medida', 'ingrediente', 'item', 'opcional'],
  estoque: ['item', 'categoria', 'disponivel'],
};

function doGet(e) {
  if (!authorized_(e.parameter.secret)) return json_({ error: 'unauthorized' });
  return json_({ data: readAll_() });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ error: 'invalid json' });
  }
  if (!authorized_(body.secret)) return json_({ error: 'unauthorized' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ error: 'busy' });
  try {
    if (body.action === 'saveDrink') saveDrink_(body.drink);
    else if (body.action === 'deleteDrink') deleteDrink_(body.id);
    else if (body.action === 'setStock') setStock_(body.items);
    else return json_({ error: 'unknown action' });
    SpreadsheetApp.flush();
    return json_({ data: readAll_() });
  } catch (err) {
    return json_({ error: String((err && err.message) || err) });
  } finally {
    lock.releaseLock();
  }
}

function saveDrink_(d) {
  if (!d || !d.id || !d.nome) throw new Error('drink inválido');
  var drinks = readTable_('drinks');
  var row = {};
  HEADERS.drinks.forEach(function (k) { row[k] = d[k]; });
  var idx = drinks.map(function (r) { return String(r.id); }).indexOf(d.id);
  if (idx >= 0) drinks[idx] = row;
  else drinks.push(row);
  writeTable_('drinks', drinks);

  var ings = readTable_('ingredientes').filter(function (r) { return String(r.drink_id) !== d.id; });
  (d.ingredientes || []).forEach(function (i, n) {
    ings.push({ drink_id: d.id, ordem: n + 1, medida: i.medida, ingrediente: i.ingrediente, item: i.item, opcional: i.opcional === true });
  });
  writeTable_('ingredientes', ings);
}

function deleteDrink_(id) {
  writeTable_('drinks', readTable_('drinks').filter(function (r) { return String(r.id) !== id; }));
  writeTable_('ingredientes', readTable_('ingredientes').filter(function (r) { return String(r.drink_id) !== id; }));
}

function setStock_(items) {
  var rows = readTable_('estoque');
  (items || []).forEach(function (it) {
    var row = { item: it.item, categoria: it.categoria, disponivel: it.disponivel !== false };
    var i = rows.map(function (r) { return String(r.item); }).indexOf(it.item);
    if (i >= 0) rows[i] = row;
    else rows.push(row);
  });
  writeTable_('estoque', rows);
}

function readAll_() {
  return { drinks: readTable_('drinks'), ingredientes: readTable_('ingredientes'), estoque: readTable_('estoque') };
}

function sheet_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('aba "' + name + '" não existe: rode setup()');
  return sh;
}

function readTable_(name) {
  var values = sheet_(name).getDataRange().getValues();
  var head = values.shift().map(function (h) { return String(h).trim(); });
  return values
    .filter(function (r) { return String(r[0]).trim() !== ''; })
    .map(function (r) {
      var o = {};
      head.forEach(function (h, i) { if (h) o[h] = r[i]; });
      return o;
    });
}

// Tables are small, so every write rewrites the whole tab: simpler than
// tracking row numbers and safe under the script lock.
function writeTable_(name, rows) {
  var sh = sheet_(name);
  var head = HEADERS[name];
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, Math.max(sh.getLastColumn(), head.length)).clearContent();
  sh.getRange(1, 1, 1, head.length).setValues([head]);
  if (!rows.length) return;
  var values = rows.map(function (r) {
    return head.map(function (k) { return r[k] === undefined || r[k] === null ? '' : r[k]; });
  });
  // Plain text for medida, or Sheets turns "1/2" into a date.
  if (name === 'ingredientes') sh.getRange(2, head.indexOf('medida') + 1, values.length, 1).setNumberFormat('@');
  sh.getRange(2, 1, values.length, head.length).setValues(values);
}

function authorized_(secret) {
  var expected = PropertiesService.getScriptProperties().getProperty('BAR_SCRIPT_SECRET');
  return Boolean(expected) && secret === expected;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Rode uma vez pelo editor: cria as abas com cabeçalho, migra os 8 drinks de
 * exemplo se a aba drinks estiver vazia e gera o segredo (veja o log).
 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(HEADERS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });

  if (!readTable_('drinks').length) {
    var drinks = [];
    var ings = [];
    SEED.forEach(function (d) {
      drinks.push({ id: d[0], nome: d[1], destilado: d[2], copo: d[3], potencia: d[4], guarnicao: d[5], perfil: d[6], preparo: d[7], ativo: true });
      d[8].forEach(function (i, n) {
        ings.push({ drink_id: d[0], ordem: n + 1, medida: i[0], ingrediente: i[1], item: i[2], opcional: i[3] === true });
      });
    });
    writeTable_('drinks', drinks);
    writeTable_('ingredientes', ings);
  }

  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('BAR_SCRIPT_SECRET')) props.setProperty('BAR_SCRIPT_SECRET', Utilities.getUuid() + Utilities.getUuid());
  Logger.log('BAR_SCRIPT_SECRET = ' + props.getProperty('BAR_SCRIPT_SECRET'));
}

// [id, nome, destilado, copo, potencia, guarnicao, perfil, preparo, [[medida, ingrediente, item, opcional]]]
var SEED = [
  ['d1', 'Dark ’n’ Stormy', 'Rum', 'Highball', 2, 'Gomo ou fatia de limão', 'Picante e refrescante',
    'Encha o copo com gelo, adicione a ginger beer e finalize com o rum por cima.',
    [['60 ml', 'Goslings Rum', 'Rum escuro'], ['100 ml', 'ginger beer', 'Ginger beer'], ['20 ml', 'suco de limão fresco', 'Limão', true], ['10 ml', 'xarope de açúcar 2:1', 'Açúcar', true], ['2 dashes', 'bitter aromático', 'Bitter aromático', true]]],
  ['d2', 'Negroni', 'Gin', 'Old Fashioned', 4, 'Casca de laranja', 'Amargo e intenso',
    'Mexa tudo com gelo e coe sobre uma pedra grande de gelo.',
    [['30 ml', 'gin', 'Gin'], ['30 ml', 'Campari', 'Campari'], ['30 ml', 'vermute rosso', 'Vermute rosso']]],
  ['d3', 'Caipirinha', 'Cachaça', 'Double Old Fashioned', 3, 'Rodela de limão', 'Cítrico e refrescante',
    'Macere o limão com o açúcar, complete com gelo e a cachaça e misture.',
    [['60 ml', 'cachaça', 'Cachaça'], ['1', 'limão taiti em pedaços', 'Limão'], ['2 colheres', 'açúcar', 'Açúcar']]],
  ['d4', 'Gin Tônica', 'Gin', 'Highball', 2, 'Rodela de pepino', 'Amargo e refrescante',
    'Encha a taça de gelo, adicione o gin e complete com a tônica.',
    [['50 ml', 'gin', 'Gin'], ['150 ml', 'água tônica', 'Água tônica']]],
  ['d5', 'Moscow Mule', 'Vodka', 'Caneca de cobre', 2, 'Gomo de limão', 'Picante e refrescante',
    'Na caneca com gelo, junte vodka e limão e complete com ginger beer.',
    [['50 ml', 'vodka', 'Vodka'], ['15 ml', 'suco de limão', 'Limão'], ['120 ml', 'ginger beer', 'Ginger beer']]],
  ['d6', 'Margarita', 'Tequila', 'Taça cocktail', 4, 'Borda de sal', 'Cítrico e intenso',
    'Bata tudo na coqueteleira com gelo e coe na taça com borda de sal.',
    [['50 ml', 'tequila', 'Tequila'], ['25 ml', 'licor de laranja', 'Licor de laranja'], ['25 ml', 'suco de limão', 'Limão'], ['', 'sal para a borda', 'Sal', true]]],
  ['d7', 'Old Fashioned', 'Whisky', 'Old Fashioned', 5, 'Casca de laranja', 'Amargo e encorpado',
    'Mexa com gelo e coe sobre uma pedra grande. Torça a casca de laranja por cima.',
    [['60 ml', 'bourbon', 'Bourbon'], ['5 ml', 'xarope de açúcar', 'Açúcar'], ['2 dashes', 'bitter aromático', 'Bitter aromático']]],
  ['d8', 'Aperol Spritz', 'Licor/Aperitivo', 'Taça de vinho', 1, 'Rodela de laranja', 'Amargo e refrescante',
    'Na taça com gelo, junte espumante, Aperol e um toque de água com gás.',
    [['60 ml', 'Aperol', 'Aperol'], ['90 ml', 'espumante', 'Espumante'], ['30 ml', 'água com gás', 'Água com gás']]],
];
