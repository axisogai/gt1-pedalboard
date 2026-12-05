# TSL Selector and FX Family Matrix — Evidence Pass 2

**Branch:** `audit/tsl-import-mapping-20261205`  
**Fixture:** Dropbox `My GT-1 Backup.tsl`, 99 presets  
**Source:** `app/src/main/assets/index.html` on this branch  
**Safety:** documentation and analysis only; no source code changes; no MIDI transmission.

## 1. Selector encoding found in the current application

The application contains these conversion functions:

```js
const typeByte=(id,i)=>{
  const n=CAT[B[id].cat][i].name;
  if(id==='OD') return OD_ORDER.indexOf(n);
  if(B[id].cat==='FX') return FXCAT[n];
  return i;
};
const typeIdx=(id,t)=>{
  if(id==='OD'){
    const n=OD_ORDER[t];
    return CAT.OD.findIndex(x=>x.name===n);
  }
  if(B[id].cat==='FX')
    return CAT.FX.findIndex(x=>FXCAT[x.name]===t);
  return t<CAT[B[id].cat].length?t:-1;
};
```

This establishes the app's selector convention and provides a strong candidate TSL adapter mapping:

| TSL selector | Current app catalog | Adapter conversion candidate |
|---|---|---|
| `od_ds_type` | `CAT.OD` with `OD_ORDER` | TSL selector → `OD_ORDER[selector]` → matching `CAT.OD` index |
| `preamp_a_type` | `CAT.PRA` | direct catalog index, subject to selector validation |
| `fx1_fx_type` | `CAT.FX` + `FXCAT` | find catalog item where `FXCAT[name] === selector` |
| `fx2_fx_type` | `CAT.FX` + `FXCAT` | same conversion as FX1 |

For OD/DS the ordering difference is material. `CAT.OD` is a display/catalogue order; `OD_ORDER` is the selector order. Never use the raw TSL selector as a `CAT.OD` array index.

The source code confirms how the app converts between its catalog indexes and binary selector values. It does not, by itself, prove that every external TSL file version uses the same selector convention. Treat these as adapter candidates and retain the original numeric selector in the preserved source object.

## 2. Selector coverage in the 99-preset fixture

| Selector field | Distinct values observed | Catalog size |
|---|---:|---:|
| `od_ds_type` | 17 | 22 |
| `preamp_a_type` | 26 | 27 |
| `fx1_fx_type` | 18 | 23 |
| `fx2_fx_type` | 15 | 23 |

Observed OD selectors: `0,1,2,3,4,6,9,10,11,12,13,14,15,16,19,20,21`.

Observed PREAMP A selectors: `0–23,25,26` (selector 24 was not present in this fixture).

Observed FX1 selectors: `0–10,12,15,17,19,20,21,22`.

Observed FX2 selectors: `0,1,3,4,5,8,10,12,15,16,17,18,19,21,22`.

Absence in this backup is not evidence that an effect type is invalid. The adapter must support the complete catalog and preserve unknown selector values without coercion.

## 3. FX selector → family mapping

The application defines the following selector table in `FXCAT`. These are the numeric family IDs used by `GTM.fx` and `FXN`:

| Selector | FX family |
|---:|---|
| 0 | Compressor |
| 1 | Limiter |
| 2 | T. Wah |
| 3 | Graphic EQ |
| 4 | Parametric EQ |
| 5 | Tone Modify |
| 6 | Guitar Sim |
| 7 | AC.GTR Sim |
| 8 | Slow Gear |
| 9 | Octave |
| 10 | Pitch Shifter |
| 11 | Harmonist |
| 12 | Overtone |
| 13 | Feedbacker |
| 14 | AC. Processor |
| 15 | Phaser |
| 16 | Flanger |
| 17 | Tremolo |
| 18 | Rotary |
| 19 | Uni-V |
| 20 | Vibrato |
| 21 | Chorus |
| 22 | Sub Delay |

TSL parameter namespaces are slot-specific. For FX1, use `fx1_`; for FX2, use `fx2_`. The selector chooses the family; do not infer the active family from whichever parameter values happen to be non-default.

## 4. Critical distinction: selector, family parameter, and binary map

There are three different layers:

1. **TSL selector:** e.g. `fx1_fx_type = 21`.
2. **TSL parameter namespace:** e.g. `fx1_chorus_rate`, `fx1_chorus_depth`, `fx1_chorus_e_level`.
3. **Binary parameter map:** `GTM.fam.Chorus` with offsets, widths and maxima, placed at the slot-specific base address in `GTM.fx[21]`.

The current app's `pmap()` resolves UI knob labels against `GTM.fam` and then adds the selected block's binary base address. It does **not** resolve TSL JSON keys. The TSL adapter must be a separate explicit mapping layer; it must not call `pmap()` as if its `lin` values were TSL field names.

## 5. Initial family-field candidates

The following mappings are semantically plausible based on the TSL key names and current GTM parameter names. They are **not yet approved for automatic value conversion** until binary fixtures or authoritative TSL schema documentation establish exact value encoding.

| Family | TSL key examples | GTM control | Notes |
|---|---|---|---|
| Compressor | `fxN_adv_comp_sustain`, `_attack`, `_tone`, `_level` | Sustain, Attack, Tone, Level | TSL also has `adv_comp_type`; inspect selector semantics |
| Limiter | `fxN_limiter_attack`, `_thresh`, `_ratio`, `_release`, `_level` | Attack, Threshold, Ratio, Release, Level | Ratio has non-100 max in GTM |
| Graphic EQ | `fxN_graphic_eq_*` | frequency-band controls | TSL frequency labels and GTM's GT-1 bands do not share identical labels; explicit band mapping required |
| Parametric EQ | `fxN_parametric_eq_*` | Low/Low-Mid/High-Mid/High controls | Q, frequency and gain use different ranges |
| Phaser | `fxN_phaser_rate`, `_depth`, `_manual`, `_reso`, `_effect_level` | Rate, Depth, Manual, Reso, Effect Level | Stage selector and Direct Mix also exist |
| Chorus | `fxN_chorus_mode`, `_rate`, `_depth`, `_lowcut`, `_hicut`, `_e_level` | Mode, Rate, Depth, Low Cut, High Cut, Effect Level | GTM has non-100 maxima for Mode, Rate, Low/High Cut |
| Sub Delay | `fxN_sub_delay_time*`, `_f_back`, `_high_cut`, `_effect_level`, `_direct_mix` | Time, Feedback, High Cut, Effect Level, Direct Level | Time is split across TSL fields and binary uses a 2-byte value |

Here `N` means `1` or `2`, not a literal key prefix.

## 6. Safe adapter behavior

For each FX slot:

1. Read `fxN_fx_type`.
2. Resolve it through an explicit selector table.
3. Select only that family's TSL keys under the same slot prefix.
4. Map only controls with an explicit key/enum/scale definition.
5. Keep every other TSL key, including inactive family defaults, untouched in the preserved source object.
6. If a selector is unknown, show it as unsupported and preserve the original selector and all parameter keys.

Do not map a generic key such as `fxN_level` by fuzzy matching. Use exact keys and explicit aliases only.

## 7. Required tests before implementation

- Every selector 0–22 resolves to exactly one FX family; unknown values return an explicit unsupported result.
- FX1 and FX2 use the same selector table but distinct parameter prefixes and binary bases.
- OD selector conversion is reversible through `OD_ORDER` and `CAT.OD`.
- PREAMP selector conversion is checked for all 27 entries, including selector 24 absent from this fixture.
- A fixture preset imported and exported without edits retains byte-for-byte-equivalent JSON values and the full 20-element chain.
- No adapter function calls or indirectly triggers MIDI, `pushAll()`, `pushOrder()`, `pushType()`, `pushKnob()` or `send()`.

## 8. Evidence boundary

This pass confirms selector conversion logic present in the app and selector distributions in one 99-preset TSL backup. It does not prove TSL-to-binary field offsets or value normalization. No application source code was changed.
