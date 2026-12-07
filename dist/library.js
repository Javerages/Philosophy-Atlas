const libraryDialog = getElement('library-dialog');
const libraryList = getElement('library-list');
const catalogByName = new Map(
  philosophyCatalog.map((entry) => [entry.name, entry])
);
function libraryEntries() {
  return new Map([
    ...catalogByName,
    ...(personalMap.archivedConcepts ?? []).map((entry) => [entry.name, entry])
  ]);
}
const libraryLinks = new Map(
  philosophyCatalog.map((entry) => [entry.name, []])
);
for (const connection of philosophyConnections) {
  for (const name of [connection.a, connection.b, connection.result].filter(
    Boolean
  )) {
    libraryLinks.get(name).push(connection);
  }
}
let selectedLibraryEntry;
let libraryMatches = [];

const findMappedConcept = (name) =>
  activeMap.concepts.find(
    (item) => normalizeName(item.name) === normalizeName(name)
  );
const connectionNames = (connection) =>
  [connection.a, connection.b, connection.result].filter(Boolean);
function mapHasConnection(connection) {
  const [firstConceptId, secondConceptId, result] = connectionNames(
    connection
  ).map((name) => findMappedConcept(name)?.id);
  return Boolean(
    firstConceptId &&
      secondConceptId &&
      activeMap.relations.some(
        (relation) =>
          relation.type === connection.type &&
          relation.result === result &&
          [relation.a, relation.b].includes(firstConceptId) &&
          [relation.a, relation.b].includes(secondConceptId)
      )
  );
}

function addLibraryConcept(name) {
  const existing = findMappedConcept(name);
  if (existing) return existing.id;
  const entry = libraryEntries().get(name);
  const angle = activeMap.concepts.length * 2.39996;
  const id = createId();
  activeMap.concepts.push({
    ...entry,
    id,
    x: 0.5 + 0.34 * Math.cos(angle),
    y: 0.5 + 0.34 * Math.sin(angle)
  });
  return id;
}

function importLibraryConnection(connection) {
  if (mapHasConnection(connection)) return;
  const [a, b, result] = connectionNames(connection).map(addLibraryConcept);
  activeMap.relations.push({
    id: createId(),
    a,
    b,
    result,
    type: connection.type,
    note: connection.note
  });
}

function importLibraryNeighborhood(connections) {
  const previousConcepts = activeMap.concepts.length;
  const previousRelations = activeMap.relations.length;
  connections.forEach(importLibraryConnection);
  const conceptsAdded = activeMap.concepts.length - previousConcepts;
  const relationsAdded = activeMap.relations.length - previousRelations;
  return (
    'Added ' +
    conceptsAdded +
    (conceptsAdded === 1 ? ' concept' : ' concepts') +
    ' and ' +
    relationsAdded +
    (relationsAdded === 1 ? ' relationship.' : ' relationships.')
  );
}

function refreshAfterImport(message) {
  saveActiveMap();
  renderActiveMap();
  renderLibraryList();
  renderLibraryDetail();
  getElement('library-status').textContent = message;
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
  const query = normalizeName(getElement('library-search').value);
  const categorySelect = getElement('library-category');
  const categories = [
    ...new Set(entries.map((entry) => entry.category || 'Uncategorized'))
  ].sort();
  setSelectOptions(
    categorySelect,
    categories.map((name) => ({ id: name, name })),
    'All categories'
  );
  const category = categorySelect.value;
  libraryMatches = entries.filter(
    (entry) =>
      (!category || (entry.category || 'Uncategorized') === category) &&
      query
        .split(' ')
        .every((word) =>
          normalizeName(
            [entry.name, entry.detail, entry.category, entry.associated].join(
              ' '
            )
          ).includes(word)
        )
  );
  if (!libraryMatches.some((entry) => entry.name === selectedLibraryEntry)) {
    selectedLibraryEntry = libraryMatches[0]?.name;
  }
  getElement('library-count').textContent =
    libraryMatches.length + ' of ' + entries.length + ' concepts';
  libraryList.replaceChildren(
    ...libraryMatches.map((entry) => {
      const button = libraryButton(
        entry.name,
        () => selectLibraryEntry(entry.name),
        'library-row'
      );
      const category = document.createElement('small');
      category.textContent = entry.category || 'Uncategorized';
      button.append(category);
      button.setAttribute(
        'aria-pressed',
        String(entry.name === selectedLibraryEntry)
      );
      return button;
    })
  );
}

function selectLibraryEntry(name, fromConnection = false) {
  selectedLibraryEntry = name;
  if (fromConnection && !libraryMatches.some((entry) => entry.name === name)) {
    getElement('library-search').value = '';
    getElement('library-category').value = '';
    renderLibraryList();
  }
  for (const [index, button] of Array.from(libraryList.children).entries()) {
    button.setAttribute(
      'aria-pressed',
      String(libraryMatches[index].name === name)
    );
  }
  getElement('library-status').textContent = '';
  renderLibraryDetail();
  if (fromConnection) getElement('library-detail').querySelector('h3').focus();
}

function renderLibraryDetail() {
  const detail = getElement('library-detail');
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
  associated.textContent = entry.associated
    ? 'Associated philosophers and schools · ' + entry.associated
    : '';
  const exists = Boolean(findMappedConcept(entry.name));
  const addConcept = libraryButton(
    exists ? 'On your map' : 'Add concept to map',
    () => {
      addLibraryConcept(entry.name);
      refreshAfterImport(entry.name + ' added to your map.');
      getElement('library-detail').querySelector('h3').focus();
    }
  );
  addConcept.disabled = exists;
  const linkHeading = document.createElement('h4');
  linkHeading.textContent = 'Relationships';
  const connections = libraryLinks.get(entry.name) ?? [];
  const addAll = libraryButton('Add all related concepts to map', () => {
    refreshAfterImport(importLibraryNeighborhood(connections));
    getElement('library-detail').querySelector('h3').focus();
  });
  addAll.disabled = connections.every(mapHasConnection);
  const list = document.createElement('ul');
  for (const connection of connections) {
    const row = document.createElement('li');
    const kind = document.createElement('span');
    kind.className = 'library-kind';
    kind.textContent = findRelationshipType(connection.type).name;
    const title = document.createElement('div');
    title.className = 'library-endpoints';
    for (const [index, name] of connectionNames(connection).entries()) {
      if (index)
        title.append(connection.result ? (index === 1 ? ' + ' : ' → ') : ' · ');
      title.append(
        name === entry.name
          ? name
          : libraryButton(
              name,
              () => selectLibraryEntry(name, true),
              'library-reference'
            )
      );
    }
    const note = document.createElement('p');
    note.textContent = connection.note;
    const linked = mapHasConnection(connection);
    const missing = connectionNames(connection).some(
      (name) => !findMappedConcept(name)
    );
    const add = libraryButton(
      linked
        ? 'On your map'
        : missing
          ? 'Add relationship and missing concepts'
          : 'Add relationship to map',
      () => {
        importLibraryConnection(connection);
        refreshAfterImport('Relationship added to your map.');
        getElement('library-detail').querySelector('h3').focus();
      }
    );
    add.disabled = linked;
    row.append(kind, title, note, add);
    list.append(row);
  }
  detail.append(category, heading, description, associated, addConcept);
  if (connections.length) detail.append(linkHeading, addAll, list);
}

function renderRelatedConcepts() {
  const current = findConcept(selectedConceptId);
  const entry = philosophyCatalog.find(
    (item) => normalizeName(item.name) === normalizeName(current.name)
  );
  const connections = libraryLinks.get(entry?.name) ?? [];
  const neighbors = new Map();
  function include(name, kind) {
    const key = normalizeName(name);
    if (key === normalizeName(current.name)) return;
    if (!neighbors.has(key))
      neighbors.set(key, {
        name: findMappedConcept(name)?.name ?? name,
        types: new Set()
      });
    neighbors.get(key).types.add(findRelationshipType(kind).name);
  }
  for (const link of connections) {
    for (const name of connectionNames(link)) include(name, link.type);
  }
  for (const link of activeMap.relations) {
    const ids = [link.a, link.b, link.result].filter(Boolean);
    if (ids.includes(current.id)) {
      for (const id of ids) include(findConcept(id).name, link.type);
    }
  }
  const list = getElement('detail-related-list');
  list.replaceChildren();
  for (const { name, types } of [...neighbors.values()].sort((a, b) =>
    a.name.localeCompare(b.name)
  )) {
    const row = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = name;
    const description = document.createElement('small');
    description.textContent =
      [...types].join(' · ') + (findMappedConcept(name) ? ' · On map' : '');
    row.append(label, description);
    list.append(row);
  }
  getElement('detail-related-empty').hidden = neighbors.size > 0;
  const add = getElement('add-detail-related');
  add.hidden = !connections.length;
  add.disabled = connections.every(mapHasConnection);
  add.onclick = () => {
    const message = importLibraryNeighborhood(connections);
    saveActiveMap();
    renderActiveMap();
    renderRelatedConcepts();
    getElement('detail-related-status').textContent = message;
    getElement('show-detail-related').focus();
  };
}
getElement('show-detail-related').onclick = () => {
  const section = getElement('detail-related');
  const expanded = section.hidden;
  section.hidden = !expanded;
  getElement('show-detail-related').textContent = expanded
    ? 'Hide related concepts'
    : 'Show related concepts';
  getElement('show-detail-related').setAttribute(
    'aria-expanded',
    String(expanded)
  );
  if (expanded) renderRelatedConcepts();
};

function filterLibrary() {
  getElement('library-status').textContent = '';
  renderLibraryList();
  renderLibraryDetail();
}
getElement('library-search').addEventListener('input', filterLibrary);
getElement('library-category').addEventListener('change', filterLibrary);
getElement('open-library').onclick = () => {
  filterLibrary();
  libraryDialog.showModal();
  getElement('library-search').focus();
};
