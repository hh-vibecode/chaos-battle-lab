(async () => { const N = 420, c = document.createElement('canvas'); c.width = N * 9; c.height = N * 3; const g = c.getContext('2d'); g.fillStyle = '#8a86c8'; g.fillRect(0, 0, c.width, c.height); g.font = '26px Arial';
  for (let i = 0; i < 9; i++) for (let f = 0; f < 3; f++) { const q = await frame(91 + i, f, 0, 0, N, 1, N * 0.5, N * 0.9); g.drawImage(q, i * N, f * N); g.fillStyle = '#fff'; const u = await open1(91 + i, f); g.fillText(`${91 + i}/${f} di${u.len[0]} danh${u.len[2]}`, i * N + 8, f * N + 28); }
  return [['all.png', c.toDataURL()]]; })()
