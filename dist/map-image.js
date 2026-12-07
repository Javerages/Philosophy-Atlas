function paintMapImage(canvas) {
  const width = world.clientWidth;
  const height = world.clientHeight;
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.fillStyle = getComputedStyle($('map-scroll')).backgroundColor;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#36392d';
  for (let y = 10; y < height; y += 20) {
    for (let x = 10; x < width; x += 20) ctx.fillRect(x, y, 1, 1);
  }
  ctx.textAlign = 'center';
  for (const { path, junction, label } of edges) {
    const route = path.getAttribute('d');
    if (!route) continue;
    const color = path.getAttribute('stroke');
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke(new Path2D(route));
    ctx.fillStyle = color;
    if (junction) {
      ctx.beginPath();
      ctx.arc(Number(junction.getAttribute('cx')), Number(junction.getAttribute('cy')), 4, 0, Math.PI * 2);
      ctx.fill();
    }
    const x = Number(label.getAttribute('x'));
    const y = Number(label.getAttribute('y'));
    ctx.font = 'bold 11px system-ui';
    ctx.strokeStyle = '#171914';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeText(label.textContent, x, y);
    ctx.fillText(label.textContent, x, y);
  }
  for (const { button, item, x, y } of graphNodes.values()) {
    const style = getComputedStyle(button);
    const cardWidth = button.offsetWidth;
    const cardHeight = button.offsetHeight;
    ctx.beginPath();
    ctx.roundRect(x - cardWidth / 2, y - cardHeight / 2, cardWidth, cardHeight, 8);
    ctx.fillStyle = style.backgroundColor;
    ctx.fill();
    ctx.strokeStyle = style.borderTopColor;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = style.fontSize + ' ' + style.fontFamily;
    ctx.fillStyle = style.color;
    const lines = [''];
    for (const word of item.name.split(/\s+/)) {
      const current = lines.at(-1);
      const next = current ? current + ' ' + word : word;
      if (current && ctx.measureText(next).width > cardWidth - 14) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    const lineHeight = parseFloat(style.fontSize);
    const firstBaseline = y - (lines.length - 1) * lineHeight / 2;
    lines.forEach((line, index) => ctx.fillText(line, x, firstBaseline + index * lineHeight, cardWidth - 14));
    ctx.font = '500 10px system-ui';
    ctx.fillStyle = '#c2caab';
    ctx.fillText((item.category || 'Concept').toUpperCase(), x, firstBaseline + (lines.length - 1) * lineHeight + 15, cardWidth - 14);
  }
  if (!graphNodes.size) {
    ctx.fillStyle = '#b1b4a5';
    ctx.font = '16px system-ui';
    ctx.fillText('Your map is empty.', width / 2, height / 2);
  }
}

$('export-map-image').onclick = () => {
  const canvas = document.createElement('canvas');
  paintMapImage(canvas);
  canvas.toBlob(blob => {
    if (!blob) {
      $('map-export-status').textContent = 'The map image could not be generated.';
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'philosophy-atlas-map.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
};

