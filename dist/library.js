const libraryDialog = $('library-dialog');
const libraryList = $('library-list');
const catalogByName = new Map(philosophyCatalog.map(entry => [entry.name, entry]));
const libraryLinks = new Map(philosophyCatalog.map(entry => [entry.name, []]));
for (const connection of philosophyConnections) {
  for (const name of [connection.a, connection.b, connection.result].filter(Boolean)) {
    libraryLinks.get(name).push(connection);
  }
}
let selectedLibraryEntry;
let libraryMatches = [];

const mapConcept = name => data.concepts.find(item => normalize(item.name) === normalize(name));
const connectionNames = connection => [connection.a, connection.b, connection.result].filter(Boolean);
function mapHasConnection(connection) {
  const [a, b, result] = connectionNames(connection).map(name => mapConcept(name)?.id);
  return Boolean(a && b && data.relations.some(relation =>
    relation.type === connection.type && relation.result === result &&
    [relation.a, relation.b].includes(a) && [relation.a, relation.b].includes(b)
  ));
}

function addLibraryConcept(name) {
  const existing = mapConcept(name);
  if (existing) return existing.id;
  const entry = catalogByName.get(name);
  const angle = data.concepts.length * 2.39996;
  const id = unique();
  data.concepts.push({ ...entry, id, x: .5 + .34 * Math.cos(angle), y: .5 + .34 * Math.sin(angle) });
  return id;
}

function refreshAfterImport(message) {
  save();
  render();
  renderLibraryList();
  renderLibraryDetail();
  $('library-status').textContent = message;
}

function libraryButton(text, action, className = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.className = className;
  button.onclick = action;
  return button;
}

function renderLibraryList() {
  const query = normalize($('library-search').value);
  const category = $('library-category').value;
  libraryMatches = philosophyCatalog.filter(entry =>
    (!category || entry.category === category) &&
    query.split(' ').every(word => normalize(entry.name + ' ' + entry.detail + ' ' + entry.category + ' ' + entry.associated).includes(word))
  );
  if (!libraryMatches.some(entry => entry.name === selectedLibraryEntry)) {
    selectedLibraryEntry = libraryMatches[0]?.name;
  }
  $('library-count').textContent = libraryMatches.length + ' of ' + philosophyCatalog.length + ' concepts';
  libraryList.replaceChildren(...libraryMatches.map(entry => {
    const button = libraryButton(entry.name, () => selectLibraryEntry(entry.name), 'library-row');
    const category = document.createElement('small');
    category.textContent = entry.category;
    button.append(category);
    button.setAttribute('aria-pressed', String(entry.name === selectedLibraryEntry));
    return button;
  }));
}

function selectLibraryEntry(name, fromConnection = false) {
  selectedLibraryEntry = name;
  if (fromConnection && !libraryMatches.some(entry => entry.name === name)) {
    $('library-search').value = '';
    $('library-category').value = '';
    renderLibraryList();
  }
  for (const [index, button] of Array.from(libraryList.children).entries()) {
    button.setAttribute('aria-pressed', String(libraryMatches[index].name === name));
  }
  $('library-status').textContent = '';
  renderLibraryDetail();
  if (fromConnection) $('library-detail').querySelector('h3').focus();
}

function renderLibraryDetail() {
  const detail = $('library-detail');
  detail.replaceChildren();
  const entry = catalogByName.get(selectedLibraryEntry);
  if (!entry) {
    detail.textContent = 'No concepts match your search.';
    return;
  }
  const category = document.createElement('p');
  category.className = 'eyebrow';
  category.textContent = entry.category;
  const heading = document.createElement('h3');
  heading.textContent = entry.name;
  heading.tabIndex = -1;
  const description = document.createElement('p');
  description.textContent = entry.detail;
  const associated = document.createElement('p');
  associated.className = 'attribution';
  associated.textContent = 'Associated philosophers and schools · ' + entry.associated;
  const exists = Boolean(mapConcept(entry.name));
  const addConcept = libraryButton(exists ? 'On your map' : 'Add concept to map', () => {
    addLibraryConcept(entry.name);
    refreshAfterImport(entry.name + ' added to your map.');
    $('library-detail').querySelector('h3').focus();
  });
  addConcept.disabled = exists;
  const linkHeading = document.createElement('h4');
  linkHeading.textContent = 'Relationships';
  const list = document.createElement('ul');
  for (const connection of libraryLinks.get(entry.name)) {
    const row = document.createElement('li');
    const kind = document.createElement('span');
    kind.className = 'library-kind';
    kind.textContent = type(connection.type).name;
    const title = document.createElement('div');
    title.className = 'library-endpoints';
    for (const [index, name] of connectionNames(connection).entries()) {
      if (index) title.append(connection.result ? (index === 1 ? ' + ' : ' → ') : ' · ');
      title.append(name === entry.name ? name : libraryButton(name, () => selectLibraryEntry(name, true), 'library-reference'));
    }
    const note = document.createElement('p');
    note.textContent = connection.note;
    const linked = mapHasConnection(connection);
    const missing = connectionNames(connection).some(name => !mapConcept(name));
    const add = libraryButton(linked ? 'On your map' : missing ? 'Add relationship and missing concepts' : 'Add relationship to map', () => {
      if (mapHasConnection(connection)) return;
      const [a, b, result] = connectionNames(connection).map(addLibraryConcept);
      data.relations.push({ id: unique(), a, b, result, type: connection.type, note: connection.note });
      refreshAfterImport('Relationship added to your map.');
      $('library-detail').querySelector('h3').focus();
    });
    add.disabled = linked;
    row.append(kind, title, note, add);
    list.append(row);
  }
  detail.append(category, heading, description, associated, addConcept, linkHeading, list);
}

$('library-category').append(...[...new Set(philosophyCatalog.map(entry => entry.category))]
  .map(category => new Option(category, category)));
function filterLibrary() {
  $('library-status').textContent = '';
  renderLibraryList();
  renderLibraryDetail();
}
$('library-search').addEventListener('input', filterLibrary);
$('library-category').addEventListener('change', filterLibrary);
$('open-library').onclick = () => {
  filterLibrary();
  libraryDialog.showModal();
  $('library-search').focus();
};
