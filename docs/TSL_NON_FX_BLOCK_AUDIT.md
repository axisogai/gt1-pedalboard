# TSL Non-FX Block Audit — Evidence Pass 5

**Repository:** `axisogai/gt1-pedalboard`  
**Branch:** `audit/tsl-import-mapping-20261205`  
**Fixture:** Dropbox `My GT-1 Backup.tsl`, 99 presets  
**Source reviewed:** `app/src/main/assets/index.html`  
**Scope:** read-only audit of global blocks outside FX1/FX2, their field coverage and current UI gaps. No source edits and no MIDI transmission.

## 1. Global block field coverage

Every listed key was present as a numeric value in all 99 presets.

| TSL namespace | Keys | Current app support | Main observation |
|---|---:|---|---|
| `delay_` | 24 | DLY | multiple delay modes, D1/D2 sub-times, modulation and composite times |
| `reverb_` | 19 | REV | includes DD-specific fields beyond the visible controls |
| `pedal_fx_` | 11 | PDL | Wah and Pedal Bend data coexist |
| `foot_volume_` | 4 | FV | UI exists, but no `pmap()` branch |
| `ns1_` | 4 | NS (partial) | one suppressor block is represented |
| `ns2_` | 4 | not represented | second suppressor block is absent from UI |
| `chorus_` | 9 | not represented | global Chorus block is distinct from FX-slot Chorus |
| `comp_` | 6 | not represented | global Compressor block |
| `eq_` | 12 | not represented | global EQ block |
| `preamp_b_` | 30 | not represented | second preamp and its speaker/mic/custom fields |
| `master_eq_` | 5 | not represented | separate master EQ |
| `send_return_` | 5 | not represented | external send/return configuration |

These are additional to the 20-position chain. A block's namespace being present in the TSL parameter object does not mean it is enabled or positioned in the chain.

## 2. Delay

All 24 `delay_` fields were present in every preset. Important ranges in the fixture:

| Field | Min | Max | Distinct |
|---|---:|---:|---:|
| `delay_on_off` | 0 | 1 | 2 |
| `delay_type` | 0 | 6 | 6 |
| `delay_delay_time` | 30 | 2009 | 40 |
| `delay_f_back` | 0 | 80 | 20 |
| `delay_high_cut` | 4 | 14 | 8 |
| `delay_effect_level` | 28 | 109 | 28 |
| `delay_direct_mix` | 100 | 100 | 1 |
| `delay_d1_time` | 100 | 600 | 3 |
| `delay_d2_time` | 37 | 450 | 3 |
| `delay_mod_rate` | 30 | 100 | 5 |
| `delay_mod_depth` | 0 | 70 | 6 |

The TSL contains primary delay time, D1 and D2 time low/high pairs, feedback, high cut, levels, tap time and modulation. The current DLY UI exposes only TIME, FEEDBACK, HIGH CUT and E.LEVEL. Preserve all other fields, including the multi-tap D1/D2 fields.

## 3. Reverb

All 19 `reverb_` fields were present in every preset. Selected ranges:

| Field | Min | Max | Distinct |
|---|---:|---:|---:|
| `reverb_on_off` | 0 | 1 | 2 |
| `reverb_type` | 0 | 6 | 7 |
| `reverb_time` | 5 | 64 | 28 |
| `reverb_low_cut` | 2 | 13 | 8 |
| `reverb_high_cut` | 5 | 11 | 7 |
| `reverb_effect_level` | 10 | 98 | 24 |
| `reverb_direct_mix` | 100 | 100 | 1 |
| `reverb_spring_sens` | 0 | 50 | 5 |

Additional fields include density, pre-delay low/high/composite values and a separate DD parameter set (delay time, feedback, high cut, effect level and direct level). The current REV UI exposes TIME, PRE-DELAY, LOW CUT, HIGH CUT and E.LEVEL; it does not expose all DD-specific parameters or Density. Keep all original fields.

## 4. Pedal FX and Foot Volume

### Pedal FX

All 11 `pedal_fx_` fields were present in every preset.

- `pedal_fx_on_off`: 0–1.
- Pedal Bend: pitch 12–48, position 0–100, effect level 100, direct mix 0.
- Wah: type 0–6, position 0–100, pedal min 0, pedal max 100, effect level 80–100, direct mix 0.

The TSL object carries both Pedal Bend and Wah fields. Do not assume one set is disposable because the current UI shows a single PDL block. The current `pmap()` selects PedalWah versus PedalBend using the app's local PDL type index (`t < 6`), but the TSL field `pedal_fx_wah_type` is a separate 0–6 value. That conversion is not yet established as equivalent. Keep the original selector and both parameter groups.

### Foot Volume

All four `foot_volume_` fields were present:

- `foot_volume_volume_curve`: always 2.
- `foot_volume_volume_min`: always 0.
- `foot_volume_volume_max`: always 100.
- `foot_volume_level`: 33–100 (3 distinct values).

The current app has MIN, MAX and LEVEL controls, but `pmap()` has no FV branch. The curve field is not represented. Thus the UI presence of FV does not establish that its values can currently be serialized to binary. Preserve all four fields.

## 5. Noise Suppressor

Both namespaces were present in all 99 presets:

| Field | NS1 min–max | NS2 min–max |
|---|---:|---:|
| `on_off` | 1–1 | 1–1 |
| `threshold` | 14–82 | 30–30 |
| `release` | 0–40 | 30–30 |
| `detect` | 0–0 | 0–0 |

The current UI has one NS block and the binary map uses the `NoiseSuppress` family. The 20-ID chain distinguishes NS1 (ID 13) and NS2 (ID 14), while the current app has only one NS block ID in its reduced nine-block view. Do not merge NS1 and NS2. Preserve both complete groups.

**Source-code caution:** the current app's `SW` table has no NS entry, and `applyPatch()` derives `ST.on.NS` from `P[868] > 0`, while the `NoiseSuppress` GTM map begins at 868 with Threshold. This is not a validated mapping for `ns1_on_off`; do not reuse it as an importer rule. A matching binary fixture is required to identify the true on/off byte.

## 6. Blocks absent from the current editor projection

The following namespaces were present in all 99 presets but are not represented as independent editable blocks in the current app:

- **Global Chorus:** 9 keys (`chorus_on_off`, mode, rate, depth, pre-delay, low/high cut, effect level, direct level). This is separate from the Chorus family inside FX1/FX2.
- **Global Compressor:** 6 keys (`comp_on_off`, type, sustain, attack, tone, level).
- **Global EQ:** 12 keys (on/off, low cut, low/low-mid/high-mid/high gain, frequency/Q and level).
- **PREAMP B:** 30 keys, including selector, gain/tone/level, bright, solo, speaker, microphone, direct mix and custom fields. All 30 fields are constant in this fixture; this does not prove the block is unsupported or irrelevant.
- **Master EQ:** 5 keys (low gain, mid frequency, mid Q, mid gain, high gain).
- **Send/Return:** 5 keys (on/off, mode, send level, return level, adjust).

These groups must remain in the opaque preserved TSL object. Do not silently discard them when projecting to the current nine visible blocks.

## 7. Composite time consistency

The same base-128 relation used by FX composite times was checked for global Delay and Reverb fields. Across all 99 presets, every comparison matched with zero mismatches:

| Composite | Compared | Mismatches |
|---|---:|---:|
| `delay_delay_time` = `delay_delay_time_l + delay_delay_time_h * 128` | 99 | 0 |
| `delay_d1_time` = `delay_d1_time_l + delay_d1_time_h * 128` | 99 | 0 |
| `delay_d2_time` = `delay_d2_time_l + delay_d2_time_h * 128` | 99 | 0 |
| `reverb_dd_delaytime` = `reverb_dd_delaytime_l + reverb_dd_delaytime_h * 128` | 99 | 0 |
| `reverb_pre_delay` = `reverb_pre_delay_l + reverb_pre_delay_h * 128` | 99 | 0 |

Retain both split and composite representations in the original parameter object. For a no-edit import/export, preserve their original values exactly.

## 8. Adapter decisions

1. Treat the full original TSL object as the source of truth; the current UI model is only a partial projection.
2. Keep separate keys for global Chorus and FX-slot Chorus, and for NS1 and NS2.
3. Keep Pedal Bend and Wah subgroups intact; do not infer a TSL selector from the app's local PDL index.
4. Do not enable binary export of FV merely because it has UI controls; the current source has no FV `pmap()` branch.
5. Do not reuse the current NS on/off derivation as a TSL field mapping.
6. Keep PREAMP B, global Compressor, EQ, Chorus, Master EQ and Send/Return opaque until their binary maps and editor support are implemented and tested.
7. Add exact no-edit round-trip assertions over every key and the full 20-ID chain before connecting TSL import to UI state.

**Evidence boundary:** this pass establishes field presence and distributions in one 99-preset TSL backup, confirms selected low/high time composites, and identifies current editor omissions. It does not establish binary addresses, byte values or the semantics of every TSL selector.
