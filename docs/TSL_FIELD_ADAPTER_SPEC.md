# TSL Field Adapter Specification — Evidence Pass 1

**Repository:** `axisogai/gt1-pedalboard`  
**Branch:** `audit/tsl-import-mapping-20261205`  
**Scope:** read-only analysis of the TSL importer boundary. This document does not change application code and does not authorize MIDI transmission.

## 1. Source fixture and reproducible facts

Inspected Dropbox file `/GT1/presets/My GT-1 Backup.tsl` (`My GT-1 Backup.tsl`).

- Top-level keys: `version`, `device`, `patchList`, `liveSetData`.
- Device: `GT-1`; version: `1.0.0`.
- `patchList` contains 99 presets.
- Each inspected preset's `params` object contains 1,040 keys.
- Each preset contains both `fx_chain_position1` … `fx_chain_position20` and `chainParams.position1` … `position20`, plus `chainParams.positionList`.
- For the inspected first preset, the 20 values in `fx_chain_position1..20` exactly match `chainParams.positionList` in order. Preserve the original array and unknown chain IDs; do not reduce it to the nine visible app blocks.

The first preset's chain is:

```json
[0,1,4,8,10,14,17,5,11,15,2,13,12,6,7,9,18,3,19,16]
```

## 2. TSL keys and current app controls

The app's current UI stores editable values in `ST.val["BLOCK:KNOB"]` on a normalized 0–100 scale. Its `pmap()` function is a **GT-1 binary memory address map**, not a TSL JSON adapter. It returns memory offsets, widths and maxima for SysEx operations. Do not use those offsets as TSL field names.

### OD/DS

Observed TSL fields:

| TSL field | Current UI control | Status |
|---|---|---|
| `od_ds_type` | OD type selector | selector candidate only; ordering must be tested |
| `od_ds_drive` | `DRIVE` | direct semantic candidate; range conversion not validated |
| `od_ds_tone` | `TONE` | direct semantic candidate; range conversion not validated |
| `od_ds_effect_level` | `E.LEVEL` | direct semantic candidate; range conversion not validated |
| `od_ds_bottom` | — | not represented in current OD UI |
| `od_ds_direct_mix` | — | not represented in current OD UI |
| `od_ds_solo_sw`, `od_ds_solo_level` | — | not represented in current OD UI |
| `od_ds_on_off` | OD on/off | boolean candidate; validate encoding |

The app's `OD_ORDER` is intentionally different from `CAT.OD` display order. The adapter must use a verified selector conversion table, not `CAT.OD[index]` assumptions.

### PREAMP A

Observed TSL fields include:

- Selector and state: `preamp_a_type`, `preamp_a_on_off`
- Six current app controls: `preamp_a_gain`, `preamp_a_bass`, `preamp_a_middle`, `preamp_a_treble`, `preamp_a_presence`, `preamp_a_level`
- Additional fields not exposed by the current UI: `preamp_a_bright`, `preamp_a_gain_sw`, `preamp_a_solo_sw`, `preamp_a_solo_level`, `preamp_a_sp_type`, microphone fields, direct mix and custom-preamp fields.

Important range evidence from the 99-preset fixture: `preamp_a_gain` ranges from 10 to 120, while the app's normalized knob model is 0–100 and its binary map declares a maximum of 120. A naïve copy of TSL value 80 into `ST.val` followed by existing percent-to-binary scaling would change the value. A dedicated encode/decode rule is required.

### FX1 and FX2

The selector fields are `fx1_fx_type` and `fx2_fx_type`. The TSL file contains separate parameter namespaces for each slot:

- `fx1_<family>_<parameter>`
- `fx2_<family>_<parameter>`

Examples present in the fixture include:

- Chorus: `fx1_chorus_rate`, `fx1_chorus_depth`, `fx1_chorus_e_level`
- Phaser: `fx2_phaser_rate`, `fx2_phaser_depth`, `fx2_phaser_manual`, `fx2_phaser_effect_level`
- Compressor: `fx1_adv_comp_sustain`, `fx1_adv_comp_attack`, `fx1_adv_comp_tone`, `fx1_adv_comp_level`
- Graphic EQ: `fx1_graphic_eq_31hz` … `fx1_graphic_eq_16khz`, `fx1_graphic_eq_level`
- Parametric EQ: `fx2_parametric_eq_low_gain`, `fx2_parametric_eq_low_mid_freq`, `fx2_parametric_eq_low_mid_q`, `fx2_parametric_eq_high_mid_gain`
- Sub Delay: `fx1_sub_delay_time_l`, `fx1_sub_delay_time_h`, `fx1_sub_delay_f_back`, `fx1_sub_delay_effect_level`

The current UI's 23-family FX catalogue and `GTM.fam` map its controls to binary parameter definitions. This establishes catalogue/UI coverage, not proof that every TSL field has the same unit, scale, enum ordering or binary representation.

Some FX families contain paired or composite values (for example delay time low/high bytes), enum subfields, multiple voices, and controls absent from the current UI. Do not flatten them into a single 0–100 knob. Preserve all unconsumed fields.

## 3. Selector conversion policy

Candidate selector fields:

| Block | TSL selector | App catalog | Conversion status |
|---|---|---|---|
| OD | `od_ds_type` | `CAT.OD` + `OD_ORDER` | unresolved; verify selector order independently |
| PREAMP A | `preamp_a_type` | `CAT.PRA` | unresolved; verify all 27 selector values |
| FX1 | `fx1_fx_type` | `CAT.FX` + `FXCAT` | unresolved; verify all 23 values |
| FX2 | `fx2_fx_type` | `CAT.FX` + `FXCAT` | unresolved; verify all 23 values |

The fixture contains 17 distinct OD selector values, 26 distinct PREAMP A selector values, 18 distinct FX1 selector values, and 15 distinct FX2 selector values. These counts demonstrate broad selector coverage in the backup, but do not establish numeric equivalence with the app's selector indexes or binary type bytes.

## 4. Required adapter contract

Implement a pure adapter in a separate module before connecting it to UI state:

1. Parse and validate the TSL document and select one `patchList` entry.
2. Retain the complete original preset object and complete `params` object.
3. Read all 20 chain IDs from `chainParams.positionList` (or the equivalent numbered fields only when the list is absent); preserve unknown IDs and original ordering.
4. Convert only fields with explicit, tested mappings into the current app's normalized state.
5. Store unmapped TSL fields and unsupported modules in an opaque preserved payload. Never discard them on import/export.
6. Apply a reversible mapping for non-0–100 values, multi-byte values, booleans and enums. Record conversion warnings rather than silently clamping.
7. Keep import local-only. It must not call `pushAll()`, `pushOrder()`, `pushType()`, `pushKnob()`, `send()`, or any Android MIDI bridge.

### Import isolation

Current `doImport()` calls `pushAll()` after `importPatch()`. A TSL importer must be a separate code path and must not call `doImport()` or reuse its write-triggering completion behavior. The safe first milestone is preview/local state only.

## 5. Validation gates before source implementation

- **Gate A — field presence:** compare exact TSL key names and types across the full fixture; identify required and optional keys.
- **Gate B — selector semantics:** confirm each selector value against BOSS documentation or known-good presets, not merely app array order.
- **Gate C — value semantics:** establish min/max, enum tables, units, multi-byte composition and normalized UI conversion for each mapped control.
- **Gate D — binary correspondence:** obtain matching TSL and GT-1 binary data for the same preset and compare exact bytes/addresses. Without this, do not claim a TSL-to-binary mapping is verified.
- **Gate E — round trip:** TSL parse → app projection → TSL serialization must preserve every unmodified key/value and the full chain exactly.
- **Gate F — side-effect test:** prove import does not send MIDI or mutate hardware; test only with MIDI bridge disconnected or a mocked transport.

## 6. Known implementation gaps from current `index.html`

- `pmap()` supports OD, PREAMP A, DLY, REV, NS, PDL, FX1 and FX2 for binary writes, but it is not a TSL mapper.
- OD UI omits Bottom, Direct Mix and Solo controls present in TSL.
- PREAMP A UI exposes six controls but TSL contains additional amp, speaker, microphone and custom fields.
- FX UI has a 23-family catalogue; the TSL file contains further family namespaces and controls beyond that reduced catalogue.
- FV has UI knobs but no `pmap()` branch.
- The visual nine-block chain cannot represent the complete 20-ID GT-1 chain. The original 20-ID chain must remain intact in the preserved TSL model.

## 7. Evidence boundary

This is a fixture/schema and source-code audit. It does **not** prove exact TSL-to-binary offsets, all enum correspondences, or lossless editing by the current app. No source code was modified and no MIDI message was sent during this audit.
