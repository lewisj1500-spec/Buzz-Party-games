// One emblem per round and per theme, for the studio's big screen: a plain line drawing on 24 x 24 in a brass ring. draw(ctx2d, id, x, y, size)
const NOTE = 'M9 17.500V6l9-2v11.500M9 17.500a2.500 2.300 0 1 1-5 0 2.500 2.300 0 0 1 5 0zM18 15.500a2.500 2.300 0 1 1-5 0 2.500 2.300 0 0 1 5 0z', dot = (x, y) => `M${x} ${y}h.01`;
const ART = {
  warmup: 'M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.500 9l2.200 2M19.500 9l-2.200 2',
  dibs: 'M3.500 19h17M6 19v-2h12v2M8 17a4 4.500 0 0 1 8 0M12 8V4.500M7 9.500L5 7M17 9.500L19 7',
  stampede: 'M3 6l6 6-6 6M9 6l6 6-6 6M15 6l6 6-6 6', inline: 'M4.500 19v-3M9.500 19v-7M14.500 19V8.500M19.500 19V5',
  nearenough: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM15.500 12a3.500 3.500 0 1 1-7 0 3.500 3.500 0 0 1 7 0zM12 2v4M12 18v4M2 12h4M18 12h4',
  fingers: 'M5 9h14l1.500 11h-17zM8.500 9V7a3.500 3.500 0 0 1 7 0v2M12 12.500v4M10 14.500h4', pudding: 'M3.500 13h17a8.500 7 0 0 1-17 0zM8 9.500c0-2 2-2 2-4M13.500 9.500c0-2 2-2 2-4',
  brass: 'M19 7c0 1.700-3 3-7 3S5 8.700 5 7s3-3 7-3 7 1.300 7 3zM5 7v5c0 1.700 3 3 7 3s7-1.300 7-3V7M5 12v5c0 1.700 3 3 7 3s7-1.300 7-3v-5',
  heights: 'M4 4h16M12 20V8.500M7 13l5-5 5 5', tune: NOTE, music: NOTE, pies: 'M12 12V3.500a8.500 8.500 0 1 0 8.500 8.500zM15.500 8.500V3.800a8 8 0 0 1 4.700 4.700z',
  topfive: 'M9 5h11M9 8.500h9M9 12h7M9 15.500h5M9 19h3.500M4 7l1.500-2v14', obscure: 'M3 6.500c3-3 6 3 9 0s6 3 9 0M12 10v10M7.500 15.500L12 20l4.500-4.500',
  hunted: 'M3.500 3.500L8 8h8l4.500-4.500V12L12 20.500 3.500 12zM9 12.500l1.500 1M15 12.500l-1.500 1M12 20.500v-2', bluff: 'M4 5h16v11h-8l-4.500 4v-4H4z' + dot(9, 10.5) + dot(12, 10.5) + dot(15, 10.5), dare: 'M4 10v4h3.500l7 4.500v-13l-7 4.500zM18 9c1.500 2 1.500 4 0 6',
  finale: 'M5 3.500h14v17H5zM12 11.500v9M8.500 8.500L12 5.500l3.500 3',
  chase: 'M3 19h18M4 14c2.500-9 11-10 14-2M18.500 7.500L18 12l-4.300-.8', paint: 'M4 4h13v6H4zM17 7h3.500v5.500H11V15M9.500 15h3v5.500h-3z', shove: 'M3 19h11M14 19v2.500M5 11h10M11.500 7l4 4-4 4M20 6v3M20 12v3',
  hornets: 'M12 3l7.500 4.500v9L12 21l-7.500-4.500v-9zM12 8l3.500 2v4L12 16l-3.500-2v-4z', heist: 'M5 4c0 9 4 14 14 15 1.500-1 1.500-2.500.500-3.500C13 15 9 11 7.500 4z', creep: 'M3 10c4 6 14 6 18 0M6 13.500L4.500 16M12 14.500v3M18 13.500l1.500 2.500',
  world: 'M20.500 12a8.500 8.500 0 1 1-17 0 8.500 8.500 0 0 1 17 0zM3.500 12h17M12 3.500c4.500 5 4.500 12 0 17M12 3.500c-4.500 5-4.500 12 0 17', food: 'M7 3.500v17M4 3.500V8a3 3 0 0 0 6 0V3.500M16.500 20.500v-17c4 2 4 9 0 10',
  animals: 'M8 17c0-3 2-5 4-5s4 2 4 5-2 3-4 3-4 0-4-3z' + dot(5.5, 11.5) + dot(9.5, 7) + dot(14.5, 7) + dot(18.5, 11.5), screen: 'M3.500 9.500h17v10h-17zM3.500 9.500l16-4.500M8 8.200l1.500-1.700M13 6.800l1.500-1.700', science: 'M9.500 3.500h5M10.500 3.500v6L4.500 20.500h15l-6-11v-6M7.500 15.500h9',
  everyday: 'M4 11.500L12 4l8 7.500M6 10v10h12V10M10 20v-5.500h4V20', history: 'M4 8l8-4.500L20 8zM6 11v6M12 11v6M18 11v6M4 20h16', words: 'M12 6.500C9.500 4.500 6 4.500 3.500 5.500v13c2.500-1 6-1 8.500 1 2.500-2 6-2 8.500-1v-13C18 4.500 14.500 4.500 12 6.500zM12 6.500v13', sport: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H3.500C3.500 9 5 10.500 7.200 10.500M17 5.500h3.500C20.500 9 19 10.500 16.800 10.500M12 14v4M8 20.500h8',
  crown: 'M3.500 7.500l4.500 4L12 5l4 6.500 4.500-4L19 18H5zM5 20.500h14',
  leaf: 'M5 20C4 10 10 4 20 4c0 10-5 16-13 14.500M5 20c2-6 5-9 10-11',
};
export const emblemOf = (r) => { const k = r.id === 'subject' ? String(r.key || '').replace(/^subject-/, '') : r.id; return ART[k] ? k : r.kind === 'mini' ? 'leaf' : 'warmup'; };
export function drawEmblem(g, id, cx, cy, size, { ring = '#dcb978', ink = '#f4f0e8' } = {}) {
  g.save(); g.translate(cx, cy); const R = size / 2; g.lineWidth = size * 0.022; g.strokeStyle = ring; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.globalAlpha = 0.5; g.lineWidth = size * 0.007; g.beginPath(); g.arc(0, 0, R * 0.9, 0, 7); g.stroke(); g.globalAlpha = 1;
  const k = size * 0.56 / 24; g.scale(k, k); g.translate(-12, -12); g.lineWidth = 1.7; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink; g.stroke(new Path2D(ART[id] || ART.leaf)); g.restore();
}
