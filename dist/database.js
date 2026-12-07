const databaseDialog = getElement('database-dialog');
const databaseFile = getElement('import-database-file');
const replaceDatabase = getElement('confirm-import-database');
const databaseFormat = 'philosophy-atlas-database';
let pendingDatabase;

function exportDatabase() {
  const snapshot = {
    format: databaseFormat,
    version: 1,
    personal: personalMap,
    random: isRandomMap() ? activeMap : null
  };
  return JSON.stringify(snapshot, null, 2);
}

function parseDatabase(text) {
  function requireValid(condition, message) {
    if (!condition) throw new Error(message);
  }
  function textField(value, required = false) {
    requireValid(
      typeof value === 'string' || (!required && value === undefined),
      'A concept or relationship contains an invalid text field.'
    );
    requireValid(
      !required || value.trim(),
      'An identifier or name is missing.'
    );
    return value;
  }
  function conceptFields(entry) {
    return {
      name: textField(entry?.name, true),
      category: textField(entry.category),
      detail: textField(entry.detail),
      associated: textField(entry.associated)
    };
  }
  function parseMap(map) {
    requireValid(
      Array.isArray(map?.concepts) &&
        Array.isArray(map.types) &&
        Array.isArray(map.relations),
      'A map is missing its concepts, types, or relationships.'
    );
    const concepts = map.concepts.map((entry) => {
      const fields = conceptFields(entry);
      requireValid(
        [entry.x, entry.y].every(
          (value) => Number.isFinite(value) && value >= 0 && value <= 1
        ),
        'A concept has an invalid map position.'
      );
      return {
        ...fields,
        id: textField(entry.id, true),
        x: entry.x,
        y: entry.y
      };
    });
    const conceptIds = new Set(concepts.map((entry) => entry.id));
    requireValid(
      conceptIds.size === concepts.length,
      'A map contains duplicate concept identifiers.'
    );
    const types = map.types.map((entry) => {
      requireValid(
        ['pair', 'synthesis'].includes(entry?.shape) &&
          typeof entry.color === 'string' &&
          /^#[a-f0-9]{6}$/i.test(entry.color),
        'A relationship type has an invalid structure or color.'
      );
      return {
        id: textField(entry.id, true),
        name: textField(entry.name, true),
        shape: entry.shape,
        color: entry.color
      };
    });
    const typeIndex = new Map(types.map((entry) => [entry.id, entry]));
    requireValid(
      typeIndex.size === types.length &&
        starterMap.types.every(
          (entry) => typeIndex.get(entry.id)?.shape === entry.shape
        ) &&
        relatedTypes.every(
          (entry) =>
            !typeIndex.has(entry.id) ||
            typeIndex.get(entry.id).shape === entry.shape
        ),
      'A map has missing, duplicate, or incompatible relationship types.'
    );
    const relations = map.relations.map((entry) => {
      const kind = typeIndex.get(entry?.type);
      requireValid(
        kind &&
          conceptIds.has(entry.a) &&
          conceptIds.has(entry.b) &&
          entry.a !== entry.b,
        'A relationship refers to a missing concept or type.'
      );
      requireValid(
        kind.shape === 'synthesis'
          ? conceptIds.has(entry.result) &&
              entry.result !== entry.a &&
              entry.result !== entry.b
          : entry.result === undefined,
        'A relationship has an invalid resulting concept.'
      );
      return {
        id: textField(entry.id, true),
        a: entry.a,
        b: entry.b,
        type: kind.id,
        result: entry.result,
        note: textField(entry.note)
      };
    });
    requireValid(
      new Set(relations.map((entry) => entry.id)).size === relations.length,
      'A map contains duplicate relationship identifiers.'
    );
    requireValid(
      map.archivedConcepts === undefined || Array.isArray(map.archivedConcepts),
      'The archived concepts are invalid.'
    );
    const archivedConcepts = (map.archivedConcepts ?? []).map(conceptFields);
    return upgradeRelationshipTypes({
      concepts,
      types,
      relations,
      archivedConcepts
    });
  }
  const backup = JSON.parse(text);
  requireValid(
    backup?.format === databaseFormat && backup.version === 1,
    'Choose a Philosophy Atlas JSON backup.'
  );
  return {
    personal: parseMap(backup.personal),
    random: backup.random === null ? null : parseMap(backup.random)
  };
}

function restoreDatabase(snapshot) {
  const previousRandom = localStorage.getItem(randomStorageKey);
  const writeRandom = (value) =>
    value === null
      ? localStorage.removeItem(randomStorageKey)
      : localStorage.setItem(randomStorageKey, value);
  writeRandom(snapshot.random ? JSON.stringify(snapshot.random) : null);
  try {
    localStorage.setItem(storageKey, JSON.stringify(snapshot.personal));
  } catch (error) {
    writeRandom(previousRandom);
    throw error;
  }
  personalMap = snapshot.personal;
  switchMap(snapshot.random ?? personalMap);
}

getElement('open-database').onclick = () => {
  databaseFile.value = '';
  pendingDatabase = undefined;
  replaceDatabase.disabled = true;
  getElement('database-status').textContent = '';
  databaseDialog.showModal();
};
getElement('export-database').onclick = () => {
  const url = URL.createObjectURL(
    new Blob([exportDatabase()], { type: 'application/json' })
  );
  const link = document.createElement('a');
  link.href = url;
  link.download =
    'philosophy-atlas-' + new Date().toISOString().slice(0, 10) + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  getElement('database-status').textContent = 'Database exported.';
};
databaseFile.onchange = async () => {
  const file = databaseFile.files[0];
  pendingDatabase = undefined;
  replaceDatabase.disabled = true;
  getElement('database-status').textContent = '';
  if (!file) return;
  try {
    if (file.size > 5 * 1024 * 1024)
      throw new Error('Choose a backup smaller than 5 MB.');
    const text = await file.text();
    if (databaseFile.files[0] !== file || !databaseDialog.open) return;
    pendingDatabase = parseDatabase(text);
    const maps = [pendingDatabase.personal, pendingDatabase.random].filter(
      Boolean
    );
    const concepts = maps.reduce(
      (sum, map) => sum + map.concepts.length + map.archivedConcepts.length,
      0
    );
    const relationships = maps.reduce(
      (sum, map) => sum + map.relations.length,
      0
    );
    getElement('database-status').textContent =
      'Backup ready to import · ' +
      concepts +
      ' concept records · ' +
      relationships +
      ' relationships';
    replaceDatabase.disabled = false;
  } catch (error) {
    if (databaseFile.files[0] !== file || !databaseDialog.open) return;
    getElement('database-status').textContent =
      error instanceof SyntaxError
        ? 'This file does not contain valid JSON.'
        : error.message;
  }
};
replaceDatabase.onclick = () => {
  if (!pendingDatabase) return;
  try {
    restoreDatabase(pendingDatabase);
    pendingDatabase = undefined;
    databaseDialog.close();
    setRelationshipStatus('Database imported.');
  } catch {
    getElement('database-status').textContent =
      'The backup could not be saved to this browser. Check available browser storage.';
  }
};
