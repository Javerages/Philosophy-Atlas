function paintMapImage(canvas) {
  const width = mapCanvas.clientWidth;
  const height = mapCanvas.clientHeight;
  canvas.width = width * 2;
  canvas.height = height * 2;
  const context = canvas.getContext('2d');
  context.scale(2, 2);
  context.fillStyle = getComputedStyle(
    getElement('map-scroll')
  ).backgroundColor;
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#36392d';
  for (let y = 10; y < height; y += 20) {
    for (let x = 10; x < width; x += 20) context.fillRect(x, y, 1, 1);
  }
  context.textAlign = 'center';
  for (const { path, junction, label } of graphEdges) {
    const edgePath = path.getAttribute('d');
    if (!edgePath) continue;
    const color = path.getAttribute('stroke');
    context.strokeStyle = color;
    context.lineWidth = 1.5;
    context.stroke(new Path2D(edgePath));
    context.fillStyle = color;
    if (junction) {
      context.beginPath();
      context.arc(
        Number(junction.getAttribute('cx')),
        Number(junction.getAttribute('cy')),
        4,
        0,
        Math.PI * 2
      );
      context.fill();
    }
    const x = Number(label.getAttribute('x'));
    const y = Number(label.getAttribute('y'));
    context.font = 'bold 11px system-ui';
    context.strokeStyle = '#171914';
    context.lineWidth = 4;
    context.lineJoin = 'round';
    context.strokeText(label.textContent, x, y);
    context.fillText(label.textContent, x, y);
  }
  for (const { button, item, x, y } of graphNodes.values()) {
    const style = getComputedStyle(button);
    const cardWidth = button.offsetWidth;
    const cardHeight = button.offsetHeight;
    context.beginPath();
    context.roundRect(
      x - cardWidth / 2,
      y - cardHeight / 2,
      cardWidth,
      cardHeight,
      8
    );
    context.fillStyle = style.backgroundColor;
    context.fill();
    context.strokeStyle = style.borderTopColor;
    context.lineWidth = 1;
    context.stroke();
    context.font = style.fontSize + ' ' + style.fontFamily;
    context.fillStyle = style.color;
    const lines = [''];
    for (const word of item.name.split(/\s+/)) {
      const currentLine = lines.at(-1);
      const candidateLine = currentLine ? currentLine + ' ' + word : word;
      if (
        currentLine &&
        context.measureText(candidateLine).width > cardWidth - 14
      )
        lines.push(word);
      else lines[lines.length - 1] = candidateLine;
    }
    const lineHeight = parseFloat(style.fontSize);
    const firstBaseline = y - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, index) =>
      context.fillText(
        line,
        x,
        firstBaseline + index * lineHeight,
        cardWidth - 14
      )
    );
    context.font = '500 10px system-ui';
    context.fillStyle = '#c2caab';
    context.fillText(
      (item.category || 'Concept').toUpperCase(),
      x,
      firstBaseline + (lines.length - 1) * lineHeight + 15,
      cardWidth - 14
    );
  }
  if (!graphNodes.size) {
    context.fillStyle = '#b1b4a5';
    context.font = '16px system-ui';
    context.fillText('Your map is empty.', width / 2, height / 2);
  }
}

getElement('export-map-image').onclick = () => {
  const canvas = document.createElement('canvas');
  paintMapImage(canvas);
  canvas.toBlob((blob) => {
    if (!blob) {
      getElement('map-export-status').textContent =
        'The map image could not be generated.';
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
