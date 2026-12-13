# Catálogo de imagens locais — GT1 Pedalboard

## Origem e armazenamento

Os assets oficiais deste projeto ficam versionados neste repositório, em:

`app/src/main/assets/equipment/`

Eles são empacotados com o aplicativo Android e carregados localmente pelo WebView. O funcionamento das imagens catalogadas não depende do Dropbox, de links temporários ou de acesso à internet.

O app também mantém suporte opcional para importar imagens adicionais por compartilhamento de PNG ou ZIP no Android. Essa importação é complementar: não é necessária para os assets já versionados aqui.

## Matriz de associação dos pedais BOSS

As associações abaixo usam os nomes reais dos tipos exibidos pela GT-1. O nome do pedal original identifica somente a referência visual/sonora; não altera a implementação nativa da GT-1.

| Arquivo de imagem | Referência | Tipo/posição no GT1 Pedalboard | Situação |
|---|---|---|---|
| `BOSS BD-2 vetorial.png` | BOSS BD-2 Blues Driver | OD → BLUES OD | Associado |
| `BOSS OD-1 vetorial.png` | BOSS OD-1 OverDrive | OD → OD-1 | Associado |
| `BOSS OD-2 vetorial.png` | BOSS OD-2 Turbo OverDrive | OD → TURBO OD | Associado |
| `BOSS CS-3 vetorial.png` | BOSS CS-3 Compression Sustainer | FX1/FX2 → COMPRESSOR → modelo BOSS | Associado pelo seletor de modelo |
| `BOSS MT-2 vetorial.png` | BOSS MT-2 Metal Zone | OD → METAL ZONE | Associado |
| `boss ds1_nobg.png` | BOSS DS-1 | OD → DISTORTION | Associado |
| `boss ml2_nobg.png` | BOSS ML-2 Metal Core | OD → METAL DS | Associado como referência visual; o tipo nativo continua METAL DS |
| `boss bf3_nobg.png` | BOSS BF-3 | FX1/FX2 → FLANGER | Associado |
| `boss ph3_nobg.png` | BOSS PH-3 | FX1/FX2 → PHASER | Associado |
| `boss tr2_nobg.png` | BOSS TR-2 | FX1/FX2 → TREMOLO | Associado |
| `boss vb2_nobg.png` | BOSS VB-2 | FX1/FX2 → VIBRATO | Associado |
| `boss dd7_nobg.png` | BOSS DD-7 | DLY → STANDARD | Associado |
| `boss te2_nobg.png` | BOSS TE-2 | DLY → TERA ECHO | Associado |
| `boss rv6_nobg.png` | BOSS RV-6 | REV → SPRING | Associado |
| `boss ns2_nobg.png` | BOSS NS-2 | Bloco dedicado NS | Associado; controles THRESHOLD e RELEASE |
| `BOSS GE-7 Equalizer.png` | BOSS GE-7 | FX1/FX2 → GRAPHIC EQ | Associado na visualização especial do equalizador |
| `boss sl2_nobg.png` | BOSS SL-2 Slicer | Sem tipo SLICER nativo na lista de efeitos GT-1 implementada | Arquivo catalogado, aguardando uma tela de referência que não crie um efeito fictício |

### Referências da lista que ainda não têm imagem correspondente no catálogo

OD/DS: BOSS OS-2, DA-2 e FZ-2/FZ-3. Dinâmica/filtros/pitch: BOSS LM-2, AW-3, SG-1, AC-2/AC-3, OC-2/OC-3, PS-5/PS-6, MO-2 e FB-2. Modulação: CE-1/CE-2/CH-1 e DC-2. Delays/reverbs: DM-2 e Roland RE-201.

Essas referências não devem receber uma imagem de outro modelo por aproximação silenciosa. Quando não houver arte real correspondente, o app mantém a arte genérica aprovada ou a visualização funcional própria da categoria.

**Precisão dos nomes:** na GT-1, a distorção associada visualmente ao ML-2 aparece como `METAL DS`, não `METAL CORE`; `CORE METAL` é um tipo de PREAMP. O compressor CS-3 é uma opção de modelo dentro de COMPRESSOR. O equalizador GE-7 é uma referência visual para GRAPHIC EQ. O SL-2 não autoriza criar um bloco SLICER que não exista na lista nativa de efeitos da GT-1.

## Regras de uso

- Equipamentos reais só são associados a efeitos quando há correspondência funcional ou visual defensável.
- Pedais genéricos continuam separados dos modelos reais; não devem receber nomes de modelos BOSS reais.
- Os controles sobre as imagens usam posições calibradas por modelo. A calibração visual e o giro em aparelho Android ainda precisam de validação prática após cada lote de assets.
- As imagens são referências visuais; os valores e a comunicação MIDI continuam sendo controlados pela lógica do aplicativo.
- Não realizar gravação ou alteração de presets da BOSS GT-1 como parte da validação visual.

## Outros assets

A pasta também contém imagens vetoriais de pedais, amplificadores, equalizadores, pedais genéricos e acessórios. Os nomes dos arquivos são usados como identificadores pelo catálogo e devem ser preservados exatamente.
