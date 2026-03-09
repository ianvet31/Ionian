/**
 * Ionian — Interactive Music Builder
 * Handles: staff rendering, chord palette, drag-and-drop, tempo control.
 */

// ── Chord library ────────────────────────────────────────────────────────────

const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const CHORD_TYPES = [
  // label, suffix shown, category, color class
  { label: '',      suffix: '',      category: 'major',      color: 'color-major'      },
  { label: 'maj7',  suffix: 'maj7',  category: 'major',      color: 'color-major'      },
  { label: 'maj9',  suffix: 'maj9',  category: 'major',      color: 'color-major'      },
  { label: 'add9',  suffix: 'add9',  category: 'major',      color: 'color-major'      },
  { label: '6',     suffix: '6',     category: 'major',      color: 'color-major'      },
  { label: 'maj6',  suffix: 'maj6',  category: 'major',      color: 'color-major'      },
  { label: 'm',     suffix: 'm',     category: 'minor',      color: 'color-minor'      },
  { label: 'm7',    suffix: 'm7',    category: 'minor',      color: 'color-minor'      },
  { label: 'm9',    suffix: 'm9',    category: 'minor',      color: 'color-minor'      },
  { label: 'm11',   suffix: 'm11',   category: 'minor',      color: 'color-minor'      },
  { label: 'm6',    suffix: 'm6',    category: 'minor',      color: 'color-minor'      },
  { label: 'mM7',   suffix: 'mM7',   category: 'minor',      color: 'color-minor'      },
  { label: '7',     suffix: '7',     category: 'dominant',   color: 'color-dominant'   },
  { label: '9',     suffix: '9',     category: 'dominant',   color: 'color-dominant'   },
  { label: '11',    suffix: '11',    category: 'dominant',   color: 'color-dominant'   },
  { label: '13',    suffix: '13',    category: 'dominant',   color: 'color-dominant'   },
  { label: '7b9',   suffix: '7b9',   category: 'dominant',   color: 'color-dominant'   },
  { label: '7#9',   suffix: '7#9',   category: 'dominant',   color: 'color-dominant'   },
  { label: 'dim',   suffix: 'dim',   category: 'diminished', color: 'color-diminished' },
  { label: 'dim7',  suffix: 'dim7',  category: 'diminished', color: 'color-diminished' },
  { label: 'm7b5',  suffix: 'm7b5',  category: 'diminished', color: 'color-diminished' },
  { label: 'aug',   suffix: 'aug',   category: 'augmented',  color: 'color-augmented'  },
  { label: 'augM7', suffix: 'augM7', category: 'augmented',  color: 'color-augmented'  },
  { label: 'sus2',  suffix: 'sus2',  category: 'suspended',  color: 'color-suspended'  },
  { label: 'sus4',  suffix: 'sus4',  category: 'suspended',  color: 'color-suspended'  },
  { label: '7sus4', suffix: '7sus4', category: 'suspended',  color: 'color-suspended'  },
  { label: '5',     suffix: '5',     category: 'power',      color: 'color-power'      },
];

// Build full chord list: every root × every chord type
const ALL_CHORDS = [];
for (const root of ROOTS) {
  for (const type of CHORD_TYPES) {
    ALL_CHORDS.push({
      name: root + type.suffix,
      root,
      type: type.label,
      category: type.category,
      color: type.color,
    });
  }
}

// ── State ────────────────────────────────────────────────────────────────────

const NUM_BARS   = 4;
const BEATS_PER_BAR = 4;

const state = {
  tempo: 120,
  bars: Array.from({ length: NUM_BARS }, () => []), // array of chord arrays
  playing: false,
  currentFilter: 'all',
  dragPayload: null, // { chord, sourceBarIndex, sourceChordIndex } | { chord } for palette
};

// ── DOM references ───────────────────────────────────────────────────────────

const staffEl      = document.getElementById('staff');
const chordGridEl  = document.getElementById('chord-grid');
const tempoDisplay = document.getElementById('tempo-display');
const tempoSlider  = document.getElementById('tempo');
const tempoDown    = document.getElementById('tempo-down');
const tempoUp      = document.getElementById('tempo-up');
const playBtn      = document.getElementById('play-btn');
const stopBtn      = document.getElementById('stop-btn');
const filterBtns   = document.querySelectorAll('.filter-btn');

// ── Rendering ────────────────────────────────────────────────────────────────

function renderStaff() {
  staffEl.innerHTML = '';

  for (let i = 0; i < NUM_BARS; i++) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.dataset.barIndex = i;

    // Staff lines
    const staffLines = document.createElement('div');
    staffLines.className = 'bar-staff';
    const usableHeight = 120; // px, matches --bar-h
    const topPad = 20;
    const bottomPad = 10;
    const lineArea = usableHeight - topPad - bottomPad;
    for (let l = 0; l < 5; l++) {
      const line = document.createElement('div');
      line.className = 'staff-line';
      line.style.top = `${topPad + (l / 4) * lineArea}px`;
      staffLines.appendChild(line);
    }
    bar.appendChild(staffLines);

    // Beat dividers (3 lines for 4/4)
    for (let b = 1; b < BEATS_PER_BAR; b++) {
      const div = document.createElement('div');
      div.className = 'beat-divider';
      div.style.left = `${(b / BEATS_PER_BAR) * 100}%`;
      bar.appendChild(div);
    }

    // Bar number
    const num = document.createElement('div');
    num.className = 'bar-number';
    num.textContent = i + 1;
    bar.appendChild(num);

    // Drop zone containing placed chords
    const dropZone = document.createElement('div');
    dropZone.className = 'bar-drop-zone';

    for (let c = 0; c < state.bars[i].length; c++) {
      const chord = state.bars[i][c];
      dropZone.appendChild(makeBarChip(chord, i, c));
    }

    bar.appendChild(dropZone);
    attachBarDropListeners(bar, i);
    staffEl.appendChild(bar);
  }
}

function makeBarChip(chord, barIndex, chordIndex) {
  const chip = document.createElement('div');
  chip.className = `chord-chip ${chord.color}`;
  chip.draggable = true;
  chip.textContent = chord.name;

  const rm = document.createElement('span');
  rm.className = 'remove-chord';
  rm.textContent = '✕';
  rm.title = 'Remove';
  rm.addEventListener('click', (e) => {
    e.stopPropagation();
    state.bars[barIndex].splice(chordIndex, 1);
    renderStaff();
  });
  chip.appendChild(rm);

  chip.addEventListener('dragstart', (e) => {
    state.dragPayload = { chord, sourceBarIndex: barIndex, sourceChordIndex: chordIndex };
    e.dataTransfer.effectAllowed = 'move';
  });

  return chip;
}

function renderChordPalette() {
  chordGridEl.innerHTML = '';
  const filter = state.currentFilter;

  const visible = filter === 'all'
    ? ALL_CHORDS
    : ALL_CHORDS.filter(c => c.category === filter);

  for (const chord of visible) {
    const pill = document.createElement('div');
    pill.className = `palette-chord ${chord.color}`;
    pill.textContent = chord.name;
    pill.draggable = true;
    pill.title = chord.name;

    pill.addEventListener('dragstart', (e) => {
      state.dragPayload = { chord };
      e.dataTransfer.effectAllowed = 'copy';
    });

    chordGridEl.appendChild(pill);
  }
}

// ── Drag & Drop on bars ───────────────────────────────────────────────────────

function attachBarDropListeners(barEl, barIndex) {
  barEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = state.dragPayload?.sourceBarIndex !== undefined ? 'move' : 'copy';
    barEl.classList.add('drag-over');
  });

  barEl.addEventListener('dragleave', (e) => {
    if (!barEl.contains(e.relatedTarget)) {
      barEl.classList.remove('drag-over');
    }
  });

  barEl.addEventListener('drop', (e) => {
    e.preventDefault();
    barEl.classList.remove('drag-over');
    if (!state.dragPayload) return;

    const { chord, sourceBarIndex, sourceChordIndex } = state.dragPayload;

    // Moving from another bar → remove from source first
    if (sourceBarIndex !== undefined && sourceBarIndex !== barIndex) {
      state.bars[sourceBarIndex].splice(sourceChordIndex, 1);
    } else if (sourceBarIndex === barIndex) {
      // Re-ordering within same bar: remove then re-add at end
      state.bars[barIndex].splice(sourceChordIndex, 1);
    }

    state.bars[barIndex].push(chord);
    state.dragPayload = null;
    renderStaff();
  });
}

// ── Tempo control ─────────────────────────────────────────────────────────────

function setTempo(val) {
  state.tempo = Math.max(40, Math.min(240, val));
  tempoDisplay.textContent = state.tempo;
  tempoSlider.value = state.tempo;
}

tempoSlider.addEventListener('input', () => setTempo(Number(tempoSlider.value)));
tempoDown.addEventListener('click', () => setTempo(state.tempo - 1));
tempoUp.addEventListener('click',   () => setTempo(state.tempo + 1));

// Hold-to-accelerate on tempo buttons
let tempoHoldTimer = null;
let tempoHoldInterval = null;
function startHold(delta) {
  tempoHoldTimer = setTimeout(() => {
    tempoHoldInterval = setInterval(() => setTempo(state.tempo + delta), 80);
  }, 400);
}
function stopHold() {
  clearTimeout(tempoHoldTimer);
  clearInterval(tempoHoldInterval);
}
tempoDown.addEventListener('mousedown', () => startHold(-1));
tempoUp.addEventListener('mousedown',   () => startHold(+1));
['mouseup', 'mouseleave'].forEach(ev => {
  tempoDown.addEventListener(ev, stopHold);
  tempoUp.addEventListener(ev, stopHold);
});

// ── Transport ─────────────────────────────────────────────────────────────────

playBtn.addEventListener('click', () => {
  state.playing = !state.playing;
  playBtn.classList.toggle('playing', state.playing);
  playBtn.textContent = state.playing ? '⏸' : '▶';
  // TODO: wire up audio engine (Tone.js or Web Audio API)
});

stopBtn.addEventListener('click', () => {
  state.playing = false;
  playBtn.classList.remove('playing');
  playBtn.textContent = '▶';
  // TODO: stop audio playback, reset position
});

// ── Palette filters ───────────────────────────────────────────────────────────

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.currentFilter = btn.dataset.filter;
    renderChordPalette();
  });
});

// ── Init ──────────────────────────────────────────────────────────────────────

renderStaff();
renderChordPalette();
