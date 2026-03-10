/**
 * Ionian — Interactive Music Builder
 */

// ── Chord library ─────────────────────────────────────────────────────────────

const ROOTS = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

const CHORD_TYPES = [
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

const ALL_CHORDS = [];
for (const root of ROOTS) {
  for (const type of CHORD_TYPES) {
    ALL_CHORDS.push({
      name: root + type.suffix, root, type: type.label,
      category: type.category, color: type.color,
    });
  }
}

// ── Note / interval lookup tables ─────────────────────────────────────────────

const NOTE_NAMES    = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const NOTE_SEMITONES = { C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11 };

// Semitone within octave → diatonic step within octave (C=0 … B=6)
const SEM_TO_DIATONIC = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];

// Chord intervals in semitones from root (max 5 tones for display + audio)
const INTERVALS = {
  '':      [0,4,7],          'maj7':  [0,4,7,11],
  'maj9':  [0,4,7,11,14],    'add9':  [0,4,7,14],
  '6':     [0,4,7,9],        'maj6':  [0,4,7,9],
  'm':     [0,3,7],          'm7':    [0,3,7,10],
  'm9':    [0,3,7,10,14],    'm11':   [0,3,7,10,14],
  'm6':    [0,3,7,9],        'mM7':   [0,3,7,11],
  '7':     [0,4,7,10],       '9':     [0,4,7,10,14],
  '11':    [0,4,7,10,14],    '13':    [0,4,7,10,17],
  '7b9':   [0,4,7,10,13],    '7#9':   [0,4,7,10,15],
  'dim':   [0,3,6],          'dim7':  [0,3,6,9],
  'm7b5':  [0,3,6,10],       'aug':   [0,4,8],
  'augM7': [0,4,8,11],       'sus2':  [0,2,7],
  'sus4':  [0,5,7],          '7sus4': [0,5,7,10],
  '5':     [0,7],
};

// Duration options (in beats) and their display labels
const DURATIONS     = [0.5, 1, 2, 4];
const DUR_LABELS    = { 0.5: '♪', 1: '♩', 2: '½', 4: '○' };
const INV_LABELS    = ['R', '1st', '2nd', '3rd', '4th'];

function cycleDuration(d)  { return DURATIONS[(DURATIONS.indexOf(d) + 1) % DURATIONS.length]; }
function durationLabel(d)  { return DUR_LABELS[d] ?? '♩'; }
function invLabel(inv)     { return INV_LABELS[inv] ?? `${inv}`; }
function chordIntervals(ch){ return INTERVALS[ch.type] ?? [0,4,7]; }
function durClass(d)       { return d <= 0.5 ? 'dur-eighth' : d === 1 ? 'dur-quarter' : d === 2 ? 'dur-half' : 'dur-whole'; }

// ── Music theory helpers ──────────────────────────────────────────────────────

// absolute semitone → staff step (C4=0, D4=1 … B4=6, C5=7 …)
// step 2 = E4 (bottom staff line), step 10 = F5 (top staff line)
function semitoneToStaffStep(abs) {
  const octave = Math.floor(abs / 12);
  const sem    = ((abs % 12) + 12) % 12;
  return octave * 7 + SEM_TO_DIATONIC[sem];
}

// staff step → pixel Y within bar (step 2 → 88px, step 10 → 22px)
function staffStepToY(step) {
  return 88 - (step - 2) * ((88 - 22) / 8);   // 8 steps between bottom & top lines
}

// Returns note info for each chord tone after applying inversion
// abs = absolute semitone with C4 = 0
function getDisplayNotes(chord, inversion) {
  const root = NOTE_SEMITONES[chord.root];
  const ivs  = chordIntervals(chord).slice(0, 5);
  const n    = ivs.length;
  const inv  = inversion % n;
  const rotated = [
    ...ivs.slice(inv),
    ...ivs.slice(0, inv).map(i => i + 12),
  ];
  return rotated.map(interval => {
    const abs  = root + interval;
    const name = NOTE_NAMES[abs % 12];
    return { name, abs, step: semitoneToStaffStep(abs), y: staffStepToY(semitoneToStaffStep(abs)) };
  });
}

// ── Audio engine ──────────────────────────────────────────────────────────────

function semitoneToFreq(n) { return 261.63 * Math.pow(2, n / 12); }

// Frequencies with inversion applied (bass = inverted bass note)
function chordFreqsInverted(chord, inversion) {
  const root = NOTE_SEMITONES[chord.root];
  const ivs  = chordIntervals(chord).slice(0, 5);
  const n    = ivs.length;
  const inv  = inversion % n;
  const rotated = [
    ...ivs.slice(inv),
    ...ivs.slice(0, inv).map(i => i + 12),
  ];
  const bassInterval = ivs[inv];
  return [
    semitoneToFreq(root + bassInterval - 12),   // inverted bass, one octave below
    ...rotated.map(i => semitoneToFreq(root + i)),
  ];
}

let audioCtx   = null;
let masterGain = null;

function ensureAudio() {
  if (audioCtx) return;
  audioCtx   = new AudioContext();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.55;
  masterGain.connect(audioCtx.destination);
}

function playChordSound(freqs, startTime, duration) {
  if (!audioCtx) return;
  const peak = 0.75 / freqs.length;
  const rel  = Math.min(0.18, duration * 0.18);

  const env = audioCtx.createGain();
  env.connect(masterGain);
  env.gain.setValueAtTime(0, startTime);
  env.gain.linearRampToValueAtTime(peak, startTime + 0.04);
  env.gain.linearRampToValueAtTime(peak * 0.65, startTime + duration - rel);
  env.gain.linearRampToValueAtTime(0, startTime + duration);

  for (const freq of freqs) {
    for (let d = 0; d < 2; d++) {
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = d === 0 ? -5 : 5;
      osc.connect(env);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }
  }
}

// ── State ─────────────────────────────────────────────────────────────────────

const NUM_BARS      = 4;
const BEATS_PER_BAR = 4;

// Each bar entry: { chord, inversion: 0..n-1, duration: 0.5|1|2|4 }
const state = {
  tempo:         120,
  bars:          Array.from({ length: NUM_BARS }, () => []),
  playing:       false,
  currentFilter: 'all',
  dragPayload:   null,
};

// ── Scheduler ─────────────────────────────────────────────────────────────────

let playStartTime  = 0;
let scheduleUntil  = 0;
let schedulerTimer = null;
let animFrameId    = null;

const LOOKAHEAD = 0.25;

function loopDuration() { return NUM_BARS * BEATS_PER_BAR * (60 / state.tempo); }

function buildEvents() {
  const beatSec = 60 / state.tempo;
  const events  = [];
  for (let i = 0; i < NUM_BARS; i++) {
    let offset = 0;   // cumulative beats used in this bar
    for (const p of state.bars[i]) {
      if (offset >= BEATS_PER_BAR) break;
      const dur = Math.min(p.duration, BEATS_PER_BAR - offset);
      events.push({
        startSec:    (i * BEATS_PER_BAR + offset) * beatSec,
        durationSec: dur * beatSec * 0.93,
        freqs:       chordFreqsInverted(p.chord, p.inversion),
      });
      offset += p.duration;
    }
  }
  return events;
}

function scheduleAudio() {
  if (!audioCtx || !state.playing) return;
  const now    = audioCtx.currentTime;
  const dur    = loopDuration();
  const events = buildEvents();
  const winEnd = now + LOOKAHEAD;
  const relStart = Math.max(scheduleUntil - playStartTime, 0);
  const relEnd   = winEnd - playStartTime;
  const firstLp  = Math.floor(relStart / dur);
  const lastLp   = Math.ceil(relEnd / dur);

  for (let lp = firstLp; lp <= lastLp; lp++) {
    for (const ev of events) {
      const evRel = lp * dur + ev.startSec;
      if (evRel >= relStart && evRel < relEnd) {
        const at = playStartTime + evRel;
        if (at >= now - 0.005) playChordSound(ev.freqs, at, ev.durationSec);
      }
    }
  }
  scheduleUntil = winEnd;
}

function startPlayback() {
  ensureAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  playStartTime = audioCtx.currentTime;
  scheduleUntil = audioCtx.currentTime;
  scheduleAudio();
  schedulerTimer = setInterval(scheduleAudio, 60);
  requestAnimationFrame(tickPlayhead);
}

function stopPlayback() {
  clearInterval(schedulerTimer);  schedulerTimer = null;
  cancelAnimationFrame(animFrameId); animFrameId = null;
  playheadEl.style.display = 'none';
  document.querySelectorAll('.bar').forEach(b => b.classList.remove('bar-active'));
}

// ── DOM references ────────────────────────────────────────────────────────────

const staffEl      = document.getElementById('staff');
const playheadEl   = document.getElementById('playhead');
const chordGridEl  = document.getElementById('chord-grid');
const tempoDisplay = document.getElementById('tempo-display');
const tempoSlider  = document.getElementById('tempo');
const tempoDown    = document.getElementById('tempo-down');
const tempoUp      = document.getElementById('tempo-up');
const playBtn      = document.getElementById('play-btn');
const stopBtn      = document.getElementById('stop-btn');
const filterBtns   = document.querySelectorAll('.filter-btn');

// ── Playhead animation ────────────────────────────────────────────────────────

function tickPlayhead() {
  if (!state.playing || !audioCtx) return;
  const elapsed  = audioCtx.currentTime - playStartTime;
  const progress = (elapsed % loopDuration()) / loopDuration();

  playheadEl.style.display = 'block';
  playheadEl.style.left    = `${progress * 100}%`;

  const activeBar = Math.floor(progress * NUM_BARS);
  document.querySelectorAll('.bar').forEach((bar, i) => {
    bar.classList.toggle('bar-active', i === activeBar);
  });
  animFrameId = requestAnimationFrame(tickPlayhead);
}

// ── Staff rendering ───────────────────────────────────────────────────────────

function renderStaff() {
  staffEl.innerHTML = '';

  for (let i = 0; i < NUM_BARS; i++) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.dataset.barIndex = i;

    // Five staff lines (positioned to leave chip row space at bottom)
    const staffLines = document.createElement('div');
    staffLines.className = 'bar-staff';
    for (let l = 0; l < 5; l++) {
      const line = document.createElement('div');
      line.className = 'staff-line';
      line.style.top = `${22 + (l / 4) * 66}px`;   // top line=22px, bottom=88px
      staffLines.appendChild(line);
    }
    bar.appendChild(staffLines);

    // Beat dividers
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

    // Note dots layer — one group per placed chord
    const noteLayer = document.createElement('div');
    noteLayer.className = 'note-layer';
    const placed = state.bars[i];
    let offset = 0;
    for (let c = 0; c < placed.length; c++) {
      const p      = placed[c];
      const dur    = Math.min(p.duration, BEATS_PER_BAR - offset);
      const xFrac  = (offset + dur / 2) / BEATS_PER_BAR;   // horizontal center of slot
      const notes  = getDisplayNotes(p.chord, p.inversion);
      const dc     = durClass(p.duration);

      // Colored slot background showing time extent of this chord
      const slot = document.createElement('div');
      slot.className = `chord-slot ${p.chord.color}`;
      slot.style.left  = `${(offset / BEATS_PER_BAR) * 100}%`;
      slot.style.width = `${(dur  / BEATS_PER_BAR) * 100}%`;
      noteLayer.appendChild(slot);

      for (const note of notes) {
        // Only draw notes in a reasonable staff range
        if (note.step < -1 || note.step > 14) continue;

        // Ledger lines for notes outside the 5-line staff
        if (note.step < 2) {
          for (let ls = note.step % 2 === 0 ? note.step : note.step - 1; ls < 2; ls += 2) {
            const ledger = document.createElement('div');
            ledger.className = 'note-ledger';
            ledger.style.top  = `${staffStepToY(ls)}px`;
            ledger.style.left = `${xFrac * 100}%`;
            noteLayer.appendChild(ledger);
          }
        }
        if (note.step > 10) {
          for (let ls = note.step % 2 === 0 ? note.step : note.step + 1; ls > 10; ls -= 2) {
            const ledger = document.createElement('div');
            ledger.className = 'note-ledger';
            ledger.style.top  = `${staffStepToY(ls)}px`;
            ledger.style.left = `${xFrac * 100}%`;
            noteLayer.appendChild(ledger);
          }
        }

        // Note dot — transform-centered so size doesn't affect position
        const dot = document.createElement('div');
        dot.className = `note-dot ${p.chord.color} ${dc}`;
        dot.style.top  = `${note.y}px`;
        dot.style.left = `${xFrac * 100}%`;
        dot.title      = note.name;

        if (note.name.includes('#')) {
          const acc = document.createElement('span');
          acc.className = 'note-accidental';
          acc.textContent = '♯';
          dot.appendChild(acc);
        }

        noteLayer.appendChild(dot);
      }

      offset += p.duration;
    }
    bar.appendChild(noteLayer);

    // Chip row (bottom strip)
    const chipRow = document.createElement('div');
    chipRow.className = 'bar-chip-row';
    offset = 0;
    for (let c = 0; c < placed.length; c++) {
      if (offset >= BEATS_PER_BAR) break;
      chipRow.appendChild(makeBarChip(placed[c], i, c));
      offset += placed[c].duration;
    }
    bar.appendChild(chipRow);

    // Drop zone for drag targets (transparent overlay)
    const dropZone = document.createElement('div');
    dropZone.className = 'bar-drop-zone';
    bar.appendChild(dropZone);

    attachBarDropListeners(bar, i);
    staffEl.appendChild(bar);
  }
}

function makeBarChip(placed, barIndex, chordIndex) {
  const chip = document.createElement('div');
  chip.className = `chord-chip ${placed.chord.color}`;
  chip.draggable = true;

  // Chord name
  const name = document.createElement('span');
  name.className = 'chip-name';
  name.textContent = placed.chord.name;
  chip.appendChild(name);

  // Duration cycle button
  const durBtn = document.createElement('button');
  durBtn.className = 'chip-ctrl';
  durBtn.textContent = durationLabel(placed.duration);
  durBtn.title = 'Duration (click to cycle)';
  durBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    placed.duration = cycleDuration(placed.duration);
    renderStaff();
  });
  chip.appendChild(durBtn);

  // Inversion cycle button
  const maxInv = chordIntervals(placed.chord).length;
  const invBtn = document.createElement('button');
  invBtn.className = 'chip-ctrl';
  invBtn.textContent = invLabel(placed.inversion);
  invBtn.title = 'Inversion (click to cycle)';
  invBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    placed.inversion = (placed.inversion + 1) % maxInv;
    renderStaff();
  });
  chip.appendChild(invBtn);

  // Remove button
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
    state.dragPayload = { placed, sourceBarIndex: barIndex, sourceChordIndex: chordIndex };
    e.dataTransfer.effectAllowed = 'move';
  });

  return chip;
}

// ── Chord palette ─────────────────────────────────────────────────────────────

function renderChordPalette() {
  chordGridEl.innerHTML = '';
  const filter = state.currentFilter;

  for (const root of ROOTS) {
    const rootChords = ALL_CHORDS.filter(c =>
      c.root === root && (filter === 'all' || c.category === filter)
    );
    if (!rootChords.length) continue;

    const row = document.createElement('div');
    row.className = 'chord-row';

    const label = document.createElement('span');
    label.className = 'chord-row-label';
    label.textContent = root;
    row.appendChild(label);

    const pills = document.createElement('div');
    pills.className = 'chord-row-pills';

    for (const chord of rootChords) {
      const pill = document.createElement('div');
      pill.className = `palette-chord ${chord.color}`;
      pill.textContent = chord.type || 'maj';
      pill.title = chord.name;
      pill.draggable = true;

      pill.addEventListener('click', () => {
        ensureAudio();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        playChordSound(chordFreqsInverted(chord, 0), audioCtx.currentTime + 0.01, 1.8);
      });

      pill.addEventListener('dragstart', (e) => {
        state.dragPayload = { chord };
        e.dataTransfer.effectAllowed = 'copy';
      });

      pills.appendChild(pill);
    }

    row.appendChild(pills);
    chordGridEl.appendChild(row);
  }
}

// ── Bar drag & drop ───────────────────────────────────────────────────────────

function attachBarDropListeners(barEl, barIndex) {
  barEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = state.dragPayload?.sourceBarIndex !== undefined ? 'move' : 'copy';
    barEl.classList.add('drag-over');
  });

  barEl.addEventListener('dragleave', (e) => {
    if (!barEl.contains(e.relatedTarget)) barEl.classList.remove('drag-over');
  });

  barEl.addEventListener('drop', (e) => {
    e.preventDefault();
    barEl.classList.remove('drag-over');
    if (!state.dragPayload) return;

    const { chord, placed, sourceBarIndex, sourceChordIndex } = state.dragPayload;

    // Moving an existing chip
    if (sourceBarIndex !== undefined) {
      state.bars[sourceBarIndex].splice(sourceChordIndex, 1);
      state.bars[barIndex].push(placed);
    } else {
      // New chord from palette — default duration=1, inversion=0
      state.bars[barIndex].push({ chord, inversion: 0, duration: 1 });
    }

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

tempoSlider.addEventListener('input', () => setTempo(+tempoSlider.value));
tempoDown.addEventListener('click',   () => setTempo(state.tempo - 1));
tempoUp.addEventListener('click',     () => setTempo(state.tempo + 1));

let tempoHoldTimer = null, tempoHoldInterval = null;
function startHold(delta) {
  tempoHoldTimer = setTimeout(() => {
    tempoHoldInterval = setInterval(() => setTempo(state.tempo + delta), 80);
  }, 400);
}
function stopHold() { clearTimeout(tempoHoldTimer); clearInterval(tempoHoldInterval); }
tempoDown.addEventListener('mousedown', () => startHold(-1));
tempoUp.addEventListener('mousedown',   () => startHold(+1));
['mouseup','mouseleave'].forEach(ev => {
  tempoDown.addEventListener(ev, stopHold);
  tempoUp.addEventListener(ev, stopHold);
});

// ── Transport ─────────────────────────────────────────────────────────────────

playBtn.addEventListener('click', () => {
  state.playing = !state.playing;
  playBtn.classList.toggle('playing', state.playing);
  playBtn.textContent = state.playing ? '⏸' : '▶';
  if (state.playing) startPlayback(); else stopPlayback();
});

stopBtn.addEventListener('click', () => {
  state.playing = false;
  playBtn.classList.remove('playing');
  playBtn.textContent = '▶';
  stopPlayback();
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
