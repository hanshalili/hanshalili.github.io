(() => {
  const canvas = document.getElementById('terrain-map');
  const context = canvas.getContext('2d');
  if (!context) return;

  const level = document.getElementById('water-level');
  const height = document.getElementById('water-height');
  const coverage = document.getElementById('water-coverage');
  const cells = 144;
  const columns = cells + 1;
  const initialLevel = Number(level.defaultValue);

  function elevationAt(x, y) {
    const peak = (centerX, centerY, width) =>
      Math.exp(-((x - centerX) ** 2 + (y - centerY) ** 2) / width);

    const ridge = peak(-0.28, -0.26, 0.22)
      + 0.65 * peak(0.38, -0.39, 0.12)
      + 0.55 * peak(-0.52, 0.38, 0.09)
      + 0.42 * peak(0.37, 0.21, 0.08);

    let rock = 0;
    for (let octave = 1; octave <= 5; octave += 1) {
      const frequency = 2 ** octave * 2.7;
      rock += 0.32 / octave ** 1.65 * Math.abs(
        Math.sin(frequency * x + 2 * Math.cos(y * frequency * 0.56))
        * Math.cos(y * frequency + Math.sin(x * frequency)),
      );
    }
    return (0.03 + ridge * (0.69 + rock) + 0.3 * rock) * (1 - x ** 6) * (1 - y ** 6);
  }

  const elevations = [];
  for (let row = 0; row <= cells; row += 1) {
    for (let column = 0; column <= cells; column += 1) {
      elevations.push(elevationAt(2 * column / cells - 1, 2 * row / cells - 1));
    }
  }
  const peak = Math.max(...elevations);
  const grid = elevations.map(elevation => elevation * 100 / peak);

  function paint(waterline) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    const points = grid.map((elevation, index) => {
      const x = (index % columns) / cells;
      const y = Math.floor(index / columns) / cells;
      return {
        x: 600 + 565 * (x - y),
        y: 355 + 161 * (x + y) - Math.max(waterline, elevation) * 3.42,
        elevation,
      };
    });

    // Paint each quadrilateral from the back of the grid toward the viewer.
    for (let row = 0; row < cells; row += 1) {
      for (let column = 0; column < cells; column += 1) {
        const index = row * columns + column;
        const quad = [points[index], points[index + 1], points[index + columns + 1], points[index + columns]];
        const submerged = quad.every(point => point.elevation < waterline);
        const light = Math.max(30, Math.min(98, 82
          + (quad[1].elevation - quad[3].elevation) * 4 - quad[0].elevation * 0.14));

        context.beginPath();
        context.moveTo(quad[0].x, quad[0].y);
        for (const point of quad.slice(1)) context.lineTo(point.x, point.y);
        context.closePath();
        context.fillStyle = submerged ? '#bbf2fb' : 'hsl(228, 100%, ' + light + '%)';
        context.fill();
        context.lineWidth = submerged ? 0.75 : 1.35;
        context.strokeStyle = submerged ? '#6bbde9' : '#102fd0';
        context.stroke();
      }
    }
  }

  let pendingFrame;
  function update() {
    const waterline = Number(level.value);
    height.textContent = waterline + ' m';
    const submergedCount = grid.filter(elevation => elevation < waterline).length;
    coverage.textContent = (100 * submergedCount / grid.length).toFixed(1) + '% below';
    cancelAnimationFrame(pendingFrame);
    pendingFrame = requestAnimationFrame(() => paint(waterline));
  }

  level.addEventListener('input', update);
  document.getElementById('terrain-reset').addEventListener('click', () => {
    level.value = initialLevel;
    update();
  });

  document.getElementById('terrain-csv').addEventListener('click', () => {
    const waterline = Number(level.value);
    const rows = grid.map((elevation, index) => [
      index % columns, Math.floor(index / columns), elevation, elevation < waterline,
    ].join(','));
    const csv = ['x,y,height_m,below_' + waterline + 'm', ...rows].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'terrain-' + waterline + 'm.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });

  document.querySelector('.terrain-controls').hidden = false;
  document.querySelector('.terrain-tools').hidden = false;
  update();
})();
