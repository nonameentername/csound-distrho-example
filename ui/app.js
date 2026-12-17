(async function () {
  const api = window.csoundDistrho;

  const paramsEl = document.getElementById('params');
  const controls = new Map();

  const formatParamValue = (param, v) => {
    const num = Number(v);
    const digits = (param.max - param.min) >= 100 ? 0 : 2;
    return `${num.toFixed(digits)}${param.unit ? ' ' + param.unit : ''}`;
  };

  if (api) {
    const info = await api.getPluginInfo();
    const values = await api.getParameters();

    document.getElementById('plugin-name').textContent = info.name || 'CsoundDistrhoExample';
    document.getElementById('plugin-meta').textContent =
      `${info.description || ''} ${info.version ? 'v' + info.version : ''}`.trim();

    (info.parameters || []).forEach((param, idx) => {
      const row = document.createElement('div');
      row.className = 'param-row';

      const nameEl = document.createElement('div');
      nameEl.className = 'param-name';
      nameEl.textContent = param.name || param.symbol || `Param ${idx}`;
      nameEl.title = param.description || '';

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'param-slider';
      slider.min = param.min;
      slider.max = param.max;
      slider.step = (param.max - param.min) / 1000 || 0.001;
      const initialVal = values[idx] !== undefined ? values[idx] : param.default;
      slider.value = initialVal;

      const valueEl = document.createElement('div');
      valueEl.className = 'param-value';
      valueEl.textContent = formatParamValue(param, initialVal);

      let editing = false;
      const startEdit = () => {
        if (!editing) {
          editing = true;
          api.beginEdit(idx);
        }
      };
      const stopEdit = () => {
        if (editing) {
          editing = false;
          api.endEdit(idx);
        }
      };

      slider.addEventListener('pointerdown', startEdit);
      slider.addEventListener('pointerup', stopEdit);
      slider.addEventListener('pointercancel', stopEdit);
      slider.addEventListener('blur', stopEdit);
      slider.addEventListener('input', () => {
        const v = Number(slider.value);
        valueEl.textContent = formatParamValue(param, v);
        api.setParameter(idx, v);
      });

      controls.set(idx, { param, slider, valueEl });
      row.append(nameEl, slider, valueEl);
      paramsEl.appendChild(row);
    });

    api.onParameterChanged(({ index, value }) => {
      const ctrl = controls.get(index);
      if (ctrl) {
        ctrl.slider.value = value;
        ctrl.valueEl.textContent = formatParamValue(ctrl.param, value);
      }
    });
  }

  // Full 88-key piano keyboard: A0 (MIDI 21) through C8 (MIDI 108)
  const FIRST_NOTE = 21;
  const LAST_NOTE = 108;
  const BLACK_SEMITONES = new Set([1, 3, 6, 8, 10]);

  const kbEl = document.getElementById('keyboard');
  const keyElements = new Map();
  const whiteKeys = [];
  const blackKeys = [];

  for (let note = FIRST_NOTE; note <= LAST_NOTE; note++) {
    if (BLACK_SEMITONES.has(note % 12)) {
      blackKeys.push({ note, whiteIndex: whiteKeys.length });
    } else {
      whiteKeys.push(note);
    }
  }

  const whiteWidthPct = 100 / whiteKeys.length;
  const blackWidthPct = whiteWidthPct * 0.65;

  const uiNotes = new Set();
  let midiNotes = new Set();

  const updateKeyHighlight = (note) => {
    const el = keyElements.get(note);
    if (el) el.classList.toggle('active', uiNotes.has(note) || midiNotes.has(note));
  };

  const uiNoteOn = (note) => {
    if (uiNotes.has(note)) return;
    uiNotes.add(note);
    if (api) api.sendNote(0, note, 100);
    updateKeyHighlight(note);
  };

  const uiNoteOff = (note) => {
    if (!uiNotes.has(note)) return;
    uiNotes.delete(note);
    if (api) api.sendNote(0, note, 0);
    updateKeyHighlight(note);
  };

  let pointerDown = false;
  let pointerNote = null;

  const noteFromPoint = (x, y) => {
    const target = document.elementFromPoint(x, y);
    if (!target || !target.dataset || target.dataset.note === undefined) {
      return null;
    }
    return Number(target.dataset.note);
  };

  whiteKeys.forEach((note) => {
    const el = document.createElement('div');
    el.className = 'key-white';
    el.dataset.note = String(note);
    keyElements.set(note, el);
    kbEl.appendChild(el);
  });

  blackKeys.forEach(({ note, whiteIndex }) => {
    const el = document.createElement('div');
    el.className = 'key-black';
    el.dataset.note = String(note);
    el.style.width = `${blackWidthPct}%`;
    el.style.left = `${whiteIndex * whiteWidthPct - blackWidthPct / 2}%`;
    keyElements.set(note, el);
    kbEl.appendChild(el);
  });

  kbEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    kbEl.setPointerCapture(e.pointerId);
    pointerDown = true;
    const note = noteFromPoint(e.clientX, e.clientY);
    if (note !== null) {
      pointerNote = note;
      uiNoteOn(note);
    }
  });

  kbEl.addEventListener('pointermove', (e) => {
    if (!pointerDown) return;
    const note = noteFromPoint(e.clientX, e.clientY);
    if (note !== pointerNote) {
      if (pointerNote !== null) uiNoteOff(pointerNote);
      pointerNote = note;
      if (pointerNote !== null) uiNoteOn(pointerNote);
    }
  });

  const releasePointer = () => {
    if (!pointerDown) return;
    pointerDown = false;
    if (pointerNote !== null) {
      uiNoteOff(pointerNote);
      pointerNote = null;
    }
  };

  kbEl.addEventListener('pointerup', releasePointer);
  kbEl.addEventListener('pointercancel', releasePointer);

  // Computer keyboard shortcut octave (C4-C5)
  const keyBinding = new Map([
    ['a', 60], ['w', 61], ['s', 62], ['e', 63], ['d', 64],
    ['f', 65], ['t', 66], ['g', 67], ['y', 68], ['h', 69],
    ['u', 70], ['j', 71], ['k', 72]
  ]);

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const note = keyBinding.get(e.key.toLowerCase());
    if (note !== undefined) uiNoteOn(note);
  });
  window.addEventListener('keyup', (e) => {
    const note = keyBinding.get(e.key.toLowerCase());
    if (note !== undefined) uiNoteOff(note);
  });
  window.addEventListener('blur', () => {
    releasePointer();
    for (const note of Array.from(uiNotes)) uiNoteOff(note);
  });

  // Live MIDI highlight updates from the DSP/host
  if (api) {
    const applyMidiNotes = (notes) => {
      const next = new Set(notes || []);
      const changed = new Set([...midiNotes, ...next]);
      midiNotes = next;
      for (const note of changed) updateKeyHighlight(note);
    };

    applyMidiNotes(await api.getActiveNotes());
    api.onMidiNotesChanged(applyMidiNotes);
  }
})();
