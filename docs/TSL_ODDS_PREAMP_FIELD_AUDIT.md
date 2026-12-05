# OD/DS and PREAMP A — TSL Field Audit (Evidence Pass 3)

**Repository:** `axisogai/gt1-pedalboard`  
**Branch:** `audit/tsl-import-mapping-20261205`  
**Fixture:** Dropbox `My GT-1 Backup.tsl`, 99 presets  
**Source reviewed:** `app/src/main/assets/index.html` on this branch  
**Scope:** read-only schema and scale audit. No application source edits and no MIDI transmission.

## 1. Fixture coverage

All 99 presets contain every key listed below as a numeric value. The key counts are 15 for the `od_ds_` namespace and 30 for `preamp_a_`. No missing values or non-numeric values were observed for these namespaces in this fixture.

### OD/DS field statistics

| TSL field | Min | Max | Distinct | Notes |
|---|---:|---:|---:|---|
| `od_ds_type` | 0 | 21 | 17 | selector |
| `od_ds_on_off` | 0 | 1 | 2 | 41 enabled / 58 disabled |
| `od_ds_drive` | 0 | 97 | 29 | current UI: DRIVE |
| `od_ds_tone` | 42 | 95 | 19 | current UI: TONE |
| `od_ds_effect_level` | 20 | 100 | 28 | current UI: E.LEVEL |
| `od_ds_bottom` | 45 | 100 | 14 | absent from current UI |
| `od_ds_direct_mix` | 0 | 100 | 6 | absent from current UI |
| `od_ds_solo_sw` | 0 | 0 | 1 | always off in this fixture |
| `od_ds_solo_level` | 50 | 100 | 4 | absent from current UI |
| `od_ds_custom_type` | 0 | 0 | 1 | constant in this fixture |
| `od_ds_custom_bottom` | 50 | 50 | 1 | constant |
| `od_ds_custom_top` | 50 | 50 | 1 | constant |
| `od_ds_custom_low` | 50 | 50 | 1 | constant |
| `od_ds_custom_high` | 50 | 50 | 1 | constant |
| `od_ds_custom_character` | 50 | 50 | 1 | constant |

The app declares `GTM.fam.ODDS` with the same binary parameter concepts: Type, Drive, Bottom, Tone, Solo, Solo Level, Effect Level and Direct Mix. Its GTM maxima are respectively 21, 100, 100, 100, 1, 100, 100 and 100. This is a strong field-name/parameter candidate match, but exact TSL-to-binary equivalence still requires a paired known-good binary fixture.

The visible OD block currently exposes only DRIVE, TONE and E.LEVEL. The adapter must retain Bottom, Direct Mix, Solo switch/level and all custom fields even when they are not editable in the current UI.

## 2. PREAMP A field statistics

| TSL field | Min | Max | Distinct | Notes |
|---|---:|---:|---:|---|
| `preamp_a_type` | 0 | 26 | 26 | selector; 24 absent in this backup |
| `preamp_a_on_off` | 1 | 1 | 1 | enabled in all 99 |
| `preamp_a_gain` | 10 | 120 | 39 | current UI: GAIN; critical scale |
| `preamp_a_bass` | 0 | 92 | 28 | current UI: BASS |
| `preamp_a_middle` | 0 | 87 | 32 | current UI: MIDDLE |
| `preamp_a_treble` | 0 | 80 | 32 | current UI: TREBLE |
| `preamp_a_presence` | 0 | 100 | 20 | current UI: PRESENCE |
| `preamp_a_level` | 27 | 90 | 35 | current UI: LEVEL |
| `preamp_a_bright` | 0 | 1 | 2 | GTM field; absent from current UI |
| `preamp_a_gain_sw` | 1 | 1 | 1 | always 1 in fixture |
| `preamp_a_solo_sw` | 0 | 1 | 2 | GTM field; absent from current UI |
| `preamp_a_solo_level` | 20 | 60 | 7 | GTM field; absent from current UI |
| `preamp_a_sp_type` | 1 | 7 | 4 | GTM field; absent from current UI |
| `preamp_a_t_comp` | 10 | 10 | 1 | constant in fixture |
| `preamp_a_mic_type` | 1 | 1 | 1 | microphone field; absent from UI |
| `preamp_a_mic_dis` | 1 | 1 | 1 | microphone field; absent from UI |
| `preamp_a_mic_pos` | 5 | 5 | 1 | microphone field; absent from UI |
| `preamp_a_mic_level` | 100 | 100 | 1 | microphone field; absent from UI |
| `preamp_a_direct_mix` | 0 | 0 | 1 | absent from UI |
| `preamp_a_custom_type` | 0 | 0 | 1 | custom field; constant |
| `preamp_a_custom_bottom` | 50 | 50 | 1 | custom field; constant |
| `preamp_a_custom_edge` | 50 | 50 | 1 | custom field; constant |
| `preamp_a_custom_preamp_low` | 50 | 50 | 1 | custom field; constant |
| `preamp_a_custom_preamp_high` | 50 | 50 | 1 | custom field; constant |
| `preamp_a_custom_char` | 50 | 50 | 1 | custom field; constant |
| `preamp_a_custom_sp_size` | 7 | 7 | 1 | custom speaker field; constant |
| `preamp_a_custom_sp_color_low` | 10 | 10 | 1 | custom speaker field; constant |
| `preamp_a_custom_sp_color_high` | 10 | 10 | 1 | custom speaker field; constant |
| `preamp_a_custom_sp_num` | 2 | 2 | 1 | custom speaker field; constant |
| `preamp_a_custom_sp_cabinet` | 0 | 0 | 1 | custom speaker field; constant |

The current `GTM.fam.PreAmp` includes Bright, Type, Gain, Level, Bass, Middle, Treble, Presence, Spk Type, Solo and Solo Level. The visible UI exposes only Gain, Bass, Middle, Treble, Presence and Level. Microphone, direct-mix, T.Comp and custom-preamp/speaker fields are not represented by the visible controls.

## 3. Critical PREAMP Gain scale finding

The app's binary map defines PREAMP Gain with maximum 120. Its generic UI conversion is:

```js
const k2r = (k,max) => Math.round(k*max/100);
const r2k = (r,max) => Math.max(0,Math.min(100,Math.round(r*100/max)));
```

If TSL Gain is first converted to the normalized 0–100 UI value using `r2k(value,120)`, then converted back with `k2r(ui,120)`, the current rounded conversion does **not** preserve every value. In this fixture, 6 of the 39 distinct Gain values fail an exact round trip:

| TSL Gain | UI normalized | Converted back |
|---:|---:|---:|
| 45 | 38 | 46 |
| 51 | 43 | 52 |
| 63 | 53 | 64 |
| 75 | 63 | 76 |
| 93 | 78 | 94 |
| 99 | 83 | 100 |

Therefore, do not import the TSL Gain directly into `ST.val` and later serialize through the generic percentage conversion if exact preservation is required. Keep the original raw TSL value in the lossless source model; if the UI projection is edited, use an explicit, documented conversion policy and mark the value as changed. An alternative is a control-specific UI representation that preserves the full 0–120 integer domain.

## 4. Selector and switch observations

- `od_ds_type` uses 17 distinct values in the fixture; `OD_ORDER` in the app defines 22 selector names. Existing `typeIdx('OD', selector)` converts selector → `OD_ORDER` → `CAT.OD` display index. Never treat the raw selector as a `CAT.OD` index.
- `preamp_a_type` uses 26 distinct values across the 27-value PREAMP catalogue; selector 24 is absent from this fixture. The app's generic `typeIdx` candidate for PREAMP is direct index mapping. Validate all 27 values before enabling automatic selector edits.
- `od_ds_solo_sw` is zero in all 99 presets; this is fixture coverage, not proof the feature is unsupported.
- `preamp_a_bright` is 1 in 4 presets and 0 in 95; `preamp_a_solo_sw` is 1 in 4 and 0 in 95.
- `preamp_a_sp_type` values observed: 1 (95 presets), 3 (1), 6 (2), 7 (1).
- `preamp_a_on_off` and `preamp_a_gain_sw` are 1 in all 99 presets. Their constant state in this backup does not establish that other values are invalid.

## 5. Adapter disposition

| Field group | Current UI coverage | Safe action at this stage |
|---|---|---|
| OD selector | visible | retain raw selector; use explicit OD selector table only after selector tests |
| OD Drive/Tone/Effect Level | visible | candidate projection; do not claim binary equivalence yet |
| OD Bottom/Direct Mix/Solo/Solo Level | absent | preserve raw fields; do not drop |
| OD custom fields | absent | preserve raw fields |
| PREAMP type | visible | retain raw selector; validate full catalogue mapping |
| PREAMP Gain | visible | preserve raw integer; generic 0–100 round trip is lossy |
| PREAMP Bass/Middle/Treble/Presence/Level | visible | candidate projection; verify scales and binary bytes |
| PREAMP Bright/Solo/Speaker Type | absent | preserve raw fields |
| PREAMP mic/direct/custom/T.Comp fields | absent | preserve raw fields |

## 6. Next validation gates

1. Add fixture-based, pure tests for all OD selectors 0–21 and PREAMP selectors 0–26, including unknown/out-of-range handling.
2. Add exact TSL parse → no-edit serialize tests for all 99 presets, asserting all 1,040 parameter values and all 20 chain IDs remain unchanged.
3. Add scale tests proving raw PREAMP Gain remains unchanged through a no-edit import/export cycle.
4. Obtain a matching TSL preset and binary dump before approving any field-to-address or value-byte mapping.
5. Keep the TSL import isolated from `doImport()` and `pushAll()`; no MIDI calls or hardware interaction during import.

**Evidence boundary:** this pass establishes TSL key presence, numeric distributions, app UI omissions and a concrete lossy conversion hazard. It does not prove that the TSL field values are byte-identical to GT-1 binary memory values.
