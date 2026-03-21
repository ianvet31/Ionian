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

// Duration options (in beats) and their display labels — 32nd note through whole note
const DURATIONS     = [0.125, 0.25, 0.5, 1, 2, 4];
const DUR_LABELS    = { 0.125: '32', 0.25: '16', 0.5: '♪', 1: '♩', 2: '½', 4: '○' };
const INV_LABELS    = ['R', '1st', '2nd', '3rd', '4th'];

function cycleDuration(d)  { return DURATIONS[(DURATIONS.indexOf(d) + 1) % DURATIONS.length]; }
function durationLabel(d)  { return DUR_LABELS[d] ?? '♩'; }
function invLabel(inv)     { return INV_LABELS[inv] ?? `${inv}`; }
function chordIntervals(ch){ return INTERVALS[ch.type] ?? [0,4,7]; }
function durClass(d) {
  if (d <= 0.125) return 'dur-32nd';
  if (d <= 0.25)  return 'dur-sixteenth';
  if (d <= 0.5)   return 'dur-eighth';
  if (d === 1)    return 'dur-quarter';
  if (d === 2)    return 'dur-half';
  return 'dur-whole';
}

// ── Grid / subdivision constants ──────────────────────────────────────────────

const SLOTS_PER_BAR  = 32;   // 4 beats × 8 32nd-notes per beat
const SLOTS_PER_BEAT = 8;    // 32nd-note slots per beat

// Duration in beats → slot count (32nd-note resolution)
const DUR_TO_SLOTS = { 0.125: 1, 0.25: 2, 0.5: 4, 1: 8, 2: 16, 4: 32 };

// Safe duration → slot count lookup
function slotCount(duration) {
  return DUR_TO_SLOTS[duration] ?? SLOTS_PER_BEAT;
}

// Unique short ID generator
function makeId(prefix) {
  return prefix + '_' + Math.random().toString(36).slice(2, 8);
}

// Returns true if pitch `abs` can occupy slots [startSlot, startSlot+sc)
// without conflicting with any same-pitch note already in the bar.
// Different pitches at the same slot are fine (that's a chord).
function canPlaceNote(barArr, abs, startSlot, sc, excludeId = null) {
  if (startSlot + sc > SLOTS_PER_BAR) return false;
  for (const n of barArr) {
    if (n.id === excludeId) continue;
    if (n.abs !== abs) continue;
    const nEnd = n.startSlot + slotCount(n.duration);
    if (startSlot < nEnd && startSlot + sc > n.startSlot) return false;
  }
  return true;
}

// Returns true if ALL notes of a chord can be placed at targetSlot
function chordCanPlace(barArr, chord, targetSlot, sc) {
  const root = NOTE_SEMITONES[chord.root];
  for (const iv of chordIntervals(chord).slice(0, 5)) {
    if (!canPlaceNote(barArr, root + iv, targetSlot, sc)) return false;
  }
  return true;
}

// Converts a chord to an array of individual note objects (one per chord tone)
function chordToNotes(chord, startSlot, duration, groupId) {
  const root = NOTE_SEMITONES[chord.root];
  return chordIntervals(chord).slice(0, 5).map(iv => ({
    id:        makeId('n'),
    abs:       root + iv,
    startSlot,
    duration,
    color:     chord.color,
    groupId,
  }));
}

// Convert a fractional bar X position (0–1) to a snapped slot index.
// Snaps to 8th-note boundaries (every 4 slots). Clamped so chord fits in bar.
function xFracToSlot(xFrac, payloadSlotCount) {
  const SNAP = 4;  // snap to 8th-note grid
  const raw     = xFrac * SLOTS_PER_BAR;
  const snapped = Math.round(raw / SNAP) * SNAP;
  return Math.max(0, Math.min(SLOTS_PER_BAR - payloadSlotCount, snapped));
}

// Returns the slot count of the note/chord currently being dragged
function getPayloadSlotCount() {
  const dur = state.dragPayload?.note?.duration ?? 1;
  return slotCount(dur);
}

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

// Each bar is an array of individual note objects: { id, abs, startSlot, duration, color, groupId }
// Multiple notes can share the same startSlot (that forms a chord). Notes are independently movable.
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
    for (const note of state.bars[i]) {
      events.push({
        startSec:    (i * BEATS_PER_BAR + note.startSlot / SLOTS_PER_BEAT) * beatSec,
        durationSec: note.duration * beatSec * 0.93,
        freqs:       [semitoneToFreq(note.abs)],
      });
    }
  }
  return events.sort((a, b) => a.startSec - b.startSec);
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

// ── Duration picker ───────────────────────────────────────────────────────────

let durPickerEl   = null;
let durPickerNote = null;  // note object currently being edited
let durPickerBar  = -1;    // bar index for canPlaceNote checks

function createDurPicker() {
  durPickerEl = document.createElement('div');
  durPickerEl.className = 'note-duration-picker';
  durPickerEl.id = 'dur-picker';

  for (const dur of DURATIONS) {
    const btn = document.createElement('button');
    btn.className = 'dur-btn';
    btn.dataset.dur = dur;
    btn.textContent = DUR_LABELS[dur];
    btn.title = { 0.125: '32nd note', 0.25: '16th note', 0.5: '8th note',
                  1: 'Quarter note', 2: 'Half note', 4: 'Whole note' }[dur];
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!durPickerNote) return;
      const newDur = parseFloat(btn.dataset.dur);
      const newSc  = slotCount(newDur);
      if (canPlaceNote(state.bars[durPickerBar], durPickerNote.abs,
                       durPickerNote.startSlot, newSc, durPickerNote.id)) {
        durPickerNote.duration = newDur;
        hideDurPicker();
        renderStaff();
      }
    });
    durPickerEl.appendChild(btn);
  }

  document.body.appendChild(durPickerEl);

  // Dismiss on click outside
  document.addEventListener('click', (e) => {
    if (durPickerEl.style.display !== 'none' && !durPickerEl.contains(e.target)) {
      hideDurPicker();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideDurPicker();
  });
}

function showDurPicker(note, barIndex, dotEl) {
  durPickerNote = note;
  durPickerBar  = barIndex;

  // Mark active duration
  durPickerEl.querySelectorAll('.dur-btn').forEach(btn => {
    const valid = canPlaceNote(state.bars[barIndex], note.abs, note.startSlot,
                               slotCount(parseFloat(btn.dataset.dur)), note.id);
    btn.classList.toggle('active', parseFloat(btn.dataset.dur) === note.duration);
    btn.disabled = !valid;
    btn.style.opacity = valid ? '1' : '0.35';
  });

  durPickerEl.style.display = 'flex';

  // Position above the dot; flip below if near top of viewport
  const rect = dotEl.getBoundingClientRect();
  const ph   = durPickerEl.offsetHeight;
  const pw   = durPickerEl.offsetWidth;
  let top  = rect.top - ph - 8;
  let left = rect.left + rect.width / 2 - pw / 2;
  if (top < 6) top = rect.bottom + 8;
  left = Math.max(6, Math.min(window.innerWidth - pw - 6, left));
  durPickerEl.style.top  = `${top}px`;
  durPickerEl.style.left = `${left}px`;
}

function hideDurPicker() {
  if (durPickerEl) durPickerEl.style.display = 'none';
  durPickerNote = null;
  durPickerBar  = -1;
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

    // Subdivision dividers — 3-tier: beat > 8th note > 16th note
    for (let s = 1; s < SLOTS_PER_BAR; s++) {
      const div = document.createElement('div');
      if (s % SLOTS_PER_BEAT === 0) {
        div.className = 'beat-divider';
      } else if (s % (SLOTS_PER_BEAT / 2) === 0) {
        div.className = 'eighth-divider';
      } else if (s % 2 === 0) {
        div.className = 'sixteenth-divider';
      } else {
        continue;  // 32nd-note lines not rendered
      }
      div.style.left = `${(s / SLOTS_PER_BAR) * 100}%`;
      bar.appendChild(div);
    }

    // Bar number
    const num = document.createElement('div');
    num.className = 'bar-number';
    num.textContent = i + 1;
    bar.appendChild(num);

    // Note dots layer — one dot per individual note in the bar
    const noteLayer = document.createElement('div');
    noteLayer.className = 'note-layer';

    for (const note of state.bars[i]) {
      const sc       = slotCount(note.duration);
      const leftFrac = note.startSlot / SLOTS_PER_BAR;
      const dotLeft  = leftFrac * 100;
      const step     = semitoneToStaffStep(note.abs);
      const y        = staffStepToY(step);
      const name     = NOTE_NAMES[((note.abs % 12) + 12) % 12];
      const dc       = durClass(note.duration);

      // Colored background showing this note's time extent
      const slotBg = document.createElement('div');
      slotBg.className = `chord-slot ${note.color}`;
      slotBg.style.left  = `${leftFrac * 100}%`;
      slotBg.style.width = `${(sc / SLOTS_PER_BAR) * 100}%`;
      noteLayer.appendChild(slotBg);

      // Skip notes outside drawable staff range
      if (step < -1 || step > 14) continue;

      // Ledger lines for notes outside the 5-line staff
      if (step < 2) {
        for (let ls = step % 2 === 0 ? step : step - 1; ls < 2; ls += 2) {
          const ledger = document.createElement('div');
          ledger.className = 'note-ledger';
          ledger.style.top  = `${staffStepToY(ls)}px`;
          ledger.style.left = `${dotLeft}%`;
          noteLayer.appendChild(ledger);
        }
      }
      if (step > 10) {
        for (let ls = step % 2 === 0 ? step : step + 1; ls > 10; ls -= 2) {
          const ledger = document.createElement('div');
          ledger.className = 'note-ledger';
          ledger.style.top  = `${staffStepToY(ls)}px`;
          ledger.style.left = `${dotLeft}%`;
          noteLayer.appendChild(ledger);
        }
      }

      // Note dot — draggable, right-click removes, double-click cycles duration
      const dot = document.createElement('div');
      dot.className = `note-dot ${note.color} ${dc}`;
      dot.style.top  = `${y}px`;
      dot.style.left = `${dotLeft}%`;
      dot.title      = name;
      dot.draggable  = true;

      if (name.includes('#')) {
        const acc = document.createElement('span');
        acc.className = 'note-accidental';
        acc.textContent = '♯';
        dot.appendChild(acc);
      }

      dot.addEventListener('dragstart', (e) => {
        state.dragPayload = { note, sourceBarIndex: i };
        e.dataTransfer.effectAllowed = 'move';
        e.stopPropagation();
      });

      dot.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        state.bars[i] = state.bars[i].filter(n => n.id !== note.id);
        renderStaff();
      });

      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        showDurPicker(note, i, dot);
      });

      noteLayer.appendChild(dot);
    }
    bar.appendChild(noteLayer);

    // Slot ghost — shown during dragover to preview placement position
    const ghost = document.createElement('div');
    ghost.className = 'slot-ghost';
    bar._ghostEl = ghost;
    bar.appendChild(ghost);

    // Drop zone for drag targets (transparent overlay)
    const dropZone = document.createElement('div');
    dropZone.className = 'bar-drop-zone';
    bar.appendChild(dropZone);

    attachBarDropListeners(bar, i);
    staffEl.appendChild(bar);
  }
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
  const ghostEl = barEl._ghostEl;

  function computeTargetSlot(e) {
    const rect  = barEl.getBoundingClientRect();
    const xFrac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    return xFracToSlot(xFrac, getPayloadSlotCount());
  }

  barEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (!state.dragPayload) return;

    const sc         = getPayloadSlotCount();
    const targetSlot = computeTargetSlot(e);
    const isNoteMove = state.dragPayload.note !== undefined;
    let valid;

    if (isNoteMove) {
      const { note, sourceBarIndex } = state.dragPayload;
      const excludeId = sourceBarIndex === barIndex ? note.id : null;
      valid = canPlaceNote(state.bars[barIndex], note.abs, targetSlot, sc, excludeId);
    } else {
      valid = chordCanPlace(state.bars[barIndex], state.dragPayload.chord, targetSlot, sc);
    }

    ghostEl.style.left  = `${(targetSlot / SLOTS_PER_BAR) * 100}%`;
    ghostEl.style.width = `${(sc / SLOTS_PER_BAR) * 100}%`;
    ghostEl.className   = `slot-ghost ${valid ? 'valid' : 'invalid'}`;

    e.dataTransfer.dropEffect = isNoteMove ? 'move' : 'copy';
    barEl.classList.add('drag-over');
  });

  barEl.addEventListener('dragleave', (e) => {
    if (!barEl.contains(e.relatedTarget)) {
      barEl.classList.remove('drag-over');
      ghostEl.className = 'slot-ghost';
    }
  });

  barEl.addEventListener('drop', (e) => {
    e.preventDefault();
    barEl.classList.remove('drag-over');
    ghostEl.className = 'slot-ghost';
    if (!state.dragPayload) return;

    const sc         = getPayloadSlotCount();
    const targetSlot = computeTargetSlot(e);

    if (state.dragPayload.note) {
      // Moving an individual note
      const { note, sourceBarIndex } = state.dragPayload;
      const excludeId = sourceBarIndex === barIndex ? note.id : null;
      if (!canPlaceNote(state.bars[barIndex], note.abs, targetSlot, sc, excludeId)) {
        state.dragPayload = null;
        return;
      }
      // Remove from source bar
      state.bars[sourceBarIndex] = state.bars[sourceBarIndex].filter(n => n.id !== note.id);
      // Add to target bar at new slot
      state.bars[barIndex].push({ ...note, startSlot: targetSlot });
    } else {
      // New chord from palette — create individual note objects
      const { chord } = state.dragPayload;
      if (!chordCanPlace(state.bars[barIndex], chord, targetSlot, sc)) {
        state.dragPayload = null;
        return;
      }
      const groupId = makeId('g');
      const notes   = chordToNotes(chord, targetSlot, 1, groupId);
      state.bars[barIndex].push(...notes);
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

createDurPicker();
renderStaff();
renderChordPalette();
