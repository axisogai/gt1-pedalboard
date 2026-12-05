# TSL FX Family and Field Audit — Evidence Pass 4

**Repository:** `axisogai/gt1-pedalboard`  
**Branch:** `audit/tsl-import-mapping-20261205`  
**Fixture:** Dropbox `My GT-1 Backup.tsl`, 99 presets  
**Source reviewed:** `app/src/main/assets/index.html`  
**Scope:** read-only analysis of both FX slots. No application source edits and no MIDI transmission.

## 1. Active selector distribution

The selector counts below are the number of presets using each selector value in the 99-preset fixture. The family labels follow the current app's `FXN` / `FXCAT` table; they are not independent proof that the external TSL selector convention is universal.

| Selector | Current app family | FX1 presets | FX2 presets |
|---:|---|---:|---:|
| 0 | Compressor | 29 | 1 |
| 1 | Limiter | 5 | 1 |
| 2 | T. Wah | 10 | 0 |
| 3 | Graphic EQ | 1 | 1 |
| 4 | Parametric EQ | 15 | 12 |
| 5 | Tone Modify | 4 | 1 |
| 6 | Guitar Sim | 4 | 0 |
| 7 | AC.GTR Sim | 2 | 0 |
| 8 | Slow Gear | 2 | 1 |
| 9 | Octave | 1 | 0 |
| 10 | Pitch Shifter | 1 | 2 |
| 11 | Harmonist | 0 | 0 |
| 12 | Overtone | 4 | 2 |
| 13 | Feedbacker | 0 | 0 |
| 14 | AC. Processor | 0 | 0 |
| 15 | Phaser | 9 | 6 |
| 16 | Flanger | 0 | 5 |
| 17 | Tremolo | 2 | 6 |
| 18 | Rotary | 0 | 3 |
| 19 | Uni-V | 1 | 3 |
| 20 | Vibrato | 1 | 0 |
| 21 | Chorus | 3 | 51 |
| 22 | Sub Delay | 5 | 4 |

The fixture exercises 18 distinct selector values in FX1 and 15 in FX2. Some families are not active in either slot in this backup. Missing active examples do not make those selectors invalid; retain the complete 0–22 selector domain and preserve unknown values.

## 2. TSL family namespace coverage

Every field in the following namespaces was present in the parameter template for the inspected fixture. The count is the number of keys in that family namespace per slot, not the number of controls currently displayed in the UI.

| TSL namespace suffix | Fields in FX1 | Fields in FX2 | Current app family candidate |
|---|---:|---:|---|
| `adv_comp_` | 5 | 5 | Compressor |
| `limiter_` | 6 | 6 | Limiter |
| `t_wah_` | 7 | 7 | T. Wah |
| `graphic_eq_` | 11 | 11 | Graphic EQ |
| `parametric_eq_` | 11 | 11 | Parametric EQ |
| `tone_modify_` | 5 | 5 | Tone Modify |
| `guitar_sim_` | 5 | 5 | Guitar Sim |
| `acsim_` | 4 | 4 | AC.GTR Sim |
| `slow_gear_` | 3 | 3 | Slow Gear |
| `octave_` | 3 | 3 | Octave |
| `pitch_shifter_` | 17 | 17 | Pitch Shifter |
| `harmonist_` | 37 | 37 | Harmonist |
| `overtone_` | 5 | 5 | Overtone |
| `feedbacker_` | 2 | 2 | Feedbacker |
| `ac_processor_` | 7 | 7 | AC. Processor |
| `phaser_` | 8 | 8 | Phaser |
| `flanger_` | 8 | 8 | Flanger |
| `tremolo_` | 4 | 4 | Tremolo |
| `rotary_` | 7 | 7 | Rotary candidate |
| `uni_v_` | 3 | 3 | Uni-V |
| `vibrato_` | 5 | 5 | Vibrato |
| `chorus_` | 6 | 6 | Chorus |
| `sub_delay_` | 9 | 9 | Sub Delay |

The TSL schema also carries additional effect-like namespaces that do not map one-to-one to the current 23-entry `FXCAT` list, including `2x2_chorus_`, `auto_wah_`, `sub_wah_`, `defretter_`, `wave_synth_`, `sitar_sim_`, `pan_`, `slicer_`, `ring_mod_`, `humanizer_`, `sound_hold_`, `rotary2_` and `sub_od_ds_`. These must remain in the preserved source model. Do not infer that they are aliases for one of the 23 app families without independent evidence.

The full `fx1_` and `fx2_` namespaces contain 268 and 263 keys respectively in the first preset. The parameter template is much broader than the active effect selector and current UI projection.

## 3. Confirmed composite time representation

Seven low/high time pairs were checked across the fixture. For every preset in which all three fields were present, the composite value matched:

```js
composite = low + high * 128
```

| Composite field | Compared presets | Mismatches |
|---|---:|---:|
| `fx1_sub_delay_time` | 99 | 0 |
| `fx2_sub_delay_time` | 99 | 0 |
| `fx1_pitch_shifter_ps1pre_dly` | 99 | 0 |
| `fx1_pitch_shifter_ps2pre_dly` | 99 | 0 |
| `fx1_harmonist_hr1pre_dly` | 99 | 0 |
| `fx1_harmonist_hr2pre_dly` | 99 | 0 |
| `delay_delay_time` | 99 | 0 |

This is a strong internal TSL consistency result for these duplicated fields. Preserve the original low byte, high byte and composite field. A no-edit round trip must not regenerate or overwrite one representation from another unless the adapter explicitly marks the value as edited. The paired binary memory encoding still needs a matching binary fixture before it can be approved for hardware serialization.

## 4. Material field-shape differences and risks

### Graphic EQ is not a direct name match

TSL exposes ten frequency bands: 31 Hz, 62 Hz, 125 Hz, 250 Hz, 500 Hz, 1 kHz, 2 kHz, 4 kHz, 8 kHz and 16 kHz, plus Level.

The current app's `GTM.fam.GraphicEQ` defines only seven bands: 100 Hz, 200 Hz, 400 Hz, 800 Hz, 1.6 kHz, 3.2 kHz and 6.4 kHz, plus Level. These are not matching frequency labels or a one-to-one field set. Do not map bands by array position or fuzzy name. A documented frequency-response conversion or raw-field preservation is required.

### Harmonist and Pitch Shifter contain composite and multi-voice data

Harmonist has 37 TSL fields, including HR1/HR2 harmony, levels, pre-delay low/high/composite values, feedback and a large set of note-name fields. Pitch Shifter has 17 fields, including two pitch voices, fine tuning, voice/mode selectors, pre-delay and feedback. The current app's family maps expose only a reduced projection. Preserve all unconsumed fields and do not flatten two-voice controls into one knob.

### Rotary namespace ambiguity

The fixture contains both `rotary_` and `rotary2_` namespaces. The `rotary_` group includes speed select, slow/fast rates, rise/fall, depth and level. The separate `rotary2_` group includes balance, speed selection, slow/fast rates, rise/fall, depth, level and direct mix.

The current app has one `Rotary` family definition with a different control set (including B/H Balance and Transition). The TSL `rotary_` and `rotary2_` fields must not be guessed into the current map. Keep both namespaces intact pending authoritative schema or matched binary evidence.

### Other non-identical shapes

- Sub Delay includes `time_l`, `time_h` and a composite `time`; all three agree under the verified base-128 relation in the 99-preset fixture.
- Chorus has TSL fields `mode`, `rate`, `depth`, `lowcut`, `hicut`, `e_level`; GTM's Chorus map has Mode, Rate, Depth, Low Cut, High Cut and Effect Level. These are candidate semantic matches, not binary proof.
- Phaser includes `type`, `rate`, `depth`, `manual`, `reso`, `step_rate`, `effect_level`, `direct_mix`; the app map uses Stage rather than Type. Explicit alias and enum tests are needed.
- Compressor's TSL `adv_comp_type` is an additional selector within the family and must not be confused with the outer `fxN_fx_type` selector.
- TSL has a `sub_od_ds_` parameter group inside each FX slot in addition to the main OD/DS block. Preserve it; do not merge it with `od_ds_*`.

## 5. Safe adapter contract additions

1. Select the outer family only from `fxN_fx_type`; never infer it from whichever namespace has non-default values.
2. Maintain separate exact prefixes for FX1 and FX2.
3. Keep the entire original FX parameter namespace, including inactive families and the extra effect-like namespaces listed above.
4. Map only explicit field names with tested enum, scale, width and composite rules.
5. Treat Graphic EQ, Rotary/Rotary2, Harmonist, Pitch Shifter and every extra namespace as unresolved until a reliable field-level reference exists.
6. For composite low/high values, retain all original fields and test no-edit preservation before any edited-value normalization.
7. Never use the current nine-block chain or the current reduced FX knob list as a reason to discard TSL fields.

## 6. Validation still required

- Obtain matching TSL and binary dumps for the same preset before approving any TSL-to-binary address or byte mapping.
- Add tests for all outer FX selectors 0–22, including both slots and unknown selector values.
- Add exact no-edit round-trip tests for every key in the 1,040-key parameter object.
- Add family-specific tests for enums, non-100 ranges, two-byte values, multi-voice values and composite fields.
- Keep the TSL importer pure and local-only; do not call `doImport()`, `pushAll()`, `pushOrder()`, `pushType()`, `pushKnob()` or `send()`.

**Evidence boundary:** this pass confirms namespace inventory, active selector distribution and internal consistency of selected composite time fields in one 99-preset backup. It does not prove the external TSL schema is universal or that the current app's GTM memory offsets and parameter encodings are byte-equivalent.
