# TSL 20-ID Chain Audit — Evidence Pass 6

**Repository:** `axisogai/gt1-pedalboard`  
**Branch:** `audit/tsl-import-mapping-20261205`  
**Fixture:** Dropbox `My GT-1 Backup.tsl`, 99 presets  
**Scope:** read-only verification of the complete chain representation. No source edits and no MIDI transmission.

## 1. Exact source paths

For each preset, the chain data is nested inside the `params` object:

- `params.fx_chain_position1` … `params.fx_chain_position20`
- `params.chainParams.position1` … `params.chainParams.position20`
- `params.chainParams.positionList`

All three representations were checked across all 99 presets:

| Check | Result |
|---|---:|
| Numbered fields equal `chainParams.positionList` in order | 99/99 |
| Nested `chainParams.position1..20` equal numbered fields | 99/99 |
| Each chain is a permutation containing every ID 0–19 exactly once | 99/99 |

This confirms internal consistency of the three chain representations in this fixture. It does not independently validate the meaning of every ID.

## 2. IDs and editor coverage

| ID | GT-1 block candidate | Current app block | Occurrences |
|---:|---|---|---:|
| 0 | COMP | — | 99 |
| 1 | unresolved / opaque | — | 99 |
| 2 | PREAMP A | PRA | 99 |
| 3 | PREAMP B | — | 99 |
| 4 | EQ | — | 99 |
| 5 | FX1 | FX1 | 99 |
| 6 | FX2 | FX2 | 99 |
| 7 | DELAY | DLY | 99 |
| 8 | CHORUS | — | 99 |
| 9 | REVERB | REV | 99 |
| 10 | ACCEL FX | — | 99 |
| 11 | PEDAL FX | PDL | 99 |
| 12 | FOOT VOLUME | FV | 99 |
| 13 | NS1 | NS | 99 |
| 14 | NS2 | — | 99 |
| 15 | OD/DS | OD | 99 |
| 16 | USB | — | 99 |
| 17 | DIV1 | — | 99 |
| 18 | MIX1 / DIV2 | — | 99 |
| 19 | MIX2 | — | 99 |

The app's current nine visible blocks correspond to IDs 2, 5, 6, 7, 9, 11, 12, 13 and 15. The other eleven IDs must not be dropped from a TSL round trip. ID 1 remains opaque; do not infer its meaning from its numeric value or position.

## 3. Fixed and variable chain positions

Across all 99 presets, eleven IDs always occupy the same position:

| Position (1-based) | ID | Candidate |
|---:|---:|---|
| 1 | 0 | COMP |
| 2 | 1 | opaque / unresolved |
| 3 | 4 | EQ |
| 4 | 8 | CHORUS |
| 5 | 10 | ACCEL FX |
| 6 | 14 | NS2 |
| 7 | 17 | DIV1 |
| 18 | 3 | PREAMP B |
| 19 | 19 | MIX2 |
| 20 | 16 | USB |

ID 18 (MIX1/DIV2) always appears at position 17. The nine app-visible block IDs occupy the variable middle positions 8–16. Their positions change by preset. For example, ID 2 (PREAMP A) appeared at position 10 in 10 presets, position 11 in 72 presets and position 12 in 17 presets.

The fixed positions are evidence from this one 99-preset backup, not a rule to hard-code for every future TSL version. Preserve the complete original sequence rather than reconstructing it from fixed and variable assumptions.

## 4. Current app behavior that must remain isolated

The current application stores only the reduced nine-block order in `ST.order`. Its `pushOrder()` sends the nine `CHID` values at `CHLIN`; this is not a serializer for the 20-ID TSL chain.

The existing JSON importer is also a different format:
- It expects `schema === 'gt1-pedalboard/1'` and a `chain` array.
- It ignores unknown block IDs after adding a warning.
- It projects only recognized app blocks and their visible knobs.
- `doImport()` calls `pushAll()` after a successful import.

Therefore, do not feed a TSL file through `importPatch()` or `doImport()`. A TSL importer must parse the original 20-ID chain and full parameter object independently, retain unknown IDs, and apply only a local preview/projection. It must not call `pushOrder()`, `pushAll()` or any MIDI transport.

## 5. Required chain tests

1. Parse the nested `params.chainParams.positionList` and validate length 20.
2. Assert that all 20 IDs are integers in the supported fixture domain and that each occurs exactly once; unknown future IDs must be preserved rather than rejected or remapped.
3. Assert that the three source representations agree when all are present.
4. Preserve the full sequence byte/value-for-value on a no-edit round trip.
5. Prove that local TSL import does not invoke the nine-block `pushOrder()` path or any other MIDI method.
6. Include a fixture with a deliberately unknown chain ID in a pure unit test to prove opaque preservation.

**Evidence boundary:** the 99-preset fixture confirms that every preset has a complete 20-ID permutation and three matching representations. The candidate labels for IDs are based on the current audit's mapping evidence; ID 1 remains unresolved. No hardware write or source-code change was performed.
