(() => {
  function paintGrid(context, background, rule) {
    context.fillStyle = background;
    context.fillRect(0, 0, 660, 400);
    context.strokeStyle = rule;
    for (let offset = 0; offset < 660; offset += 40) {
      context.beginPath();
      context.moveTo(offset, 0);
      context.lineTo(offset, 400);
      context.moveTo(0, offset);
      context.lineTo(660, offset);
      context.stroke();
    }
  }

  function paintSignals(context) {
    paintGrid(context, '#111e54', '#ffffff20');
    for (let candle = 0; candle < 54; candle += 1) {
      const y = 275 - candle * 3
        + 43 * Math.sin(candle * 0.23) + 22 * Math.sin(candle * 0.65)
        + 18 * Math.cos(candle * 1.78);
      context.fillStyle = Math.sin(candle * 1.3) > 0 ? '#99f8ff' : '#5274ff';
      context.fillRect(candle * 13, y - 38, 2, 80);
      context.fillRect(candle * 13 - 3, y - 19, 8, 43);
    }
  }

  function paintStreams(context) {
    paintGrid(context, '#183fe1', '#ffffff20');
    for (let stream = 0; stream < 25; stream += 1) {
      const emphasized = stream % 5 === 0;
      context.beginPath();
      context.moveTo(-10, 20 + stream * 15);
      context.bezierCurveTo(240, 10 + stream * 6, 330, 480 - stream * 5, 680, stream * 16);
      context.strokeStyle = emphasized ? 'white' : '#94eeff';
      context.lineWidth = emphasized ? 5 : 2;
      context.stroke();
    }
  }

  function paintTimeSeries(context) {
    paintGrid(context, '#d9e2ff', '#193de122');
    for (let series = 0; series < 19; series += 1) {
      context.beginPath();
      for (let x = 0; x < 665; x += 3) {
        const y = 180 + series * 7 - 0.12 * x
          + 55 * Math.sin(x * 0.018 + series * 0.11) + 20 * Math.cos(x * 0.041 + series * 0.17);
        context.lineTo(x, y);
      }
      context.strokeStyle = series === 18 ? '#0d1246' : '#183fe1';
      context.lineWidth = series === 18 ? 7 : 2;
      context.stroke();
    }
  }

  for (const [selector, paint] of [
    ['.art-signal', paintSignals],
    ['.art-stream', paintStreams],
    ['.art-market', paintTimeSeries],
  ]) {
    const context = document.querySelector(selector)?.getContext('2d');
    if (context) paint(context);
  }
})();
