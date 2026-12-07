const $ = id => document.getElementById(id);
const seed = {
  concepts: [
    { id: 'freedom', name: 'Free will', category: 'Metaphysics', detail: 'The capacity to choose and act freely.', x: .23, y: .24 },
    { id: 'cause', name: 'Determinism', category: 'Metaphysics', detail: 'Given prior conditions and the laws of nature, only one future is possible.', x: .75, y: .24 },
    { id: 'compat', name: 'Compatibilism', category: 'Metaphysics', detail: 'The view that free will and determinism can coexist.', x: .49, y: .54 },
    { id: 'agency', name: 'Moral responsibility', category: 'Ethics', detail: 'Being accountable for actions and their effects.', x: .22, y: .79 },
    { id: 'justice', name: 'Justice', category: 'Political philosophy', detail: 'Questions about what people are owed and what makes institutions fair.', x: .77, y: .77 }
  ],
  types: [
    { id: 'opposites', name: 'Opposes', shape: 'pair', color: '#e8a393' },
    { id: 'equals', name: 'Is equivalent to', shape: 'pair', color: '#cbdc8e' },
    { id: 'related', name: 'Relates to', shape: 'pair', color: '#a9c0e0' },
    { id: 'synthesis', name: 'Combines into', shape: 'synthesis', color: '#d5adea' }
  ],
  relations: [
    { id: 'r1', a: 'freedom', b: 'cause', type: 'opposites', note: 'Incompatibilists hold that determinism rules out free will.' },
    { id: 'r2', a: 'freedom', b: 'cause', result: 'compat', type: 'synthesis', note: 'Compatibilism argues that choices can be free in a deterministic world.' },
    { id: 'r3', a: 'freedom', b: 'agency', type: 'grounding', note: 'Accounts of moral responsibility often ask what kind of freedom an agent needs.' },
    { id: 'r4', a: 'agency', b: 'justice', type: 'grounding', note: 'Responsibility can inform judgments about fair treatment and punishment.' }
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
].map(item => ({ ...item, shape: 'pair' }));

function upgradeRelationshipTypes(map) {
  const knownTypes = new Map(map.types.map(item => [item.id, item]));
  for (const item of [...seed.types, ...relatedTypes]) {
    const saved = knownTypes.get(item.id);
    if (!saved) map.types.push({ ...item });
    else saved.name = item.name;
  }
  const names = new Map(map.concepts.map(item => [item.id, item.name]));
  for (const link of map.relations) {
    if (link.type !== 'related') continue;
    const starter = seed.relations.find(item => item.id === link.id && item.a === link.a &&
      item.b === link.b && item.note === link.note);
    const a = names.get(link.a);
    const b = names.get(link.b);
    const catalogMatch = philosophyConnections.find(item => relatedTypes.some(kind => kind.id === item.type) &&
      item.note === link.note && ((item.a === a && item.b === b) || (item.a === b && item.b === a)));
    const kind = starter?.type ?? catalogMatch?.type;
    if (kind && !map.relations.some(item => item.type === kind &&
      ((item.a === link.a && item.b === link.b) || (item.a === link.b && item.b === link.a)))) link.type = kind;
  }
  return map;
}
function readMap(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved?.concepts) && saved.types?.length && Array.isArray(saved.relations)) return upgradeRelationshipTypes(saved);
  } catch {}
}
let personalMap = readMap(storageKey) ?? upgradeRelationshipTypes(structuredClone(seed));
let data = readMap(randomStorageKey) ?? personalMap;
const isRandomMap = () => data !== personalMap;
function saveMap(key, map) {
  try {
    localStorage.setItem(key, JSON.stringify(map));
    return true;
  } catch {
    document.querySelector('.footer').textContent = 'Browser storage is unavailable. Changes are kept until you close this page.';
    return false;
  }
}
function save() {
  saveMap(isRandomMap() ? randomStorageKey : storageKey, data);
}
function archiveConcepts(items) {
  const archived = new Map((personalMap.archivedConcepts ?? []).map(item => [item.name, item]));
  for (const { name, category, detail, associated } of items) {
    archived.set(name, { name, category, detail, associated });
  }
  personalMap.archivedConcepts = [...archived.values()];
  if (isRandomMap()) saveMap(storageKey, personalMap);
}
const normalize = text => text.toLocaleLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const concept = id => data.concepts.find(item => item.id === id);
const type = id => data.types.find(item => item.id === id);
const unique = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
const status = message => { $('status').textContent = message; };
const world = $('map');
const graphNodes = new Map();
let edges = [];
let activeConcept;
const d3 = window.d3;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const linkForce = d3?.forceLink().id(node => node.id).distance(190).strength(.12);
const simulation = d3?.forceSimulation([])
  .force('links', linkForce)
  .force('charge', d3.forceManyBody().strength(-130))
  .force('collision', d3.forceCollide(76))
  .force('homeX', d3.forceX(node => node.homeX).strength(.27))
  .force('homeY', d3.forceY(node => node.homeY).strength(.27))
  .velocityDecay(.52).on('tick', draw).stop();
let draggingNode = false;
function resumeLayout(minimumAlpha = 0) {
  if (!simulation || draggingNode || reducedMotion.matches || proposalDialog.open || !world.clientWidth) return;
  simulation.alpha(Math.max(simulation.alpha(), minimumAlpha)).restart();
}
function keepInBounds(x, y, node) {
  const wide = node.button.offsetWidth / 2 + 5;
  const tall = node.button.offsetHeight / 2 + 5;
  return [clamp(x, wide, world.clientWidth - wide), clamp(y, tall, world.clientHeight - tall)];
}
const drag = d3?.drag().container(() => world).clickDistance(4)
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
    node.dragMoved ||= Math.hypot(event.x - node.dragOrigin.x, event.y - node.dragOrigin.y) > 8;
    [node.x, node.y] = keepInBounds(event.x, event.y, node);
    node.fx = node.x;
    node.fy = node.y;
    draw();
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
      draw();
      if (target) proposeRelationship(node.id, target.id);
    } else if (node.dragMoved) {
      rememberPosition(node);
    }
    resumeLayout(node.dragMoved && !target && !cancelled ? .35 : 0);
  });
function dropTarget(node) {
  if (!node.dragMoved) return;
  let closest;
  let distance = Infinity;
  for (const candidate of graphNodes.values()) {
    if (candidate === node || candidate.button.classList.contains('dragging')) continue;
    const dx = node.x - candidate.x;
    const dy = node.y - candidate.y;
    if (Math.abs(dx) > candidate.button.offsetWidth / 2 || Math.abs(dy) > candidate.button.offsetHeight / 2) continue;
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
  const item = concept(node.id);
  item.x = node.x / world.clientWidth;
  item.y = node.y / world.clientHeight;
  updateHomes();
  save();
}
function draw() {
  if (!world.clientWidth) return;
  for (const node of graphNodes.values()) {
    [node.x, node.y] = keepInBounds(node.x, node.y, node);
    node.button.style.left = node.x + 'px';
    node.button.style.top = node.y + 'px';
  }
  for (const edge of edges) {
    const a = graphNodes.get(edge.relation.a);
    const b = graphNodes.get(edge.relation.b);
    const result = graphNodes.get(edge.relation.result);
    const x = (a.x + b.x) / 2;
    const y = (a.y + b.y) / 2;
    if (result) {
      const joinX = x + (result.x - x) * .43;
      const joinY = y + (result.y - y) * .43;
      edge.path.setAttribute('d', 'M'+a.x+','+a.y+' L'+joinX+','+joinY+' L'+b.x+','+b.y+' M'+joinX+','+joinY+' L'+result.x+','+result.y);
      edge.junction.setAttribute('cx', joinX);
      edge.junction.setAttribute('cy', joinY);
      edge.label.setAttribute('x', (joinX + result.x) / 2 + 12);
      edge.label.setAttribute('y', (joinY + result.y) / 2 + edge.offset);
    } else {
      edge.path.setAttribute('d', 'M'+a.x+','+a.y+' Q'+x+','+(y+edge.offset*2)+' '+b.x+','+b.y);
      edge.label.setAttribute('x', x);
      edge.label.setAttribute('y', y + edge.offset - 7);
    }
    edge.hit.setAttribute('d', edge.path.getAttribute('d'));
  }
}
function updateHomes(reset = false) {
  if (!world.clientWidth) return;
  for (const node of graphNodes.values()) {
    const item = concept(node.id);
    [node.homeX, node.homeY] = keepInBounds(item.x * world.clientWidth, item.y * world.clientHeight, node);
    if (reset || !Number.isFinite(node.x)) { node.x = node.homeX; node.y = node.homeY; }
  }
  simulation?.force('homeX').x(node => node.homeX);
  simulation?.force('homeY').y(node => node.homeY);
  draw();
}
function svg(tag, attributes, parent = $('edges')) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  parent.append(element);
  return element;
}
function relationshipLabel(relation) {
  const a = concept(relation.a).name;
  const b = concept(relation.b).name;
  return relation.result
    ? a + ' + ' + b + ' → ' + concept(relation.result).name
    : a + ' · ' + b;
}
function showRelationship(relation) {
  const kind = type(relation.type);
  const names = [relation.a, relation.b].map(id => normalize(concept(id).name));
  const result = relation.result ? normalize(concept(relation.result).name) : '';
  const libraryMatch = philosophyConnections.find(link => link.type === kind.id &&
    names.includes(normalize(link.a)) && names.includes(normalize(link.b)) &&
    normalize(link.result || '') === result);
  $('relationship-name').textContent = relationshipLabel(relation);
  $('relationship-kind').textContent = kind.name;
  $('relationship-explanation').textContent = relation.note?.trim() || libraryMatch?.note ||
    'No explanation has been recorded for this relationship.';
  $('relationship-dialog').showModal();
}
function showConcept(item) {
  activeConcept = item.id;
  $('detail-name').textContent = item.name;
  $('detail-category').textContent = item.category || 'Concept';
  $('detail-text').textContent = item.detail || 'No description yet.';
  const associated = item.associated || (typeof philosophyCatalog !== 'undefined' && philosophyCatalog.find(entry => normalize(entry.name) === normalize(item.name))?.associated);
  $('detail-associated').hidden = !associated;
  $('detail-associated').textContent = associated ? 'Associated philosophers and schools · ' + associated : '';
  $('detail-related').hidden = true;
  $('show-detail-related').textContent = 'Show related concepts';
  $('show-detail-related').setAttribute('aria-expanded', 'false');
  $('detail-related-status').textContent = '';
  $('detail-dialog').showModal();
}
function renderGraph() {
  const visibleItems = new Set(data.concepts);
  for (const [id, node] of graphNodes) {
    if (visibleItems.has(node.item)) continue;
    node.button.remove();
    graphNodes.delete(id);
  }
  for (const item of data.concepts) {
    if (graphNodes.has(item.id)) continue;
    const button = document.createElement('button');
    const category = document.createElement('small');
    category.textContent = item.category || 'Concept';
    button.append(item.name, category);
    button.addEventListener('click', () => showConcept(item));
    const node = { id: item.id, button, item };
    button.addEventListener('keydown', event => {
      const steps = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] };
      const step = steps[event.key];
      if (!step) return;
      event.preventDefault();
      [node.x, node.y] = keepInBounds(node.x + step[0], node.y + step[1], node);
      rememberPosition(node);
    });
    graphNodes.set(item.id, node);
    $('nodes').append(button);
    if (drag) d3.select(button).datum(node).call(drag);
  }
  $('edges').replaceChildren();
  const pairCounts = new Map();
  edges = data.relations.map(relation => {
    const kind = type(relation.type);
    const pair = [relation.a, relation.b, relation.result || ''].sort().join('|');
    const index = pairCounts.get(pair) || 0;
    pairCounts.set(pair, index + 1);
    const group = svg('g', { class: 'map-edge', role: 'button', tabindex: '0', 'aria-label': kind.name + ' · ' + relationshipLabel(relation) });
    const path = svg('path', { class: 'edge-line', fill: 'none', stroke: kind.color, 'stroke-width': 1.5, 'stroke-opacity': .78 }, group);
    const hit = svg('path', { class: 'edge-hit', fill: 'none', stroke: 'transparent', 'stroke-width': 18 }, group);
    const junction = relation.result ? svg('circle', { r: 4, fill: kind.color }, group) : null;
    const label = svg('text', { fill: kind.color, 'text-anchor': 'middle' }, group);
    label.textContent = kind.name;
    group.addEventListener('click', () => showRelationship(relation));
    group.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      showRelationship(relation);
    });
    const offset = index === 0 ? 0 : Math.ceil(index / 2) * 34 * (index % 2 ? -1 : 1);
    return { path, hit, junction, label, relation, offset };
  });
  updateHomes();
  if (simulation) {
    linkForce.links([]);
    simulation.nodes([...graphNodes.values()]);
    linkForce.links(data.relations.flatMap(r => r.result
      ? [{ source: r.a, target: r.result }, { source: r.b, target: r.result }]
      : [{ source: r.a, target: r.b }]));
    resumeLayout(.65);
  }
  highlight();
}
function highlight() {
  for (const node of graphNodes.values()) {
    node.button.classList.toggle('chosen', [$('source').value, $('target').value, $('result').value].includes(node.id));
  }
}
function renderList() {
  const list = $('relation-list');
  list.replaceChildren();
  if (!data.concepts.length) {
    list.textContent = 'Your map is empty. Add concepts from the library or create a new one.';
    return;
  }
  const ul = document.createElement('ul');
  for (const r of data.relations) {
    const row = document.createElement('li');
    const label = document.createElement('button');
    label.className = 'list-relationship';
    label.textContent = r.result
      ? concept(r.a).name + ' + ' + concept(r.b).name + ' → ' + concept(r.result).name + ' · ' + type(r.type).name
      : concept(r.a).name + ' · ' + type(r.type).name + ' · ' + concept(r.b).name;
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
  for (const item of data.concepts) {
    const button = document.createElement('button');
    button.className = 'list-concept';
    button.textContent = item.name;
    button.addEventListener('click', () => showConcept(item));
    list.append(button);
  }
}
function options(select, items, placeholder) {
  const before = select.value;
  select.replaceChildren(...(placeholder ? [new Option(placeholder, '')] : []), ...items.map(item => new Option(item.name, item.id)));
  if (items.some(item => item.id === before)) select.value = before;
}
function updateForm() {
  const isSynthesis = type($('type').value)?.shape === 'synthesis';
  $('synthesis').hidden = !isSynthesis;
  const result = $('result');
  result.required = isSynthesis;
  if (!isSynthesis) result.value = '';
  for (const option of result.options) {
    option.disabled = option.value !== '' && [$('source').value, $('target').value].includes(option.value);
    if (option.disabled && option.selected) result.value = '';
  }
  highlight();
}
function render() {
  $('map-empty').hidden = data.concepts.length > 0;
  $('copy-to-my-map').hidden = !isRandomMap() || !data.concepts.length;
  $('reset-map').disabled = !data.concepts.length;
  const legend = $('legend');
  const visibleTypes = new Set(data.relations.map(relation => relation.type));
  legend.classList.toggle('legend-empty', visibleTypes.size === 0);
  legend.replaceChildren(...data.types.filter(item => visibleTypes.has(item.id)).map(item => {
    const label = document.createElement('span');
    const dot = document.createElement('i');
    dot.style.setProperty('--color', item.color);
    label.append(dot, item.name);
    return label;
  }));
  $('counts').textContent = data.concepts.length + ' concepts · ' + data.relations.length + ' relationships';
  for (const [id, placeholder] of [['source','Select a concept'],['target','Select a concept'],['result','Select a result']]) options($(id), data.concepts, placeholder);
  options($('type'), data.types);
  updateForm();
  renderGraph();
  renderList();
}
function describe(a, b) {
  const shape = type($('type').value).shape;
  const existing = data.relations.find(r => [r.a, r.b].includes(a.id) && [r.a, r.b].includes(b.id) && type(r.type).shape === shape);
  if (existing) return { ...existing, explanation: 'Suggested from a connection already in your atlas.' };
  const names = [normalize(a.name), normalize(b.name)].sort().join('|');
  for (const link of philosophyConnections) {
    if (type(link.type).shape !== shape || [normalize(link.a), normalize(link.b)].sort().join('|') !== names) continue;
    const result = link.result && data.concepts.find(item => normalize(item.name) === normalize(link.result));
    if (link.result && !result) continue;
    return { type: link.type, note: link.note, result: result?.id, explanation: 'Suggested from the concept library.' };
  }
  const aliases = [a, b].map(item => normalize(item.name).replace(/^(the|a|an) /, ''));
  if (aliases[0] && aliases[0] === aliases[1]) return { type: 'equals', explanation: 'The names differ only by an article or punctuation. Check that they refer to the same idea.' };
  if (a.category && normalize(a.category) === normalize(b.category)) {
    return { type: 'related', note: 'Both concepts are filed under ' + a.category + '.', explanation: 'Suggested from the shared category.' };
  }
  return { type: 'related', explanation: 'This is a tentative suggestion. Add a note if you can describe the connection.' };
}
$('suggest').onclick = () => {
  const a = concept($('source').value);
  const b = concept($('target').value);
  if (!a || !b || a.id === b.id) return status('Choose two different concepts first.');
  const suggestion = describe(a, b);
  $('type').value = suggestion.type;
  updateForm();
  if (suggestion.result) $('result').value = suggestion.result;
  if (!$('note').value.trim() && suggestion.note) $('note').value = suggestion.note.slice(0, $('note').maxLength);
  highlight();
  status(suggestion.explanation);
};
const relationForm = $('relation-form');
const proposalDialog = $('proposal-dialog');
const proposalFields = ['source', 'target', 'type', 'result', 'note'];
let previousDraft;
let previousStatus;
let proposalSaved = false;
function proposeRelationship(a, b) {
  if (proposalDialog.open) return;
  previousDraft = proposalFields.map(id => $(id).value);
  previousStatus = $('status').textContent;
  proposalSaved = false;
  $('proposal-body').append(relationForm);
  $('source').value = a;
  $('target').value = b;
  $('result').value = '';
  $('note').value = '';
  $('type').value = 'related';
  $('suggest').click();
  proposalDialog.showModal();
  $('type').focus();
}
proposalDialog.addEventListener('close', () => {
  $('relation-editor').insertBefore(relationForm, $('new-type'));
  for (const [index, id] of proposalFields.entries()) $(id).value = previousDraft[index];
  updateForm();
  status(proposalSaved ? 'Relationship added.' : previousStatus);
  resumeLayout(proposalSaved ? .35 : 0);
});
relationForm.onsubmit = event => {
  event.preventDefault();
  const a = $('source').value;
  const b = $('target').value;
  const kind = type($('type').value);
  const result = kind.shape === 'synthesis' ? $('result').value : undefined;
  if (!concept(a) || !concept(b) || a === b) return status('Choose two different concepts.');
  if (kind.shape === 'synthesis' && (!concept(result) || [a,b].includes(result))) return status('Choose a distinct resulting concept.');
  if (data.relations.some(r => r.type === kind.id && r.result === result && [r.a,r.b].includes(a) && [r.a,r.b].includes(b))) return status('This relationship is already in your atlas.');
  data.relations.push({ id: unique(), a, b, result, type: kind.id, note: $('note').value.trim() });
  $('note').value = '';
  save();
  render();
  status('Relationship added.');
  if (proposalDialog.open) {
    proposalSaved = true;
    proposalDialog.close();
  }
};
for (const id of ['source','target','result','type']) $(id).onchange = () => { status(''); updateForm(); };
$('list-toggle').onclick = () => {
  const showingList = $('relation-list').hidden;
  $('relation-list').hidden = !showingList;
  $('map-scroll').hidden = showingList;
  $('list-toggle').textContent = showingList ? 'Map view' : 'List view';
  $('list-toggle').setAttribute('aria-pressed', String(showingList));
  if (!showingList) updateHomes();
};
for (const [button, dialog, form] of [['new-concept','concept-dialog','concept-form'],['new-type','type-dialog','type-form']]) {
  $(button).onclick = () => {
    $(form).reset();
    if (form === 'concept-form') $('concept-submit').textContent = 'Add concept';
    $(form).querySelector('.status').textContent = '';
    $(dialog).showModal();
  };
}
for (const button of document.querySelectorAll('[data-close]')) button.onclick = () => button.closest('dialog').close();
const conceptFields = { category: 'concept-category', detail: 'concept-detail', associated: 'concept-associated' };
const conceptDialog = $('concept-dialog');
let completionRequest;
function readConceptForm() {
  return { name: $('concept-name').value.trim(), ...Object.fromEntries(Object.entries(conceptFields).map(([field, id]) => [field, $(id).value.trim()])) };
}
function conceptNameAvailable(name) {
  return name && !data.concepts.some(item => item.name.toLocaleLowerCase() === name.toLocaleLowerCase());
}
function setCompletionBusy(busy) {
  for (const id of ['concept-name', ...Object.values(conceptFields), 'concept-submit', 'skip-completion']) $(id).disabled = busy;
}
conceptDialog.addEventListener('close', () => {
  completionRequest?.abort();
  completionRequest = undefined;
  setCompletionBusy(false);
});
$('skip-completion').onclick = () => {
  if ($('concept-form').reportValidity()) saveEnteredConcept(readConceptForm());
};
$('concept-form').onsubmit = async event => {
  event.preventDefault();
  const draft = readConceptForm();
  const feedback = event.currentTarget.querySelector('.status');
  if (!conceptNameAvailable(draft.name)) {
    feedback.textContent = 'Enter a concept name that is unique in your atlas.';
    return;
  }
  const missing = Object.keys(conceptFields).filter(field => !draft[field]);
  if (!missing.length || $('concept-submit').textContent === 'Save concept') {
    saveEnteredConcept(draft);
    return;
  }
  if (completionRequest) return;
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
      $(conceptFields[field]).value = suggestions[field];
      filled++;
    }
    if (!filled) throw new Error('The model returned no suggestions for these fields.');
    feedback.textContent = 'Review the suggested details, then save the concept.';
    $('concept-submit').textContent = 'Save concept';
  } catch (error) {
    if (completionRequest === request) feedback.textContent = (error.message || 'AI completion is unavailable.') + ' You can fill the fields yourself or add the concept as entered.';
  } finally {
    if (completionRequest === request) {
      completionRequest = undefined;
      setCompletionBusy(false);
    }
  }
};
$('concept-name').addEventListener('input', () => {
  $('concept-submit').textContent = 'Add concept';
});
function saveEnteredConcept({ name, category, detail, associated }) {
  if (!conceptNameAvailable(name)) {
    $('concept-form').querySelector('.status').textContent = 'Enter a concept name that is unique in your atlas.';
    return;
  }
  const angle = data.concepts.length * 2.39996;
  const id = unique();
  data.concepts.push({ id, name, category, detail, associated, x: .5 + .34 * Math.cos(angle), y: .5 + .34 * Math.sin(angle) });
  save();
  render();
  $('concept-dialog').close();
  chooseConcept(id);
  status('Concept added.');
}
function chooseConcept(id) {
  const field = $('source').value && $('source').value !== id ? $('target') : $('source');
  field.value = id;
  updateForm();
  field.focus();
}
$('use-concept').onclick = () => {
  $('detail-dialog').close();
  chooseConcept(activeConcept);
};
$('remove-concept').onclick = () => {
  const item = concept(activeConcept);
  if (!item) return;
  archiveConcepts([item]);
  data.concepts = data.concepts.filter(entry => entry !== item);
  data.relations = data.relations.filter(link => ![link.a, link.b, link.result].includes(item.id));
  $('detail-dialog').close();
  save();
  render();
  status(item.name + ' removed from the map. It is available in the concept library.');
  $(data.concepts.length ? 'map-scroll' : 'open-library').focus();
};
$('reset-map').onclick = () => $('reset-dialog').showModal();
$('confirm-reset').onclick = () => {
  archiveConcepts(data.concepts);
  data.concepts = [];
  data.relations = [];
  $('reset-dialog').close();
  save();
  render();
  status('Map cleared. Your concepts are available in the concept library.');
  $('open-library').focus();
};
$('type-form').onsubmit = event => {
  event.preventDefault();
  const name = $('type-name').value.trim();
  const feedback = event.currentTarget.querySelector('.status');
  if (!name || data.types.some(item => normalize(item.name) === normalize(name))) {
    feedback.textContent = 'Enter a relationship type with a unique name.';
    return;
  }
  const id = unique();
  const colors = ['#e5be83','#86c8ba','#e2aeca','#c9cb9a'];
  data.types.push({ id, name, shape: $('type-shape').value, color: colors[(data.types.length - 4) % colors.length] });
  save();
  render();
  $('type').value = id;
  updateForm();
  $('type-dialog').close();
  $('type').focus();
  status('Relationship type added.');
};
function renderMapMode() {
  $('map-title').textContent = isRandomMap() ? 'Random selection' : 'Concept map';
  $('restore-map').hidden = !isRandomMap();
  world.classList.toggle('random-map', isRandomMap());
  render();
}

function switchMap(nextMap) {
  if (!$('relation-list').hidden) $('list-toggle').click();
  data = nextMap;
  for (const id of ['source', 'target', 'result', 'note']) $(id).value = '';
  status('');
  renderMapMode();
}

$('randomize-map').onclick = () => {
  const count = 5 + Math.floor(Math.random() * 16);
  const currentNames = new Set(data.concepts.map(item => normalize(item.name)));
  const alternatives = philosophyCatalog.filter(item => !currentNames.has(normalize(item.name)));
  const pool = alternatives.length >= count ? alternatives : [...philosophyCatalog];
  const available = new Set(pool.map(item => item.name));
  const pairs = philosophyConnections.filter(link => !link.result && available.has(link.a) && available.has(link.b));
  const first = pairs[Math.floor(Math.random() * pairs.length)];
  const selected = first ? pool.filter(item => item.name === first.a || item.name === first.b) : [];
  const remaining = pool.filter(item => !selected.includes(item));
  while (selected.length < count) {
    selected.push(remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0]);
  }
  const columns = count <= 9 ? 3 : 4;
  const rows = Math.ceil(count / columns);
  const concepts = selected.map((item, index) => ({
    ...item, id: unique(), x: (index % columns + .5) / columns, y: (Math.floor(index / columns) + .5) / rows
  }));
  const ids = new Map(concepts.map(item => [item.name, item.id]));
  const relations = philosophyConnections.filter(link => ids.has(link.a) && ids.has(link.b) && (!link.result || ids.has(link.result)))
    .map(link => ({ ...link, id: unique(), a: ids.get(link.a), b: ids.get(link.b), result: ids.get(link.result) }));
  switchMap({ concepts, relations, types: structuredClone(personalMap.types) });
  save();
};

$('restore-map').onclick = () => {
  try { localStorage.removeItem(randomStorageKey); } catch {}
  switchMap(personalMap);
  $('randomize-map').focus();
};

function planMapCopy(source, destination) {
  const concepts = [...destination.concepts];
  const types = [...destination.types];
  const relations = [...destination.relations];
  const names = new Map(concepts.map(item => [normalize(item.name), item.id]));
  const ids = new Map();
  for (const item of source.concepts) {
    const name = normalize(item.name);
    if (!names.has(name)) {
      const id = unique();
      concepts.push({ ...item, id });
      names.set(name, id);
    }
    ids.set(item.id, names.get(name));
  }
  const knownTypes = new Map(types.map(item => [item.id, item]));
  const sourceTypes = new Map(source.types.map(item => [item.id, item]));
  const typeIds = new Map();
  const key = link => JSON.stringify([[link.a, link.b].sort(), link.type, link.result ?? null]);
  const existing = new Set(relations.map(key));
  for (const link of source.relations) {
    const a = ids.get(link.a);
    const b = ids.get(link.b);
    const result = ids.get(link.result);
    const kind = sourceTypes.get(link.type);
    if (!a || !b || a === b || !kind ||
      (kind.shape === 'synthesis' && (!result || result === a || result === b))) continue;
    if (!typeIds.has(kind.id)) {
      const current = knownTypes.get(kind.id);
      const id = current && (current.shape !== kind.shape || current.name !== kind.name)
        ? types.find(item => item.shape === kind.shape && item.name === kind.name)?.id ?? unique()
        : kind.id;
      if (!knownTypes.has(id)) {
        const definition = { ...kind, id };
        types.push(definition);
        knownTypes.set(id, definition);
      }
      typeIds.set(kind.id, id);
    }
    const copy = { ...link, a, b, result, type: typeIds.get(kind.id) };
    const signature = key(copy);
    if (existing.has(signature)) continue;
    existing.add(signature);
    relations.push({ ...copy, id: unique() });
  }
  return {
    map: { ...destination, concepts, types, relations },
    conceptCount: concepts.length - destination.concepts.length,
    relationshipCount: relations.length - destination.relations.length
  };
}

function copySummary({ conceptCount, relationshipCount }) {
  return conceptCount + (conceptCount === 1 ? ' concept' : ' concepts') +
    ' and ' + relationshipCount + (relationshipCount === 1 ? ' relationship' : ' relationships');
}
$('copy-to-my-map').onclick = () => {
  if (!isRandomMap() || !data.concepts.length) return;
  const plan = planMapCopy(data, personalMap);
  const hasChanges = plan.conceptCount || plan.relationshipCount;
  $('copy-map-message').textContent = hasChanges
    ? 'Add ' + copySummary(plan) + ' to My map? Existing items will be kept.'
    : 'All concepts and relationships from this random map are already in My map.';
  $('copy-map-status').textContent = '';
  $('confirm-copy-map').disabled = !hasChanges;
  $('copy-map-dialog').showModal();
};

$('confirm-copy-map').onclick = () => {
  if (!isRandomMap()) return;
  const plan = planMapCopy(data, personalMap);
  if (!plan.conceptCount && !plan.relationshipCount) return;
  if (!saveMap(storageKey, plan.map)) {
    $('copy-map-status').textContent = 'The copy could not be saved to My map in this browser.';
    return;
  }
  personalMap = plan.map;
  $('copy-map-dialog').close();
  status('Copied ' + copySummary(plan) + ' to My map.');
};

const mapMenu = $('map-menu');
for (const id of ['list-toggle', 'reset-map']) {
  $(id).addEventListener('click', event => {
    mapMenu.open = false;
    if (id === 'list-toggle' && event.isTrusted) $('map-menu-toggle').focus();
  });
}
mapMenu.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !mapMenu.open) return;
  mapMenu.open = false;
  $('map-menu-toggle').focus();
});
document.addEventListener('click', event => {
  if (mapMenu.open && !mapMenu.contains(event.target)) mapMenu.open = false;
});

renderMapMode();
$('type').value = 'related';
updateForm();
new ResizeObserver(() => updateHomes(true)).observe(world);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) simulation?.stop();
  else resumeLayout(.35);
});
if (!d3) status('The graph motion library could not load. The concept and relationship forms are still available.');
