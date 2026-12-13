# GT-1 TSL import audit — parameter and chain mapping

Date: 2026-12-05  
Repository: `axisogai/gt1-pedalboard`  
Scope: read-only audit of the current `main` implementation and the Dropbox backup `My GT-1 Backup.tsl` (99 presets). This document records verified structure and implementation gaps; it does not claim that TSL values have been validated against a matching hardware binary dump.

## Executive result

A TSL importer must retain the original JSON and its complete `params` object. The current editor model is a reduced nine-block view and is not a lossless representation of the full GT-1 patch.

The current UI already has a useful effect-family catalogue: all 23 FX selections in `CAT.FX` have a corresponding `GTM.fam` definition, and every knob currently exposed for those 23 FX selections resolves through the existing `findP()` aliases to a GTM parameter definition. This verifies the editor's own control-to-binary mapping catalogue, **not** a complete TSL-field-to-editor-value conversion.

## TSL structure confirmed

- The backup contains 99 entries in `patchList`.
- Each preset has a `params` object with roughly 1,040 keys.
- `params.chainParams.positionList` contains 20 chain identifiers; `position1` through `position20` are also present.
- Preserve all 20 positions, including identifiers not currently represented by the UI.
- Preserve all unknown parameter keys and values unchanged.
- Some TSL files may lack `chainParams`; that condition must be reported, not repaired by inventing an order.

## Chain identifiers

The following identifiers are supported by the independent BOSS GT patch-chain reference in [bogt-rando/mutate.py](https://github.com/steveb/bogt-rando/blob/956956f327dd47914c30c16bf9f0f62c49109bd5/bogt_rando/mutate.py), and/or match the current app's `CHID` map:

| TSL ID | Known block | Current app block |
|---:|---|---|
| 0 | COMP | Not implemented |
| 2 | PREAMP A | PRA |
| 3 | PREAMP B | Not implemented |
| 4 | EQ | Not implemented |
| 5 | FX1 | FX1 |
| 6 | FX2 | FX2 |
| 7 | DELAY | DLY |
| 8 | CHORUS | Not implemented |
| 9 | REVERB | REV |
| 10 | ACCEL FX | Not implemented |
| 11 | PEDAL FX | PDL |
| 12 | FOOT VOLUME | FV |
| 13 | NS1 | NS |
| 14 | NS2 | Not implemented |
| 15 | OD/DS | OD |
| 16 | USB | Not implemented |
| 17 | DIV1 | Not implemented |
| 18 | MIX1/DIV2 | Not implemented |
| 19 | MIX2 | Not implemented |
| 1 | Unresolved | Preserve as opaque ID; do not guess |

The independent reference also records chain constraints involving PREAMP A, NS1, MIX1/DIV2, PREAMP B, NS2, MIX2 and USB. Those constraints reinforce that a nine-block projection cannot replace the original 20-element chain.

## Existing app catalogues

- `CAT.OD`: 22 named OD/DS entries.
- `OD_ORDER`: 22 binary selector entries, intentionally in a different order from `CAT.OD`. Keep using `typeIdx()` and `typeByte()`; never index `CAT.OD` directly with the TSL selector.
- `CAT.PRA`: 27 preamp entries.
- `CAT.FX` and `FXCAT`: 23 FX types and their selector-byte mapping.
- `CAT.DLY`: 7 delay types.
- `CAT.REV`: 8 reverb types.
- `GTM.fam`: parameter layouts for the FX families and several standalone blocks.
- Existing `pmap()` supports OD, PRA, DLY, REV, NS1, PDL and FX1/FX2. It does not currently provide a parameter map for PREAMP B, NS2, COMP, EQ, CHORUS, ACCEL FX, DIV/MIX blocks or FOOT VOLUME.

### FX-family UI mapping coverage

The following 23 `CAT.FX` types each have a `GTM.fam` definition, and all knobs exposed by their current UI catalogue resolve using `findP()` and `GEN` aliases:

| FX type | GTM family | UI knobs mapped |
|---|---|---:|
| COMPRESSOR | Compressor | 4/4 |
| LIMITER | Limiter | 5/5 |
| T. WAH | TWah | 4/4 |
| GRAPHIC EQ | GraphicEQ | 8/8 |
| PARA.EQ | ParametricEQ | 9/9 |
| TONE MODIFY | ToneModify | 4/4 |
| GUITAR SIM | GuitarSim | 4/4 |
| AC.GTR SIM | ACGuitarSim | 4/4 |
| SLOW GEAR | SlowGear | 3/3 |
| OCTAVE | Octave | 3/3 |
| PITCH SHIFTER | PitchShifter | 6/6 |
| HARMONIST | Harmonist | 5/5 |
| OVERTONE | OverTone | 5/5 |
| FEEDBACKER | FeedBacker | 2/2 |
| AC.PROC | ACProcessor | 5/5 |
| PHASER | Phaser | 5/5 |
| FLANGER | Flanger | 6/6 |
| TREMOLO | Tremolo | 4/4 |
| ROTARY | Rotary | 5/5 |
| UNI-V | Uni-V | 3/3 |
| VIBRATO | Vibrato | 4/4 |
| CHORUS | Chorus | 5/5 |
| SUB DELAY | SubDelay | 5/5 |

This is a catalogue-level check. It does not prove that all corresponding TSL parameter keys are translated to the same normalized UI scale or binary offsets. That requires an explicit TSL-key adapter and fixture tests.

## Sample presets

Two reference presets in the backup:

| Preset | FX1 selector | FX2 selector | OD/DS selector | Preamp A selector | Delay selector | Reverb selector |
|---|---:|---:|---:|---:|---:|---:|
| NATURAL CLEAN | 0 | 21 | 12 | 0 | 0 | 4 |
| MID BOOST COMBO | 4 | 4 | 0 | 2 | 4 | 4 |

The complete `positionList` differs between these presets. Therefore, neither the default `ST.order` nor a fixed nine-block order can stand in for the TSL chain.

## Important gaps in current app model

1. The visible block model has nine entries, while TSL stores 20 chain identifiers.
2. PREAMP B and NS2 are active in the backup presets but are absent from the current block model.
3. COMP, EQ and CHORUS have TSL on/off and parameter fields but no dedicated current block implementation.
4. FOOT VOLUME exists in the UI model, but current `pmap()` has no FV branch; its visible knobs are not covered by that mapper.
5. Current `SW` and `TP` maps do not cover all TSL modules and selectors.
6. `applyPatch()` reads a reduced chain projection from the binary buffer. `pushOrder()` serializes `ST.order`, which has nine UI IDs; do not use that projection to reconstruct a TSL `positionList`.
7. Current `doImport()` calls `pushAll()` after a successful import. TSL library import must be local-only and must never call `pushAll()` implicitly.

## Required importer contract

A safe implementation should create a library record with at least:

- `sourceFormat: "boss-gt1-tsl"`
- `sourcePresetName`
- `sourcePresetIndex` (when available; do not invent a hardware patch number)
- `rawParams` — complete original `params` object, unchanged
- `rawChainPositionList` — complete 20-element array, unchanged
- `mappedBlocks` — only blocks whose mapping is verified
- `unmappedParameters` — keys not yet understood by the adapter
- `warnings` — missing chain, unknown IDs, invalid selector values, etc.
- `compatibility` — full, partial or view-only

Import, browse, inspect and edit-library operations must not send MIDI. A separate, explicit user action may later apply a deliberately converted patch. Until the missing modules and round-trip tests exist, applying a TSL preset must be blocked or clearly limited to a non-destructive preview.

## Next validation work

1. Build a declarative TSL-key-to-control adapter for each currently supported block and FX family.
2. Test selectors against `typeIdx()`/`typeByte()`, including the special OD order.
3. Validate parameter scaling and multi-byte fields against a matching GT-1 binary preset dump before allowing writes.
4. Add explicit tests proving raw TSL preservation and no MIDI side effects during import.
5. Implement missing modules only after their binary addresses, selector semantics and chain behavior are independently confirmed.

No source code was changed by this audit. The document is isolated on branch `audit/tsl-import-mapping-20261205`; the default branch remains untouched.
