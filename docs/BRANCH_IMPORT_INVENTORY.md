# Inventário de integração de branches

Data da integração: 13/12/2026  
Repositório: `axisogai/gt1-pedalboard`  
Destino: `main`

## Estratégia

As branches estavam divergentes da `main`. Para evitar substituir correções recentes em `index.html`, `MainActivity.kt`, manifesto Android ou configuração Gradle, a integração foi seletiva: somente arquivos exclusivos e identificados foram adicionados. Alterações de código das branches não foram mescladas automaticamente.

## Arquivos importados

### `audit/tsl-import-mapping-20261205`

Foram incorporados os sete documentos de auditoria TSL:

- `docs/TSL_20_ID_CHAIN_AUDIT.md`
- `docs/TSL_FIELD_ADAPTER_SPEC.md`
- `docs/TSL_FX_FAMILY_FIELD_AUDIT.md`
- `docs/TSL_IMPORT_AUDIT.md`
- `docs/TSL_NON_FX_BLOCK_AUDIT.md`
- `docs/TSL_ODDS_PREAMP_FIELD_AUDIT.md`
- `docs/TSL_SELECTOR_FX_MATRIX.md`

São registros de auditoria histórica e evidência de análise. Antes de usar seus achados como contrato de implementação, revalidar os pontos que dependam do estado atual do aplicativo ou do arquivo TSL de referência. Os documentos registram escopo de leitura e não autorizam transmissão MIDI.

### `feature/ir-studio-architecture`

Foi incorporada a especificação `docs/IR_STUDIO_ARCHITECTURE.md`, que permanece uma proposta técnica; não representa implementação de áudio validada.

Também foram importados estes 22 assets exclusivos:

- `1000990513.png`
- `1000990515.png`
- `1000990517.png`
- `BackgroundEraser_20261207_073405464.png`
- `BackgroundEraser_20261207_073512031.png`
- `BackgroundEraser_20261207_073602422.png`
- `BackgroundEraser_20261207_073628233.png`
- `BackgroundEraser_20261207_073647693.png`
- `BackgroundEraser_20261207_073945313.png`
- `Line 6 - original PODxt  Vetta wah vetorial.png`
- `Vox - Modded V847 vectorial.png`
- `boss black 3 (root variant).png`
- `boss grey 2_nobg.png`
- `boss grey 3_nobg.png`
- `boss orange 0_nobg.png`
- `boss purple 3_nobg.png`
- `boss purple 4_nobg.png`
- `boss white 2_nobg.png`
- `boss white 3_nobg.png`
- `boss white 4_nobg.png`
- `pedal_expressao_azul.png`
- `pedal_expressao_sem_cabo.png`

Os arquivos `boss purple 4_nobg.png`, `boss white 2_nobg.png` e `boss white 4_nobg.png` foram ligados às variantes genéricas correspondentes, pois eram os arquivos transparentes previstos pelas referências anteriores do código. Os demais assets importados permanecem disponíveis no catálogo, mas sem associação automática a efeitos até revisão visual e confirmação.

## Branch não mesclada integralmente

A branch `feature/vector-equipment-assets` não continha arquivos exclusivos em relação à `main` no comparativo de árvores. Suas diferenças estavam em arquivos centrais do aplicativo e em documentação já divergente; por isso, nenhuma dessas alterações foi aplicada automaticamente.

## Limites

- A integração não alterou a comunicação MIDI nem o comportamento de gravação/carregamento de presets.
- Nenhum preset foi escrito na GT-1.
- A presença de uma imagem no diretório não significa que ela esteja associada a um efeito.
- A especificação IR e as auditorias TSL precisam de validação própria antes de orientar implementação.
