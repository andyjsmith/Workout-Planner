/* Body map: front and back views whose muscles can be coloured and tapped. The exercise pictures are image files,
 * made by tools/pictures. */
(function (root) {
  const HALF = {
    front: {
      delts: 'M64 36C71 33 78 39 78 50C74 51 71 49 68 46C66 42 64 40 64 36Z',
      chest: 'M51 39C56 35 61 36 64 40C68 45 68 51 64 55C59 58 54 57 51 54Z',
      biceps: 'M69 50C73 53 76 52 78 53C80 59 80 65 78 70C75 71 72 69 70 65C68 59 68 54 69 50Z',
      forearms: 'M71 70C74 73 78 73 80 72C83 79 85 88 85 97L80 98C75 90 71 80 71 70Z',
      abs: 'M51 58C54 60 57 60 59 59L59.500 84C58 92 55 97 51 99Z',
      obliques: 'M61.500 59L66 56C65 64 65 72 66 81L68 90C65 90 62 89 61.500 86Z',
      quads: 'M58 97C62 93 68 92 70 95C75 108 74 126 70 142C66 146 61 146 59 142C56 128 55 110 58 97Z',
      adductors: 'M51 102L55.500 99C53.500 112 55 124 56.500 134C52.500 126 51 114 51 102Z',
    },
    back: {
      upperback: 'M51 27C54 32 59 34 63 36C62 42 60 48 57 54L51 66Z',
      rdelts: 'M64.500 36C71 33 78 39 78 50C74 51 71 49 68 46C66 43 64.500 40 64.500 36Z',
      triceps: 'M69 50C73 53 76 52 78 53C80 59 80 65 78 70C75 71 72 69 70 65C68 59 68 54 69 50Z',
      forearms: 'M71 70C74 73 78 73 80 72C83 79 85 88 85 97L80 98C75 90 71 80 71 70Z',
      lats: 'M61 49C64 51 66 51 67.500 50C68 62 66 72 63 80C58 78 54.500 73 52.500 68C57 62 59 56 61 49Z',
      lowback: 'M51 70C54 75 58 80 62 82L64 89C59 89 55 91 51 94Z',
      glutes: 'M51 97C57 91 67 90 70 96C74 106 71 113 64 115C57 116 52 113 51 108Z',
      hams: 'M53.500 118C59 120 67 118 72 113C73 126 71 138 69 146L59 146C55.500 138 54 128 53.500 118Z',
      calves: 'M59 150C62 147 67 148 70 151C73 160 71 170 68 176C64 177 61 174 59 170C57 163 57 156 59 150Z',
    },
  };
  const SILHOUETTE = '<ellipse cx="50" cy="13.500" rx="8" ry="10"/><path d="M46 20H54V30L64 35Q79 34 79 50L80 70 86 97Q89 108 84 109 79 109 79 99L70 72 67 58 67 82 71 96Q76 112 71 143L71 158 68 188 73 196H61L60 180 57 146 50 108 43 146 40 180 39 196H27L32 188 29 158 29 143Q24 112 29 96L33 82 33 58 30 72 21 99Q21 109 16 109 11 108 14 97L20 70 21 50Q21 34 36 35L46 30Z"/>';

  // fill(id) -> { cls, attrs }
  function bodyMap(side, fill) {
    const parts = Object.entries(HALF[side]).map(([id, d]) => {
      const f = fill(id);
      return `<g class="${f.cls || ''}" ${f.attrs || ''}><path d="${d}"/><path transform="matrix(-1 0 0 1 100 0)" d="${d}"/></g>`;
    }).join('');
    return `<svg class="bodymap" viewBox="8 0 84 200" role="group" aria-label="Body, ${side} view"><g class="bm-base">${SILHOUETTE}</g>${parts}</svg>`;
  }

  root.Art = { bodyMap };
})(typeof window !== 'undefined' ? window : globalThis);
