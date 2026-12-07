const getElement = (id) => document.getElementById(id);
const starterMap = {
  concepts: [
    {
      id: 'freedom',
      name: 'Free will',
      category: 'Metaphysics',
      detail: 'The capacity to choose and act freely.',
      x: 0.23,
      y: 0.24
    },
    {
      id: 'cause',
      name: 'Determinism',
      category: 'Metaphysics',
      detail:
        'Given prior conditions and the laws of nature, only one future is possible.',
      x: 0.75,
      y: 0.24
    },
    {
      id: 'compat',
      name: 'Compatibilism',
      category: 'Metaphysics',
      detail: 'The view that free will and determinism can coexist.',
      x: 0.49,
      y: 0.54
    },
    {
      id: 'agency',
      name: 'Moral responsibility',
      category: 'Ethics',
      detail: 'Being accountable for actions and their effects.',
      x: 0.22,
      y: 0.79
    },
    {
      id: 'justice',
      name: 'Justice',
      category: 'Political philosophy',
      detail:
        'Questions about what people are owed and what makes institutions fair.',
      x: 0.77,
      y: 0.77
    }
  ],
  types: [
    { id: 'opposites', name: 'Opposes', shape: 'pair', color: '#e8a393' },
    { id: 'equals', name: 'Is equivalent to', shape: 'pair', color: '#cbdc8e' },
    { id: 'related', name: 'Relates to', shape: 'pair', color: '#a9c0e0' },
    {
      id: 'synthesis',
      name: 'Combines into',
      shape: 'synthesis',
      color: '#d5adea'
    }
  ],
  relations: [
    {
      id: 'r1',
      a: 'freedom',
      b: 'cause',
      type: 'opposites',
      note: 'Incompatibilists hold that determinism rules out free will.'
    },
    {
      id: 'r2',
      a: 'freedom',
      b: 'cause',
      result: 'compat',
      type: 'synthesis',
      note: 'Compatibilism argues that choices can be free in a deterministic world.'
    },
    {
      id: 'r3',
      a: 'freedom',
      b: 'agency',
      type: 'grounding',
      note: 'Accounts of moral responsibility often ask what kind of freedom an agent needs.'
    },
    {
      id: 'r4',
      a: 'agency',
      b: 'justice',
      type: 'grounding',
      note: 'Responsibility can inform judgments about fair treatment and punishment.'
    }
  ]
};
const storageKey = 'philosophy-atlas-v1';
const randomStorageKey = 'philosophy-atlas-random-v1';
const relatedTypes = [
  { id: 'scope', name: 'Is a type or part of', color: '#91d4a0' },
  { id: 'application', name: 'Applies to', color: '#85d4cd' },
  { id: 'challenge', name: 'Challenges', color: '#f0a3ba' },
  { id: 'grounding', name: 'Grounds', color: '#e8be7b' },
  { id: 'contrast', name: 'Contrasts with', color: '#f2a577' },
  { id: 'compatibility', name: 'Is compatible with', color: '#b3b3f0' },
  { id: 'shared-themes', name: 'Shares themes with', color: '#c4ce9e' },
  { id: 'influence', name: 'Influences', color: '#dc9ed1' }
].map((item) => ({ ...item, shape: 'pair' }));

function upgradeRelationshipTypes(map) {
  const knownTypes = new Map(map.types.map((item) => [item.id, item]));
  for (const item of [...starterMap.types, ...relatedTypes]) {
    const saved = knownTypes.get(item.id);
    if (!saved) map.types.push({ ...item });
    else saved.name = item.name;
  }
  const names = new Map(map.concepts.map((item) => [item.id, item.name]));
  for (const link of map.relations) {
    if (link.type !== 'related') continue;
    const starter = starterMap.relations.find(
      (item) =>
        item.id === link.id &&
        item.a === link.a &&
        item.b === link.b &&
        item.note === link.note
    );
    const a = names.get(link.a);
    const b = names.get(link.b);
    const catalogMatch = philosophyConnections.find(
      (item) =>
        relatedTypes.some((kind) => kind.id === item.type) &&
        item.note === link.note &&
        ((item.a === a && item.b === b) || (item.a === b && item.b === a))
    );
    const kind = starter?.type ?? catalogMatch?.type;
    if (
      kind &&
      !map.relations.some(
        (item) =>
          item.type === kind &&
          ((item.a === link.a && item.b === link.b) ||
            (item.a === link.b && item.b === link.a))
      )
    )
      link.type = kind;
  }
  return map;
}
function readMap(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (
      Array.isArray(saved?.concepts) &&
      saved.types?.length &&
      Array.isArray(saved.relations)
    )
      return upgradeRelationshipTypes(saved);
  } catch {}
}
let personalMap =
  readMap(storageKey) ?? upgradeRelationshipTypes(structuredClone(starterMap));
let activeMap = readMap(randomStorageKey) ?? personalMap;
const isRandomMap = () => activeMap !== personalMap;
function saveMap(key, map) {
  try {
    localStorage.setItem(key, JSON.stringify(map));
    return true;
  } catch {
    document.querySelector('.footer').textContent =
      'Browser storage is unavailable. Changes are kept until you close this page.';
    return false;
  }
}
function saveActiveMap() {
  saveMap(isRandomMap() ? randomStorageKey : storageKey, activeMap);
}
function archiveConcepts(items) {
  const archived = new Map(
    (personalMap.archivedConcepts ?? []).map((item) => [item.name, item])
  );
  for (const { name, category, detail, associated } of items) {
    archived.set(name, { name, category, detail, associated });
  }
  personalMap.archivedConcepts = [...archived.values()];
  if (isRandomMap()) saveMap(storageKey, personalMap);
}
const normalizeName = (text) =>
  text
    .toLocaleLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
const findConcept = (id) => activeMap.concepts.find((item) => item.id === id);
const findRelationshipType = (id) =>
  activeMap.types.find((item) => item.id === id);
const createId = () =>
  globalThis.crypto?.randomUUID?.() ??
  Date.now().toString(36) + Math.random().toString(36).slice(2);
const setRelationshipStatus = (message) => {
  getElement('status').textContent = message;
};
const mapCanvas = getElement('map');
const graphNodes = new Map();
let graphEdges = [];
let selectedConceptId;
const d3 = window.d3;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const linkForce = d3
  ?.forceLink()
  .id((node) => node.id)
  .distance(190)
  .strength(0.12);
const simulation = d3
  ?.forceSimulation([])
  .force('links', linkForce)
  .force('charge', d3.forceManyBody().strength(-130))
  .force('collision', d3.forceCollide(76))
  .force('homeX', d3.forceX((node) => node.homeX).strength(0.27))
  .force('homeY', d3.forceY((node) => node.homeY).strength(0.27))
  .velocityDecay(0.52)
  .on('tick', drawGraph)
  .stop();
let draggingNode = false;
function resumeLayout(minimumAlpha = 0) {
  if (
    !simulation ||
    draggingNode ||
    reducedMotion.matches ||
    proposalDialog.open ||
    !mapCanvas.clientWidth
  )
    return;
  simulation.alpha(Math.max(simulation.alpha(), minimumAlpha)).restart();
}
function keepInBounds(x, y, node) {
  const wide = node.button.offsetWidth / 2 + 5;
  const tall = node.button.offsetHeight / 2 + 5;
  return [
    clamp(x, wide, mapCanvas.clientWidth - wide),
    clamp(y, tall, mapCanvas.clientHeight - tall)
  ];
}
const drag = d3
  ?.drag()
  .container(() => mapCanvas)
  .clickDistance(4)
  .subject((event, node) => ({ x: node.x, y: node.y }))
  .on('start', (event, node) => {
    draggingNode = true;
    simulation.stop();
    node.dragOrigin = { x: node.x, y: node.y };
    node.dragMoved = false;
    node.fx = node.x;
    node.fy = node.y;
    node.button.classList.add('dragging');
  })
  .on('drag', (event, node) => {
    node.dragMoved ||=
      Math.hypot(event.x - node.dragOrigin.x, event.y - node.dragOrigin.y) > 8;
    [node.x, node.y] = keepInBounds(event.x, event.y, node);
    node.fx = node.x;
    node.fy = node.y;
    drawGraph();
    markDropTarget(node);
  })
  .on('end', (event, node) => {
    draggingNode = event.active > 0;
    const cancelled = event.sourceEvent?.type === 'touchcancel';
    const target = !cancelled && !event.active && dropTarget(node);
    node.dropHighlight?.classList.remove('drop-target');
    node.dropHighlight = undefined;
    node.button.classList.remove('dragging');
    node.fx = node.fy = null;
    if (target || cancelled) {
      node.x = node.dragOrigin.x;
      node.y = node.dragOrigin.y;
      node.vx = node.vy = 0;
      drawGraph();
      if (target) proposeRelationship(node.id, target.id);
    } else if (node.dragMoved) {
      rememberPosition(node);
    }
    resumeLayout(node.dragMoved && !target && !cancelled ? 0.35 : 0);
  });
function dropTarget(node) {
  if (!node.dragMoved) return;
  let closest;
  let distance = Infinity;
  for (const candidate of graphNodes.values()) {
    if (candidate === node || candidate.button.classList.contains('dragging'))
      continue;
    const dx = node.x - candidate.x;
    const dy = node.y - candidate.y;
    if (
      Math.abs(dx) > candidate.button.offsetWidth / 2 ||
      Math.abs(dy) > candidate.button.offsetHeight / 2
    )
      continue;
    const candidateDistance = Math.hypot(dx, dy);
    if (candidateDistance < distance) {
      closest = candidate;
      distance = candidateDistance;
    }
  }
  return closest;
}
function markDropTarget(node) {
  node.dropHighlight?.classList.remove('drop-target');
  node.dropHighlight = dropTarget(node)?.button;
  node.dropHighlight?.classList.add('drop-target');
}
function rememberPosition(node) {
  const item = findConcept(node.id);
  item.x = node.x / mapCanvas.clientWidth;
  item.y = node.y / mapCanvas.clientHeight;
  updateNodeAnchors();
  saveActiveMap();
}
function drawGraph() {
  if (!mapCanvas.clientWidth) return;
  for (const node of graphNodes.values()) {
    [node.x, node.y] = keepInBounds(node.x, node.y, node);
    node.button.style.left = node.x + 'px';
    node.button.style.top = node.y + 'px';
  }
  for (const edge of graphEdges) {
    const firstNode = graphNodes.get(edge.relation.a);
    const secondNode = graphNodes.get(edge.relation.b);
    const resultNode = graphNodes.get(edge.relation.result);
    const midpointX = (firstNode.x + secondNode.x) / 2;
    const midpointY = (firstNode.y + secondNode.y) / 2;
    if (resultNode) {
      const joinX = midpointX + (resultNode.x - midpointX) * 0.43;
      const joinY = midpointY + (resultNode.y - midpointY) * 0.43;
      edge.path.setAttribute(
        'd',
        'M' +
          firstNode.x +
          ',' +
          firstNode.y +
          ' L' +
          joinX +
          ',' +
          joinY +
          ' L' +
          secondNode.x +
          ',' +
          secondNode.y +
          ' M' +
          joinX +
          ',' +
          joinY +
          ' L' +
          resultNode.x +
          ',' +
          resultNode.y
      );
      edge.junction.setAttribute('cx', joinX);
      edge.junction.setAttribute('cy', joinY);
      edge.label.setAttribute('x', (joinX + resultNode.x) / 2 + 12);
      edge.label.setAttribute('y', (joinY + resultNode.y) / 2 + edge.offset);
    } else {
      edge.path.setAttribute(
        'd',
        'M' +
          firstNode.x +
          ',' +
          firstNode.y +
          ' Q' +
          midpointX +
          ',' +
          (midpointY + edge.offset * 2) +
          ' ' +
          secondNode.x +
          ',' +
          secondNode.y
      );
      edge.label.setAttribute('x', midpointX);
      edge.label.setAttribute('y', midpointY + edge.offset - 7);
    }
    edge.hit.setAttribute('d', edge.path.getAttribute('d'));
  }
}
function updateNodeAnchors(reset = false) {
  if (!mapCanvas.clientWidth) return;
  for (const node of graphNodes.values()) {
    const item = findConcept(node.id);
    [node.homeX, node.homeY] = keepInBounds(
      item.x * mapCanvas.clientWidth,
      item.y * mapCanvas.clientHeight,
      node
    );
    if (reset || !Number.isFinite(node.x)) {
      node.x = node.homeX;
      node.y = node.homeY;
    }
  }
  simulation?.force('homeX').x((node) => node.homeX);
  simulation?.force('homeY').y((node) => node.homeY);
  drawGraph();
}
function appendSvgElement(tag, attributes, parent = getElement('edges')) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes))
    element.setAttribute(key, value);
  parent.append(element);
  return element;
}
function relationshipLabel(relation) {
  const firstName = findConcept(relation.a).name;
  const secondName = findConcept(relation.b).name;
  return relation.result
    ? firstName + ' + ' + secondName + ' → ' + findConcept(relation.result).name
    : firstName + ' · ' + secondName;
}
function showRelationship(relation) {
  const kind = findRelationshipType(relation.type);
  const names = [relation.a, relation.b].map((id) =>
    normalizeName(findConcept(id).name)
  );
  const result = relation.result
    ? normalizeName(findConcept(relation.result).name)
    : '';
  const libraryMatch = philosophyConnections.find(
    (link) =>
      link.type === kind.id &&
      names.includes(normalizeName(link.a)) &&
      names.includes(normalizeName(link.b)) &&
      normalizeName(link.result || '') === result
  );
  getElement('relationship-name').textContent = relationshipLabel(relation);
  getElement('relationship-kind').textContent = kind.name;
  getElement('relationship-explanation').textContent =
    relation.note?.trim() ||
    libraryMatch?.note ||
    'No explanation has been recorded for this relationship.';
  getElement('relationship-dialog').showModal();
}
function showConcept(item) {
  selectedConceptId = item.id;
  getElement('detail-name').textContent = item.name;
  getElement('detail-category').textContent = item.category || 'Concept';
  getElement('detail-text').textContent = item.detail || 'No description yet.';
  const associated =
    item.associated ||
    (typeof philosophyCatalog !== 'undefined' &&
      philosophyCatalog.find(
        (entry) => normalizeName(entry.name) === normalizeName(item.name)
      )?.associated);
  getElement('detail-associated').hidden = !associated;
  getElement('detail-associated').textContent = associated
    ? 'Associated philosophers and schools · ' + associated
    : '';
  getElement('detail-related').hidden = true;
  getElement('show-detail-related').textContent = 'Show related concepts';
  getElement('show-detail-related').setAttribute('aria-expanded', 'false');
  getElement('detail-related-status').textContent = '';
  getElement('detail-dialog').showModal();
}
function renderGraph() {
  const visibleItems = new Set(activeMap.concepts);
  for (const [id, node] of graphNodes) {
    if (visibleItems.has(node.item)) continue;
    node.button.remove();
    graphNodes.delete(id);
  }
  for (const item of activeMap.concepts) {
    if (graphNodes.has(item.id)) continue;
    const button = document.createElement('button');
    const category = document.createElement('small');
    category.textContent = item.category || 'Concept';
    button.append(item.name, category);
    button.addEventListener('click', () => showConcept(item));
    const node = { id: item.id, button, item };
    button.addEventListener('keydown', (event) => {
      const steps = {
        ArrowLeft: [-16, 0],
        ArrowRight: [16, 0],
        ArrowUp: [0, -16],
        ArrowDown: [0, 16]
      };
      const step = steps[event.key];
      if (!step) return;
      event.preventDefault();
      [node.x, node.y] = keepInBounds(node.x + step[0], node.y + step[1], node);
      rememberPosition(node);
    });
    graphNodes.set(item.id, node);
    getElement('nodes').append(button);
    if (drag) d3.select(button).datum(node).call(drag);
  }
  getElement('edges').replaceChildren();
  const pairCounts = new Map();
  graphEdges = activeMap.relations.map((relation) => {
    const kind = findRelationshipType(relation.type);
    const pair = [relation.a, relation.b, relation.result || '']
      .sort()
      .join('|');
    const index = pairCounts.get(pair) || 0;
    pairCounts.set(pair, index + 1);
    const group = appendSvgElement('g', {
      class: 'map-edge',
      role: 'button',
      tabindex: '0',
      'aria-label': kind.name + ' · ' + relationshipLabel(relation)
    });
    const path = appendSvgElement(
      'path',
      {
        class: 'edge-line',
        fill: 'none',
        stroke: kind.color,
        'stroke-width': 1.5,
        'stroke-opacity': 0.78
      },
      group
    );
    const hit = appendSvgElement(
      'path',
      {
        class: 'edge-hit',
        fill: 'none',
        stroke: 'transparent',
        'stroke-width': 18
      },
      group
    );
    const junction = relation.result
      ? appendSvgElement('circle', { r: 4, fill: kind.color }, group)
      : null;
    const label = appendSvgElement(
      'text',
      { fill: kind.color, 'text-anchor': 'middle' },
      group
    );
    label.textContent = kind.name;
    group.addEventListener('click', () => showRelationship(relation));
    group.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      showRelationship(relation);
    });
    const offset =
      index === 0 ? 0 : Math.ceil(index / 2) * 34 * (index % 2 ? -1 : 1);
    return { path, hit, junction, label, relation, offset };
  });
  updateNodeAnchors();
  if (simulation) {
    linkForce.links([]);
    simulation.nodes([...graphNodes.values()]);
    linkForce.links(
      activeMap.relations.flatMap((r) =>
        r.result
          ? [
              { source: r.a, target: r.result },
              { source: r.b, target: r.result }
            ]
          : [{ source: r.a, target: r.b }]
      )
    );
    resumeLayout(0.65);
  }
  highlightSelectedConcepts();
}
function highlightSelectedConcepts() {
  for (const node of graphNodes.values()) {
    node.button.classList.toggle(
      'chosen',
      [
        getElement('source').value,
        getElement('target').value,
        getElement('result').value
      ].includes(node.id)
    );
  }
}
function renderList() {
  const list = getElement('relation-list');
  list.replaceChildren();
  if (!activeMap.concepts.length) {
    list.textContent =
      'Your map is empty. Add concepts from the library or create a new one.';
    return;
  }
  const ul = document.createElement('ul');
  for (const r of activeMap.relations) {
    const row = document.createElement('li');
    const label = document.createElement('button');
    label.className = 'list-relationship';
    label.textContent = r.result
      ? findConcept(r.a).name +
        ' + ' +
        findConcept(r.b).name +
        ' → ' +
        findConcept(r.result).name +
        ' · ' +
        findRelationshipType(r.type).name
      : findConcept(r.a).name +
        ' · ' +
        findRelationshipType(r.type).name +
        ' · ' +
        findConcept(r.b).name;
    label.addEventListener('click', () => showRelationship(r));
    row.append(label);
    if (r.note) {
      const note = document.createElement('p');
      note.textContent = r.note;
      row.append(note);
    }
    ul.append(row);
  }
  const heading = document.createElement('h3');
  heading.textContent = 'Concepts';
  list.append(ul, heading);
  for (const item of activeMap.concepts) {
    const button = document.createElement('button');
    button.className = 'list-concept';
    button.textContent = item.name;
    button.addEventListener('click', () => showConcept(item));
    list.append(button);
  }
}
function setSelectOptions(select, items, placeholder) {
  const before = select.value;
  select.replaceChildren(
    ...(placeholder ? [new Option(placeholder, '')] : []),
    ...items.map((item) => new Option(item.name, item.id))
  );
  if (items.some((item) => item.id === before)) select.value = before;
}
function updateRelationshipForm() {
  const isSynthesis =
    findRelationshipType(getElement('type').value)?.shape === 'synthesis';
  getElement('synthesis').hidden = !isSynthesis;
  const result = getElement('result');
  result.required = isSynthesis;
  if (!isSynthesis) result.value = '';
  for (const option of result.options) {
    option.disabled =
      option.value !== '' &&
      [getElement('source').value, getElement('target').value].includes(
        option.value
      );
    if (option.disabled && option.selected) result.value = '';
  }
  highlightSelectedConcepts();
}
function renderActiveMap() {
  getElement('map-empty').hidden = activeMap.concepts.length > 0;
  getElement('copy-to-my-map').hidden =
    !isRandomMap() || !activeMap.concepts.length;
  getElement('reset-map').disabled = !activeMap.concepts.length;
  const legend = getElement('legend');
  const visibleTypes = new Set(
    activeMap.relations.map((relation) => relation.type)
  );
  legend.classList.toggle('legend-empty', visibleTypes.size === 0);
  legend.replaceChildren(
    ...activeMap.types
      .filter((item) => visibleTypes.has(item.id))
      .map((item) => {
        const label = document.createElement('span');
        const dot = document.createElement('i');
        dot.style.setProperty('--color', item.color);
        label.append(dot, item.name);
        return label;
      })
  );
  getElement('counts').textContent =
    activeMap.concepts.length +
    ' concepts · ' +
    activeMap.relations.length +
    ' relationships';
  for (const [id, placeholder] of [
    ['source', 'Select a concept'],
    ['target', 'Select a concept'],
    ['result', 'Select a result']
  ])
    setSelectOptions(getElement(id), activeMap.concepts, placeholder);
  setSelectOptions(getElement('type'), activeMap.types);
  updateRelationshipForm();
  renderGraph();
  renderList();
}
function suggestRelationship(a, b) {
  const shape = findRelationshipType(getElement('type').value).shape;
  const existing = activeMap.relations.find(
    (r) =>
      [r.a, r.b].includes(a.id) &&
      [r.a, r.b].includes(b.id) &&
      findRelationshipType(r.type).shape === shape
  );
  if (existing)
    return {
      ...existing,
      explanation: 'Suggested from a connection already in your atlas.'
    };
  const names = [normalizeName(a.name), normalizeName(b.name)].sort().join('|');
  for (const link of philosophyConnections) {
    if (
      findRelationshipType(link.type).shape !== shape ||
      [normalizeName(link.a), normalizeName(link.b)].sort().join('|') !== names
    )
      continue;
    const result =
      link.result &&
      activeMap.concepts.find(
        (item) => normalizeName(item.name) === normalizeName(link.result)
      );
    if (link.result && !result) continue;
    return {
      type: link.type,
      note: link.note,
      result: result?.id,
      explanation: 'Suggested from the concept library.'
    };
  }
  const aliases = [a, b].map((item) =>
    normalizeName(item.name).replace(/^(the|a|an) /, '')
  );
  if (aliases[0] && aliases[0] === aliases[1])
    return {
      type: 'equals',
      explanation:
        'The names differ only by an article or punctuation. Check that they refer to the same idea.'
    };
  if (a.category && normalizeName(a.category) === normalizeName(b.category)) {
    return {
      type: 'related',
      note: 'Both concepts are filed under ' + a.category + '.',
      explanation: 'Suggested from the shared category.'
    };
  }
  return {
    type: 'related',
    explanation:
      'This is a tentative suggestion. Add a note if you can describe the connection.'
  };
}
getElement('suggest').onclick = () => {
  const a = findConcept(getElement('source').value);
  const b = findConcept(getElement('target').value);
  if (!a || !b || a.id === b.id)
    return setRelationshipStatus('Choose two different concepts first.');
  const suggestion = suggestRelationship(a, b);
  getElement('type').value = suggestion.type;
  updateRelationshipForm();
  if (suggestion.result) getElement('result').value = suggestion.result;
  if (!getElement('note').value.trim() && suggestion.note)
    getElement('note').value = suggestion.note.slice(
      0,
      getElement('note').maxLength
    );
  highlightSelectedConcepts();
  setRelationshipStatus(suggestion.explanation);
};
const relationForm = getElement('relation-form');
const proposalDialog = getElement('proposal-dialog');
const proposalFields = ['source', 'target', 'type', 'result', 'note'];
let previousDraft;
let previousStatus;
let proposalSaved = false;
function proposeRelationship(a, b) {
  if (proposalDialog.open) return;
  previousDraft = proposalFields.map((id) => getElement(id).value);
  previousStatus = getElement('status').textContent;
  proposalSaved = false;
  getElement('proposal-body').append(relationForm);
  getElement('source').value = a;
  getElement('target').value = b;
  getElement('result').value = '';
  getElement('note').value = '';
  getElement('type').value = 'related';
  getElement('suggest').click();
  proposalDialog.showModal();
  getElement('type').focus();
}
proposalDialog.addEventListener('close', () => {
  getElement('relation-editor').insertBefore(
    relationForm,
    getElement('new-type')
  );
  for (const [index, id] of proposalFields.entries())
    getElement(id).value = previousDraft[index];
  updateRelationshipForm();
  setRelationshipStatus(proposalSaved ? 'Relationship added.' : previousStatus);
  resumeLayout(proposalSaved ? 0.35 : 0);
});
relationForm.onsubmit = (event) => {
  event.preventDefault();
  const a = getElement('source').value;
  const b = getElement('target').value;
  const kind = findRelationshipType(getElement('type').value);
  const result =
    kind.shape === 'synthesis' ? getElement('result').value : undefined;
  if (!findConcept(a) || !findConcept(b) || a === b)
    return setRelationshipStatus('Choose two different concepts.');
  if (
    kind.shape === 'synthesis' &&
    (!findConcept(result) || [a, b].includes(result))
  )
    return setRelationshipStatus('Choose a distinct resulting concept.');
  if (
    activeMap.relations.some(
      (r) =>
        r.type === kind.id &&
        r.result === result &&
        [r.a, r.b].includes(a) &&
        [r.a, r.b].includes(b)
    )
  )
    return setRelationshipStatus('This relationship is already in your atlas.');
  activeMap.relations.push({
    id: createId(),
    a,
    b,
    result,
    type: kind.id,
    note: getElement('note').value.trim()
  });
  getElement('note').value = '';
  saveActiveMap();
  renderActiveMap();
  setRelationshipStatus('Relationship added.');
  if (proposalDialog.open) {
    proposalSaved = true;
    proposalDialog.close();
  }
};
for (const id of ['source', 'target', 'result', 'type'])
  getElement(id).onchange = () => {
    setRelationshipStatus('');
    updateRelationshipForm();
  };
getElement('list-toggle').onclick = () => {
  const showingList = getElement('relation-list').hidden;
  getElement('relation-list').hidden = !showingList;
  getElement('map-scroll').hidden = showingList;
  getElement('list-toggle').textContent = showingList
    ? 'Map view'
    : 'List view';
  getElement('list-toggle').setAttribute('aria-pressed', String(showingList));
  if (!showingList) updateNodeAnchors();
};
for (const [button, dialog, form] of [
  ['new-concept', 'concept-dialog', 'concept-form'],
  ['new-type', 'type-dialog', 'type-form']
]) {
  getElement(button).onclick = () => {
    getElement(form).reset();
    getElement(form).querySelector('.status').textContent = '';
    getElement(dialog).showModal();
  };
}
for (const button of document.querySelectorAll('[data-close]'))
  button.onclick = () => button.closest('dialog').close();
const conceptFields = {
  category: 'concept-category',
  detail: 'concept-detail',
  associated: 'concept-associated'
};
const conceptDialog = getElement('concept-dialog');
let completionRequest;
function readConceptForm() {
  return {
    name: getElement('concept-name').value.trim(),
    ...Object.fromEntries(
      Object.entries(conceptFields).map(([field, id]) => [
        field,
        getElement(id).value.trim()
      ])
    )
  };
}
function conceptNameAvailable(name) {
  return (
    name &&
    !activeMap.concepts.some(
      (item) => item.name.toLocaleLowerCase() === name.toLocaleLowerCase()
    )
  );
}
function setCompletionBusy(busy) {
  for (const id of [
    'concept-name',
    ...Object.values(conceptFields),
    'concept-submit',
    'fill-concept'
  ])
    getElement(id).disabled = busy;
}
conceptDialog.addEventListener('close', () => {
  completionRequest?.abort();
  completionRequest = undefined;
  setCompletionBusy(false);
});
getElement('concept-form').onsubmit = (event) => {
  event.preventDefault();
  if (!completionRequest) saveEnteredConcept(readConceptForm());
};
getElement('fill-concept').onclick = async () => {
  const form = getElement('concept-form');
  if (completionRequest || !form.reportValidity()) return;
  const draft = readConceptForm();
  const feedback = form.querySelector('.status');
  if (!conceptNameAvailable(draft.name)) {
    feedback.textContent = 'Enter a concept name that is unique in your atlas.';
    return;
  }
  const missing = Object.keys(conceptFields).filter((field) => !draft[field]);
  if (!missing.length) {
    feedback.textContent = 'All optional fields are already filled.';
    return;
  }
  const request = new AbortController();
  completionRequest = request;
  setCompletionBusy(true);
  feedback.textContent = 'Generating suggestions for blank fields…';
  try {
    const suggestions = await completeConcept(draft, missing, request.signal);
    if (completionRequest !== request) return;
    let filled = 0;
    for (const field of missing) {
      if (!suggestions[field]) continue;
      getElement(conceptFields[field]).value = suggestions[field];
      filled++;
    }
    if (!filled)
      throw new Error('The model returned no suggestions for these fields.');
    feedback.textContent =
      'Review the suggestions, then select Add concept to save.';
  } catch (error) {
    if (completionRequest === request)
      feedback.textContent =
        (error.message || 'AI completion is unavailable.') +
        ' You can fill the fields yourself or select Add concept.';
  } finally {
    if (completionRequest === request) {
      completionRequest = undefined;
      setCompletionBusy(false);
    }
  }
};
function saveEnteredConcept({ name, category, detail, associated }) {
  if (!conceptNameAvailable(name)) {
    getElement('concept-form').querySelector('.status').textContent =
      'Enter a concept name that is unique in your atlas.';
    return;
  }
  const angle = activeMap.concepts.length * 2.39996;
  const id = createId();
  activeMap.concepts.push({
    id,
    name,
    category,
    detail,
    associated,
    x: 0.5 + 0.34 * Math.cos(angle),
    y: 0.5 + 0.34 * Math.sin(angle)
  });
  saveActiveMap();
  renderActiveMap();
  getElement('concept-dialog').close();
  chooseConcept(id);
  setRelationshipStatus('Concept added.');
}
function chooseConcept(id) {
  const field =
    getElement('source').value && getElement('source').value !== id
      ? getElement('target')
      : getElement('source');
  field.value = id;
  updateRelationshipForm();
  field.focus();
}
getElement('use-concept').onclick = () => {
  getElement('detail-dialog').close();
  chooseConcept(selectedConceptId);
};
getElement('remove-concept').onclick = () => {
  const item = findConcept(selectedConceptId);
  if (!item) return;
  archiveConcepts([item]);
  activeMap.concepts = activeMap.concepts.filter((entry) => entry !== item);
  activeMap.relations = activeMap.relations.filter(
    (link) => ![link.a, link.b, link.result].includes(item.id)
  );
  getElement('detail-dialog').close();
  saveActiveMap();
  renderActiveMap();
  setRelationshipStatus(
    item.name + ' removed from the map. It is available in the concept library.'
  );
  getElement(activeMap.concepts.length ? 'map-scroll' : 'open-library').focus();
};
getElement('reset-map').onclick = () => getElement('reset-dialog').showModal();
getElement('confirm-reset').onclick = () => {
  archiveConcepts(activeMap.concepts);
  activeMap.concepts = [];
  activeMap.relations = [];
  getElement('reset-dialog').close();
  saveActiveMap();
  renderActiveMap();
  setRelationshipStatus(
    'Map cleared. Your concepts are available in the concept library.'
  );
  getElement('open-library').focus();
};
getElement('type-form').onsubmit = (event) => {
  event.preventDefault();
  const name = getElement('type-name').value.trim();
  const feedback = event.currentTarget.querySelector('.status');
  if (
    !name ||
    activeMap.types.some(
      (item) => normalizeName(item.name) === normalizeName(name)
    )
  ) {
    feedback.textContent = 'Enter a relationship type with a unique name.';
    return;
  }
  const id = createId();
  const colors = ['#e5be83', '#86c8ba', '#e2aeca', '#c9cb9a'];
  activeMap.types.push({
    id,
    name,
    shape: getElement('type-shape').value,
    color: colors[(activeMap.types.length - 4) % colors.length]
  });
  saveActiveMap();
  renderActiveMap();
  getElement('type').value = id;
  updateRelationshipForm();
  getElement('type-dialog').close();
  getElement('type').focus();
  setRelationshipStatus('Relationship type added.');
};
function renderMapMode() {
  getElement('map-title').textContent = isRandomMap()
    ? 'Random selection'
    : 'Concept map';
  getElement('restore-map').hidden = !isRandomMap();
  mapCanvas.classList.toggle('random-map', isRandomMap());
  renderActiveMap();
}

function switchMap(nextMap) {
  if (!getElement('relation-list').hidden) getElement('list-toggle').click();
  activeMap = nextMap;
  for (const id of ['source', 'target', 'result', 'note'])
    getElement(id).value = '';
  setRelationshipStatus('');
  renderMapMode();
}

getElement('randomize-map').onclick = () => {
  const count = 5 + Math.floor(Math.random() * 16);
  const currentNames = new Set(
    activeMap.concepts.map((item) => normalizeName(item.name))
  );
  const alternatives = philosophyCatalog.filter(
    (item) => !currentNames.has(normalizeName(item.name))
  );
  const pool =
    alternatives.length >= count ? alternatives : [...philosophyCatalog];
  const available = new Set(pool.map((item) => item.name));
  const pairs = philosophyConnections.filter(
    (link) => !link.result && available.has(link.a) && available.has(link.b)
  );
  const first = pairs[Math.floor(Math.random() * pairs.length)];
  const selected = first
    ? pool.filter((item) => item.name === first.a || item.name === first.b)
    : [];
  const remaining = pool.filter((item) => !selected.includes(item));
  while (selected.length < count) {
    selected.push(
      remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0]
    );
  }
  const columns = count <= 9 ? 3 : 4;
  const rows = Math.ceil(count / columns);
  const concepts = selected.map((item, index) => ({
    ...item,
    id: createId(),
    x: ((index % columns) + 0.5) / columns,
    y: (Math.floor(index / columns) + 0.5) / rows
  }));
  const ids = new Map(concepts.map((item) => [item.name, item.id]));
  const relations = philosophyConnections
    .filter(
      (link) =>
        ids.has(link.a) &&
        ids.has(link.b) &&
        (!link.result || ids.has(link.result))
    )
    .map((link) => ({
      ...link,
      id: createId(),
      a: ids.get(link.a),
      b: ids.get(link.b),
      result: ids.get(link.result)
    }));
  switchMap({ concepts, relations, types: structuredClone(personalMap.types) });
  saveActiveMap();
};

getElement('restore-map').onclick = () => {
  try {
    localStorage.removeItem(randomStorageKey);
  } catch {}
  switchMap(personalMap);
  getElement('randomize-map').focus();
};

function planMapCopy(source, destination) {
  const concepts = [...destination.concepts];
  const types = [...destination.types];
  const relations = [...destination.relations];
  const destinationIdsByName = new Map(
    concepts.map((item) => [normalizeName(item.name), item.id])
  );
  const conceptIdMapping = new Map();
  for (const item of source.concepts) {
    const name = normalizeName(item.name);
    if (!destinationIdsByName.has(name)) {
      const id = createId();
      concepts.push({ ...item, id });
      destinationIdsByName.set(name, id);
    }
    conceptIdMapping.set(item.id, destinationIdsByName.get(name));
  }
  const knownTypes = new Map(types.map((item) => [item.id, item]));
  const sourceTypes = new Map(source.types.map((item) => [item.id, item]));
  const relationshipTypeIdMapping = new Map();
  const relationshipKey = (link) =>
    JSON.stringify([[link.a, link.b].sort(), link.type, link.result ?? null]);
  const existing = new Set(relations.map(relationshipKey));
  for (const link of source.relations) {
    const firstConceptId = conceptIdMapping.get(link.a);
    const secondConceptId = conceptIdMapping.get(link.b);
    const result = conceptIdMapping.get(link.result);
    const kind = sourceTypes.get(link.type);
    if (
      !firstConceptId ||
      !secondConceptId ||
      firstConceptId === secondConceptId ||
      !kind ||
      (kind.shape === 'synthesis' &&
        (!result || result === firstConceptId || result === secondConceptId))
    )
      continue;
    if (!relationshipTypeIdMapping.has(kind.id)) {
      const current = knownTypes.get(kind.id);
      const id =
        current && (current.shape !== kind.shape || current.name !== kind.name)
          ? (types.find(
              (item) => item.shape === kind.shape && item.name === kind.name
            )?.id ?? createId())
          : kind.id;
      if (!knownTypes.has(id)) {
        const definition = { ...kind, id };
        types.push(definition);
        knownTypes.set(id, definition);
      }
      relationshipTypeIdMapping.set(kind.id, id);
    }
    const copy = {
      ...link,
      a: firstConceptId,
      b: secondConceptId,
      result,
      type: relationshipTypeIdMapping.get(kind.id)
    };
    const signature = relationshipKey(copy);
    if (existing.has(signature)) continue;
    existing.add(signature);
    relations.push({ ...copy, id: createId() });
  }
  return {
    map: { ...destination, concepts, types, relations },
    conceptCount: concepts.length - destination.concepts.length,
    relationshipCount: relations.length - destination.relations.length
  };
}

function copySummary({ conceptCount, relationshipCount }) {
  return (
    conceptCount +
    (conceptCount === 1 ? ' concept' : ' concepts') +
    ' and ' +
    relationshipCount +
    (relationshipCount === 1 ? ' relationship' : ' relationships')
  );
}
getElement('copy-to-my-map').onclick = () => {
  if (!isRandomMap() || !activeMap.concepts.length) return;
  const plan = planMapCopy(activeMap, personalMap);
  const hasChanges = plan.conceptCount || plan.relationshipCount;
  getElement('copy-map-message').textContent = hasChanges
    ? 'Add ' + copySummary(plan) + ' to My map? Existing items will be kept.'
    : 'All concepts and relationships from this random map are already in My map.';
  getElement('copy-map-status').textContent = '';
  getElement('confirm-copy-map').disabled = !hasChanges;
  getElement('copy-map-dialog').showModal();
};

getElement('confirm-copy-map').onclick = () => {
  if (!isRandomMap()) return;
  const plan = planMapCopy(activeMap, personalMap);
  if (!plan.conceptCount && !plan.relationshipCount) return;
  if (!saveMap(storageKey, plan.map)) {
    getElement('copy-map-status').textContent =
      'The copy could not be saved to My map in this browser.';
    return;
  }
  personalMap = plan.map;
  getElement('copy-map-dialog').close();
  setRelationshipStatus('Copied ' + copySummary(plan) + ' to My map.');
};

const mapMenu = getElement('map-menu');
for (const id of ['list-toggle', 'reset-map']) {
  getElement(id).addEventListener('click', (event) => {
    mapMenu.open = false;
    if (id === 'list-toggle' && event.isTrusted)
      getElement('map-menu-toggle').focus();
  });
}
mapMenu.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !mapMenu.open) return;
  mapMenu.open = false;
  getElement('map-menu-toggle').focus();
});
document.addEventListener('click', (event) => {
  if (mapMenu.open && !mapMenu.contains(event.target)) mapMenu.open = false;
});

renderMapMode();
getElement('type').value = 'related';
updateRelationshipForm();
new ResizeObserver(() => updateNodeAnchors(true)).observe(mapCanvas);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) simulation?.stop();
  else resumeLayout(0.35);
});
if (!d3)
  setRelationshipStatus(
    'The graph motion library could not load. The concept and relationship forms are still available.'
  );
