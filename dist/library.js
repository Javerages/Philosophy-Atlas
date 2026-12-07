const libraryDialog = $('library-dialog');
const libraryList = $('library-list');
const catalogByName = new Map(philosophyCatalog.map(entry => [entry.name, entry]));
function libraryEntries() {
  return new Map([...catalogByName, ...(personalMap.archivedConcepts ?? []).map(entry => [entry.name, entry])]);
}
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
  const entry = libraryEntries().get(name);
  const angle = data.concepts.length * 2.39996;
  const id = unique();
  data.concepts.push({ ...entry, id, x: .5 + .34 * Math.cos(angle), y: .5 + .34 * Math.sin(angle) });
  return id;
}

function importLibraryConnection(connection) {
  if (mapHasConnection(connection)) return;
  const [a, b, result] = connectionNames(connection).map(addLibraryConcept);
  data.relations.push({ id: unique(), a, b, result, type: connection.type, note: connection.note });
}

function importLibraryNeighborhood(connections) {
  const previousConcepts = data.concepts.length;
  const previousRelations = data.relations.length;
  connections.forEach(importLibraryConnection);
  const conceptsAdded = data.concepts.length - previousConcepts;
  const relationsAdded = data.relations.length - previousRelations;
  return 'Added ' + conceptsAdded + (conceptsAdded === 1 ? ' concept' : ' concepts') +
    ' and ' + relationsAdded + (relationsAdded === 1 ? ' relationship.' : ' relationships.');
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
  const entries = [...libraryEntries().values()];
  const query = normalize($('library-search').value);
  const categorySelect = $('library-category');
  const categories = [...new Set(entries.map(entry => entry.category || 'Uncategorized'))].sort();
  options(categorySelect, categories.map(name => ({ id: name, name })), 'All categories');
  const category = categorySelect.value;
  libraryMatches = entries.filter(entry =>
    (!category || (entry.category || 'Uncategorized') === category) &&
    query.split(' ').every(word => normalize([entry.name, entry.detail, entry.category, entry.associated].join(' ')).includes(word))
  );
  if (!libraryMatches.some(entry => entry.name === selectedLibraryEntry)) {
    selectedLibraryEntry = libraryMatches[0]?.name;
  }
  $('library-count').textContent = libraryMatches.length + ' of ' + entries.length + ' concepts';
  libraryList.replaceChildren(...libraryMatches.map(entry => {
    const button = libraryButton(entry.name, () => selectLibraryEntry(entry.name), 'library-row');
    const category = document.createElement('small');
    category.textContent = entry.category || 'Uncategorized';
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
  const entry = libraryEntries().get(selectedLibraryEntry);
  if (!entry) {
    detail.textContent = 'No concepts match your search.';
    return;
  }
  const category = document.createElement('p');
  category.className = 'eyebrow';
  category.textContent = entry.category || 'Concept';
  const heading = document.createElement('h3');
  heading.textContent = entry.name;
  heading.tabIndex = -1;
  const description = document.createElement('p');
  description.textContent = entry.detail || 'No description yet.';
  const associated = document.createElement('p');
  associated.className = 'attribution';
  associated.hidden = !entry.associated;
  associated.textContent = entry.associated ? 'Associated philosophers and schools · ' + entry.associated : '';
  const exists = Boolean(mapConcept(entry.name));
  const addConcept = libraryButton(exists ? 'On your map' : 'Add concept to map', () => {
    addLibraryConcept(entry.name);
    refreshAfterImport(entry.name + ' added to your map.');
    $('library-detail').querySelector('h3').focus();
  });
  addConcept.disabled = exists;
  const linkHeading = document.createElement('h4');
  linkHeading.textContent = 'Relationships';
  const connections = libraryLinks.get(entry.name) ?? [];
  const addAll = libraryButton('Add all related concepts to map', () => {
    refreshAfterImport(importLibraryNeighborhood(connections));
    $('library-detail').querySelector('h3').focus();
  });
  addAll.disabled = connections.every(mapHasConnection);
  const list = document.createElement('ul');
  for (const connection of connections) {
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
      importLibraryConnection(connection);
      refreshAfterImport('Relationship added to your map.');
      $('library-detail').querySelector('h3').focus();
    });
    add.disabled = linked;
    row.append(kind, title, note, add);
    list.append(row);
  }
  detail.append(category, heading, description, associated, addConcept);
  if (connections.length) detail.append(linkHeading, addAll, list);
}

function renderRelatedConcepts() {
  const current = concept(activeConcept);
  const entry = philosophyCatalog.find(item => normalize(item.name) === normalize(current.name));
  const connections = libraryLinks.get(entry?.name) ?? [];
  const neighbors = new Map();
  function include(name, kind) {
    const key = normalize(name);
    if (key === normalize(current.name)) return;
    if (!neighbors.has(key)) neighbors.set(key, { name: mapConcept(name)?.name ?? name, types: new Set() });
    neighbors.get(key).types.add(type(kind).name);
  }
  for (const link of connections) {
    for (const name of connectionNames(link)) include(name, link.type);
  }
  for (const link of data.relations) {
    const ids = [link.a, link.b, link.result].filter(Boolean);
    if (ids.includes(current.id)) {
      for (const id of ids) include(concept(id).name, link.type);
    }
  }
  const list = $('detail-related-list');
  list.replaceChildren();
  for (const { name, types } of [...neighbors.values()].sort((a, b) => a.name.localeCompare(b.name))) {
    const row = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = name;
    const description = document.createElement('small');
    description.textContent = [...types].join(' · ') + (mapConcept(name) ? ' · On map' : '');
    row.append(label, description);
    list.append(row);
  }
  $('detail-related-empty').hidden = neighbors.size > 0;
  const add = $('add-detail-related');
  add.hidden = !connections.length;
  add.disabled = connections.every(mapHasConnection);
  add.onclick = () => {
    const message = importLibraryNeighborhood(connections);
    save();
    render();
    renderRelatedConcepts();
    $('detail-related-status').textContent = message;
    $('show-detail-related').focus();
  };
}
$('show-detail-related').onclick = () => {
  const section = $('detail-related');
  const expanded = section.hidden;
  section.hidden = !expanded;
  $('show-detail-related').textContent = expanded ? 'Hide related concepts' : 'Show related concepts';
  $('show-detail-related').setAttribute('aria-expanded', String(expanded));
  if (expanded) renderRelatedConcepts();
};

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
