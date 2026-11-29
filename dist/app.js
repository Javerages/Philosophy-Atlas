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
    { id: 'opposites', name: 'Opposites', shape: 'pair', color: '#e8a393' },
    { id: 'equals', name: 'Equals', shape: 'pair', color: '#cbdc8e' },
    { id: 'related', name: 'Related', shape: 'pair', color: '#a9c0e0' },
    { id: 'synthesis', name: 'Synthesis', shape: 'synthesis', color: '#d5adea' }
  ],
  relations: [
    { id: 'r1', a: 'freedom', b: 'cause', type: 'opposites', note: 'Incompatibilists hold that determinism rules out free will.' },
    { id: 'r2', a: 'freedom', b: 'cause', result: 'compat', type: 'synthesis', note: 'Compatibilism argues that choices can be free in a deterministic world.' },
    { id: 'r3', a: 'freedom', b: 'agency', type: 'related', note: 'Accounts of moral responsibility often ask what kind of freedom an agent needs.' },
    { id: 'r4', a: 'agency', b: 'justice', type: 'related', note: 'Responsibility can inform judgments about fair treatment and punishment.' }
  ]
};
const storageKey = 'philosophy-atlas-v1';
let data = structuredClone(seed);
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.concepts?.length && saved.types?.length && Array.isArray(saved.relations)) data = saved;
} catch {}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(data)); }
  catch { document.querySelector('.footer').textContent = 'Browser storage is unavailable. Changes are kept until you close this page.'; }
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
function keepInBounds(x, y, node) {
  const wide = node.button.offsetWidth / 2 + 5;
  const tall = node.button.offsetHeight / 2 + 5;
  return [clamp(x, wide, world.clientWidth - wide), clamp(y, tall, world.clientHeight - tall)];
}
const drag = d3?.drag().container(() => world).clickDistance(4)
  .subject((event, node) => ({ x: node.x, y: node.y }))
  .on('start', (event, node) => {
    node.fx = node.x;
    node.fy = node.y;
    node.button.classList.add('dragging');
    if (!event.active && !reducedMotion.matches) simulation.alphaTarget(.17).restart();
  })
  .on('drag', (event, node) => {
    [node.x, node.y] = keepInBounds(event.x, event.y, node);
    node.fx = node.x;
    node.fy = node.y;
    draw();
  })
  .on('end', (event, node) => {
    if (!event.active) simulation.alphaTarget(0);
    node.button.classList.remove('dragging');
    node.fx = node.fy = null;
    rememberPosition(node);
  });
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
function svg(tag, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  $('edges').append(element);
  return element;
}
function showConcept(item) {
  activeConcept = item.id;
  $('detail-name').textContent = item.name;
  $('detail-category').textContent = item.category || 'Concept';
  $('detail-text').textContent = item.detail || 'No description yet.';
  const associated = item.associated || (typeof philosophyCatalog !== 'undefined' && philosophyCatalog.find(entry => normalize(entry.name) === normalize(item.name))?.associated);
  $('detail-associated').hidden = !associated;
  $('detail-associated').textContent = associated ? 'Associated philosophers and schools · ' + associated : '';
  $('detail-dialog').showModal();
}
function renderGraph() {
  for (const item of data.concepts) {
    if (graphNodes.has(item.id)) continue;
    const button = document.createElement('button');
    const category = document.createElement('small');
    category.textContent = item.category || 'Concept';
    button.append(item.name, category);
    button.addEventListener('click', () => showConcept(item));
    const node = { id: item.id, button };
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
    const path = svg('path', { fill: 'none', stroke: kind.color, 'stroke-width': 1.5, 'stroke-opacity': .78 });
    const junction = relation.result ? svg('circle', { r: 4, fill: kind.color }) : null;
    const label = svg('text', { fill: kind.color, 'text-anchor': 'middle' });
    label.textContent = kind.name;
    const offset = index === 0 ? 0 : Math.ceil(index / 2) * 34 * (index % 2 ? -1 : 1);
    return { path, junction, label, relation, offset };
  });
  updateHomes();
  if (simulation) {
    linkForce.links([]);
    simulation.nodes([...graphNodes.values()]);
    linkForce.links(data.relations.flatMap(r => r.result
      ? [{ source: r.a, target: r.result }, { source: r.b, target: r.result }]
      : [{ source: r.a, target: r.b }]));
    if (!reducedMotion.matches && world.clientWidth) simulation.alpha(.65).restart();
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
  const ul = document.createElement('ul');
  for (const r of data.relations) {
    const row = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = r.result
      ? concept(r.a).name + ' + ' + concept(r.b).name + ' → ' + concept(r.result).name + ' · ' + type(r.type).name
      : concept(r.a).name + ' · ' + type(r.type).name + ' · ' + concept(r.b).name;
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
  const legend = $('legend');
  legend.replaceChildren(...data.types.map(item => {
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
  const existing = data.relations.find(r => [r.a, r.b].includes(a.id) && [r.a, r.b].includes(b.id) && type(r.type).shape === type($('type').value).shape);
  if (existing) return { ...existing, explanation: 'Suggested from a connection already in your atlas.' };
  const names = [normalize(a.name), normalize(b.name)].sort().join('|');
  const known = {
    'empiricism|rationalism': ['opposites', 'These traditions differ over how much knowledge depends on sense experience.'],
    'idealism|materialism': ['opposites', 'These positions offer different accounts of what is fundamental to reality.'],
    'deontology|duty ethics': ['equals', 'Duty ethics is a common name for deontological ethics.']
  }[names];
  if (known) return { type: known[0], note: known[1], explanation: 'Suggested from a starter example. Review the wording before adding.' };
  const aliases = [a, b].map(item => normalize(item.name).replace(/^(the|a|an) /, ''));
  if (aliases[0] && aliases[0] === aliases[1]) return { type: 'equals', explanation: 'The names differ only by an article or punctuation. Check that they refer to the same idea.' };
  if (a.category && normalize(a.category) === normalize(b.category)) {
    return { type: 'related', note: 'Both concepts are filed under ' + a.category + '.', explanation: 'Suggested from the shared category.' };
  }
  return { type: 'related', explanation: 'Related is a tentative starting point. Add a note if you can describe the connection.' };
}
$('suggest').onclick = () => {
  const a = concept($('source').value);
  const b = concept($('target').value);
  if (!a || !b || a.id === b.id) return status('Choose two different concepts first.');
  const suggestion = describe(a, b);
  $('type').value = suggestion.type;
  updateForm();
  if (suggestion.result) $('result').value = suggestion.result;
  if (!$('note').value.trim() && suggestion.note) $('note').value = suggestion.note;
  highlight();
  status(suggestion.explanation);
};
$('relation-form').onsubmit = event => {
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
render();
$('type').value = 'related';
updateForm();
new ResizeObserver(() => updateHomes(true)).observe(world);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) simulation?.stop();
  else simulation?.alpha(.35).restart();
});
if (!d3) status('The graph motion library could not load. The concept and relationship forms are still available.');
