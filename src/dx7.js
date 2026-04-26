export const LFO_WAVES = ['Triangle', 'Saw Down', 'Saw Up', 'Square', 'Sine', 'S/Hold'];
export const CURVE_NAMES = ['-Lin', '-Exp', '+Exp', '+Lin'];
export const OSC_MODES = ['Ratio', 'Fixed'];

// DX7 algorithms: which operators are carriers (output to audio), 1-indexed
export const ALG_CARRIERS = [
  [1, 3, 5],   // 1
  [1, 3, 5],   // 2
  [1, 3, 5],   // 3
  [1, 3, 5],   // 4
  [1, 3, 5],   // 5
  [1, 3, 5],   // 6
  [1, 3],      // 7
  [1, 3],      // 8
  [1, 3],      // 9
  [1, 3],      // 10
  [1, 3],      // 11
  [1, 3],      // 12
  [1, 3],      // 13
  [1, 3],      // 14
  [1, 2, 3],   // 15
  [1, 2, 3],   // 16
  [1, 2, 3],   // 17
  [1, 2, 3],   // 18
  [1, 2, 3, 4],// 19
  [1, 2, 3, 4],// 20
  [1, 2, 3, 4, 5], // 21
  [1, 2, 3, 4, 5], // 22
  [1, 2, 3, 4, 5], // 23
  [1, 2, 3, 4, 5], // 24
  [1, 2, 3, 4, 5], // 25
  [1, 2, 3, 4, 5], // 26
  [1, 2, 3, 4, 5, 6], // 27
  [1, 2, 3, 4, 5, 6], // 28
  [1, 2, 3, 4, 5, 6], // 29
  [1, 2, 3, 4, 5, 6], // 30
  [1, 2, 3, 4, 5, 6], // 31
  [1, 2, 3, 4, 5, 6], // 32
];

function parseOperator(data, base) {
  return {
    egRates:       [data[base], data[base+1], data[base+2], data[base+3]],
    egLevels:      [data[base+4], data[base+5], data[base+6], data[base+7]],
    kbdBreakPoint: data[base+8],
    kbdLeftDepth:  data[base+9],
    kbdRightDepth: data[base+10],
    leftCurve:     data[base+11] & 0x03,
    rightCurve:    (data[base+11] >> 2) & 0x03,
    rateScaling:   data[base+12] & 0x07,
    detune:        (data[base+12] >> 3) & 0x0f,
    ampModSens:    data[base+13] & 0x03,
    keyVelSens:    (data[base+13] >> 2) & 0x07,
    outputLevel:   data[base+14],
    oscMode:       data[base+15] & 0x01,
    freqCoarse:    (data[base+15] >> 1) & 0x1f,
    freqFine:      data[base+16],
  };
}

export function parsePatch(data) {
  // File stores operators OP6..OP1 (index 0=OP6, 5=OP1)
  const operators = [];
  for (let i = 0; i < 6; i++) operators.push(parseOperator(data, i * 17));
  // Reverse so operators[0]=OP1, operators[5]=OP6 for user-facing display
  operators.reverse();

  return {
    name:          String.fromCodePoint(...data.slice(118, 128)).replace(/[^\x20-\x7E]/g, '').trimEnd(),
    operators,
    pitchEgRates:  [data[102], data[103], data[104], data[105]],
    pitchEgLevels: [data[106], data[107], data[108], data[109]],
    algorithm:     data[110] & 0x1f,
    feedback:      data[111] & 0x07,
    oscKeySync:    (data[111] >> 3) & 0x01,
    lfoSpeed:      data[112],
    lfoDelay:      data[113],
    lfoPMD:        data[114],
    lfoAMD:        data[115],
    lfoKeySync:    data[116] & 0x01,
    lfoWave:       (data[116] >> 1) & 0x07,
    pitchModSens:  (data[116] >> 4) & 0x07,
    transpose:     data[117],
    raw:           new Uint8Array(data),
  };
}

function writeOperator(raw, base, op) {
  raw[base]    = clamp(op.egRates[0], 0, 99);
  raw[base+1]  = clamp(op.egRates[1], 0, 99);
  raw[base+2]  = clamp(op.egRates[2], 0, 99);
  raw[base+3]  = clamp(op.egRates[3], 0, 99);
  raw[base+4]  = clamp(op.egLevels[0], 0, 99);
  raw[base+5]  = clamp(op.egLevels[1], 0, 99);
  raw[base+6]  = clamp(op.egLevels[2], 0, 99);
  raw[base+7]  = clamp(op.egLevels[3], 0, 99);
  raw[base+8]  = clamp(op.kbdBreakPoint, 0, 99);
  raw[base+9]  = clamp(op.kbdLeftDepth, 0, 99);
  raw[base+10] = clamp(op.kbdRightDepth, 0, 99);
  raw[base+11] = (op.leftCurve & 0x03) | ((op.rightCurve & 0x03) << 2);
  raw[base+12] = (op.rateScaling & 0x07) | ((op.detune & 0x0f) << 3);
  raw[base+13] = (op.ampModSens & 0x03) | ((op.keyVelSens & 0x07) << 2);
  raw[base+14] = clamp(op.outputLevel, 0, 99);
  raw[base+15] = (op.oscMode & 0x01) | ((op.freqCoarse & 0x1f) << 1);
  raw[base+16] = clamp(op.freqFine, 0, 99);
}

export function serializePatch(patch) {
  const raw = new Uint8Array(128);
  // Operators stored as OP6..OP1 in file (reverse of our display order)
  const fileOrder = [...patch.operators].reverse();
  for (let i = 0; i < 6; i++) writeOperator(raw, i * 17, fileOrder[i]);

  for (let i = 0; i < 4; i++) {
    raw[102+i] = clamp(patch.pitchEgRates[i], 0, 99);
    raw[106+i] = clamp(patch.pitchEgLevels[i], 0, 99);
  }

  raw[110] = patch.algorithm & 0x1f;
  raw[111] = (patch.feedback & 0x07) | ((patch.oscKeySync & 0x01) << 3);
  raw[112] = clamp(patch.lfoSpeed, 0, 99);
  raw[113] = clamp(patch.lfoDelay, 0, 99);
  raw[114] = clamp(patch.lfoPMD, 0, 99);
  raw[115] = clamp(patch.lfoAMD, 0, 99);
  raw[116] = (patch.lfoKeySync & 0x01) | ((patch.lfoWave & 0x07) << 1) | ((patch.pitchModSens & 0x07) << 4);
  raw[117] = clamp(patch.transpose, 0, 48);

  const name = patch.name.padEnd(10, ' ').slice(0, 10);
  for (let i = 0; i < 10; i++) raw[118+i] = name.codePointAt(i) || 32;

  return raw;
}

export function parseSysEx(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] !== 0xf0 || bytes[1] !== 0x43) throw new Error('Not a valid Yamaha SysEx file');
  return Array.from({ length: 32 }, (_, i) =>
    parsePatch(bytes.slice(6 + i * 128, 6 + i * 128 + 128))
  );
}

export function buildSysEx(patches) {
  const header = [0xf0, 0x43, 0x00, 0x09, 0x20, 0x00];
  const body = patches.flatMap(p => Array.from(serializePatch(p)));
  const checksum = (-body.reduce((s, b) => s + b, 0)) & 0x7f;
  return new Uint8Array([...header, ...body, checksum, 0xf7]);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v | 0));
}

export function transposeToSemitones(t) {
  return t - 24;
}

export function semitonesToTranspose(s) {
  return Math.max(0, Math.min(48, s + 24));
}
