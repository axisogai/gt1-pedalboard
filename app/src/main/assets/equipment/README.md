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
| `boss fat ds.png` | Arte específica FAT DS | OD → FAT DS | Associado; substitui a arte BOSS Orange genérica |
| `boss Lead ds.png` | Arte específica LEAD DS | OD → LEAD DS | Associado; substitui a arte BOSS Orange genérica |
| `BOSS CS-3 vetorial.png` | BOSS CS-3 Compression Sustainer | FX1/FX2 → COMPRESSOR → modelo BOSS | Associado pelo seletor de modelo |
| `BOSS MT-2 vetorial.png` | BOSS MT-2 Metal Zone | OD → METAL ZONE | Arte original 1344×756 preservada; limites alfa x=477..866/y=30..724. Centros relativos à área visível: LEVEL 18,7%/18,1%; EQ LOW/HIGH 39,5%/18,1%; EQ MIDDLE/MID FREQ 60,3%/18,1%; DIST 81,3%/18,1%. LEVEL→E.LEVEL, LOW (disco interno)→BOTTOM, HIGH (anel externo)→TONE e DIST→DRIVE. MIDDLE e MID FREQ sem equivalentes, marcados com X. Raios de origem: anel externo 34 px, disco interno 23 px; LED 50,0%/7,8%, diâmetro 16 px. Os X acompanham os ponteiros originais de MIDDLE/MID FREQ. Anéis concêntricos giram independentemente; arte sem retoques. |
| `boss ds1_nobg.png` | BOSS DS-1 | OD → DISTORTION | Arte transparente mais recente aplicada sem retoque; controles recalibrados: DIST → DRIVE (direita), TONE → TONE (centro), LEVEL → E.LEVEL (esquerda); LED ampliado para 30 px para cobrir a lente estática. |
| `guvnor.png` | Marshall GUV’NOR Plus (GV-2) | OD → GUV DS | Arte frontal 1024×1024; centros dos quatro knobs recalibrados individualmente (X 17,4%/39,5%/61,7%/83,0%; Y 13,4%), raio de origem 42 px limitado à face, sem aro/sombra; LED central em 50%/7,3% (27 px); footswitch em 50%/73%. Original preservado. |
| `Proco RAT.png` | Proco RAT | OD → RAT | PNG RGBA transparente; knobs calibrados na face circular antes dos feixes brancos radiais; LED virtual central adicionado no espaço entre a marca RAT e o footswitch. A arte original permanece intacta. |
| `Boss ML2.png` | BOSS ML-2 Metal Core | OD → METAL DS | Nova arte frontal enviada em 23/12/2026; associada ao tipo nativo METAL DS. O arquivo anterior `boss ml2_nobg.png` é preservado. |
| `boss bf3_nobg.png` | BOSS BF-3 | FX1/FX2 → FLANGER | Associado |
| `boss ph3_nobg.png` | BOSS PH-3 | FX1/FX2 → PHASER | Associado |
| `boss tr2_nobg.png` | BOSS TR-2 | FX1/FX2 → TREMOLO | Associado |
| `boss vb2_nobg.png` | BOSS VB-2 | FX1/FX2 → VIBRATO | Associado |
| `boss dd7_nobg.png` | BOSS DD-7 | DLY → STANDARD | Associado |
| `boss te2_nobg.png` | BOSS TE-2 | DLY → TERA ECHO | Associado |
| `boss rv6_nobg.png` | BOSS RV-6 | REV → SPRING | Associado |
| `boss ns2_nobg.png` | BOSS NS-2 | Bloco dedicado NS | Associado; controles THRESHOLD e RELEASE |
| `BOSS GE-7 Equalizer.png` | BOSS GE-7 | FX1/FX2 → GRAPHIC EQ | Associado na visualização especial do equalizador |
| `boss sl20_nobg.png` | BOSS SL-20 | Referência visual do SLICER | Arquivo renomeado conforme identificação do usuário; não cria efeito SLICER nativo na GT-1 |

### Assets presentes ainda em avaliação de associação ou calibração

Os arquivos abaixo estão versionados, mas sua presença no diretório não significa que já estejam integrados funcionalmente. As referências confirmadas pelo usuário foram separadas na seção seguinte:

| Arquivo | Referência pretendida | Tipo GT-1 indicado na matriz | Pendência |
|---|---|---|---|
| `boss da2_nobg.png` | BOSS DA-2 | A-DIST | Calibrar controles e registrar a referência visual sem alterar o modelo nativo MDP |
| `boss aw3_nobg.png` | BOSS AW-3 | T. WAH | Calibrar controles; o catálogo nativo usa T. WAH |
| `boss fz2_nobg.png` | BOSS FZ-2 | 60S FUZZ | Confirmar a associação visual e calibrar controles |
| `boss lm2_nobg.png` | BOSS LM-2 | LIMITER | Integrar como opção visual BOSS, sem substituir as opções RACK |
| `boss mo2_nobg.png` | BOSS MO-2 | OVERTONE | Calibrar controles |
| `boss oc3_nobg.png` | BOSS OC-3 | OCTAVE | Calibrar controles |
| `boss os2_nobg.png` | BOSS OS-2 | NATURAL OD, WARM OD, CRUNCH, MID BOOST, CLEAN BST e TREBLE BST | Referência visual confirmada; preservar os seis tipos e parâmetros nativos distintos |
| `boss sg1_nobg.png` | BOSS SG-1 | SLOW GEAR | Calibrar controles |
| `boss ac3_nobg.png` | BOSS AC-3 | AC.PROC | Calibrar controles; manter o nome nativo AC.PROC |
| `boss fb2_nobg.png` | BOSS FB-2 | FEEDBACKER | Calibrar controles |

### Associações visuais confirmadas e integradas

| Arquivo de imagem | Referência confirmada | Tipo/posição no GT1 Pedalboard | Observação |
|---|---|---|---|
| `BOSS CS-3 vetorial.png` | BOSS CS-3 | COMPRESSOR → modelo BOSS | Os quatro controles correspondem a Sustain, Attack, Tone e Level; manter os parâmetros nativos do bloco. |
| `BOSS GE-7 Equalizer.png` | BOSS GE-7 | GRAPHIC EQ | Apresentação especial do equalizador. |
| `BOSS EQ-20 Graphic Equalizer.png` | BOSS EQ-20 | PARA.EQ | Referência visual; não substituir nem renomear os parâmetros nativos. |
| `Shin-ei - Uni-Vibe vectorial.png` | Shin-ei Uni-Vibe | UNI-V | Referência visual integrada ao tipo nativo. |
| `boss ps6_nobg.png` | BOSS PS-6 | HARMONIST | Confirmação explícita do usuário; parâmetros nativos preservados. |
| `Boss ps5.png` | BOSS PS-5 | PITCH SHIFTER | Confirmação explícita do usuário; parâmetros nativos preservados. |
| `Boss ch1.png` | BOSS CH-1 | CHORUS | Imagem indicada pelo usuário; referência visual integrada. |
| `Arbiter - Cry Baby vetorial.png` | Cry Baby V2 | PEDAL FX → CRY WAH | Arquivo efetivamente usado pelo app como referência visual do Cry Baby V2; `cry_baby_v2.png` permanece no catálogo como alternativa não ativa. |
| `Vox V846.png` | VOX V846 | PEDAL FX → VO WAH | Referência visual integrada. |
| `RMC - Real McCoy 1 vetorial.png` | RMC Real McCoy | PEDAL FX → FAT WAH | Referência visual integrada. |
| `Roland - RE-101 Space Echo vectorial.png` | Roland RE-201 Space Echo | DELAY → TAPE | Representação visual autorizada do RE-201. |
| `Boss - DM2 vectorial.png` | BOSS DM-2 | DELAY → ANALOG | Referência visual integrada. |
| `Boss dd3.png` ou `boss dd7_nobg.png` | BOSS DD-3 ou DD-7 | DELAY → SINGLE / PAN / STEREO | Usar uma das duas referências digitais conforme a apresentação disponível. |
| `boss rv6_nobg.png` | BOSS RV-6 | Todos os tipos do bloco REVERB | A referência vale para ROOM, HALL, PLATE, SPRING, MOD e demais variantes nativas. |
| `boss expressao.png` | Pedal de expressão BOSS | FV | Arte original preservada; a interface anima a inclinação do pedal conforme a posição visual arrastada, sem criar parâmetro SysEx novo. |
| `boss os2_nobg.png` | BOSS OS-2 | NATURAL OD, WARM OD, CRUNCH, MID BOOST, CLEAN BST e TREBLE BST | Os seis tipos e seus parâmetros nativos permanecem distintos. |
| `boss amp.png` | Amplificador BOSS genérico | NATRL CLN, FULL RANGE, COMBO CRUNCH, STACK CRUNCH, HiGAIN STACK, POWER DRIVE, EXTREME LEAD, CORE METAL, JC CLEAN e BG LEAD | Arte genérica; não atribuir modelo real específico a esses tipos. |

### Associações adicionais de imagens confirmadas

| Arquivo | Efeito/tipo GT-1 | Aplicação |
|---|---|---|
| `boss gt100.png` | COMPRESSOR: HI-BAND, LIGHT, FAT, MILD e STEREO | Referência visual genérica BOSS; BOSS CS-3, D-COMP e ORANGE mantêm suas imagens próprias. |
| `boss gt100.png` | TONE MODIFY, GUITAR SIM e AC.GTR SIM | Referência visual BOSS GT-100, sem alterar parâmetros ou criar equivalência de algoritmo. |
| `Leslie - 145 - vectoail.png` | ROTARY | Referência visual do alto-falante rotativo Leslie 145. |
| `boss ch1.png` | CHORUS | Imagem BOSS CH-1 escolhida pelo usuário. |
| `boss dd6.png` | BOSS DD-6 | FX1 → SUB DELAY | E.LEVEL, F.BACK e D.TIME controlam E.LEVEL, FEEDBACK e TIME; MODE fica indisponível. HIGH CUT e D.LEVEL permanecem no painel auxiliar da GT-1. |
| `Tycobrahe - Octavia vectorial.png` | Tycobrahe Octavia | OD → OCT FUZZ | VOLUME→E.LEVEL e BOOST→DRIVE; TONE e BOTTOM ficam no painel auxiliar. LED virtual acima da inscrição Octavia, conforme solicitado. |
| `EHX Big Muff vetorial.png` | Electro-Harmonix Big Muff π | OD → MUFF FUZZ | VOLUME→E.LEVEL, TONE→TONE e SUSTAIN→DRIVE; BOTTOM fica no painel auxiliar. LED alinhado à lente amarela original. |
| `boss ns2_nobg.png` | BOSS NS-2 | NS → Noise Suppressor | THRESHOLD→THRESHOLD e DECAY→RELEASE. MODE não equivale a DETECT e fica marcado com X; DETECT (INPUT, NS INPUT, FV OUT) é selecionado no painel auxiliar. LED CHECK/MUTE alinhado à lente superior; LED REDUCTION permanece na arte. |

A referência visual do SLICER é o **BOSS SL-20** (Loop Station). O asset anteriormente nomeado `boss sl2_nobg.png` foi renomeado para `boss sl20_nobg.png` conforme identificação do usuário. O nome do arquivo e a referência visual não criam um bloco SLICER fictício na cadeia nativa da GT-1.

A matriz de referência foi atualizada em 13/12/2026 e prevalece sobre as pendências históricas desta seção. PS-5, CH-1, DM-2 e a representação autorizada do RE-201 já possuem arquivos no catálogo. Para DELAY TAPE, manter o nome Roland RE-201 como referência e usar `Roland - RE-101 Space Echo vectorial.png` como representação visual autorizada. A presença de um arquivo não autoriza criar um novo tipo de efeito nem alterar os parâmetros nativos.

As associações acima são referências visuais propostas, não declarações de equivalência eletrônica ou de algoritmo. A calibração das posições dos knobs, LED e footswitch precisa ser feita por imagem antes de ativar controles sobre cada arte.

**Precisão dos nomes:** na GT-1, a distorção associada visualmente ao ML-2 aparece como `METAL DS`, não `METAL CORE`; `CORE METAL` é um tipo de PREAMP. O compressor CS-3 é uma opção de modelo dentro de COMPRESSOR. O equalizador GE-7 é uma referência visual para GRAPHIC EQ. O SL-2 não autoriza criar um bloco SLICER que não exista na lista nativa de efeitos da GT-1.

### Movimento visual dos pedais

Os assets atuais de expressão (`boss expressao.png`) e wah (associações existentes em `ART_BY_REF`, com `boss wah 2.png` como fallback) permanecem inalterados. A interface aplica uma inclinação 3D suave à própria imagem durante o arraste vertical, inspirada no movimento de pedal da referência `https://editorgxai.com/img/en/th_expressao_anim.webp`. A posição visual de FV permanece local ao app; PDL continua usando o parâmetro nativo PEDAL POS já existente. Nenhum arquivo de imagem é substituído por GIF ou por arte externa.

## Regras de uso

- Equipamentos reais só são associados a efeitos quando há correspondência funcional ou visual defensável.
- Pedais genéricos continuam separados dos modelos reais; não devem receber nomes de modelos BOSS reais.
- Os controles sobre as imagens usam posições calibradas por modelo. A calibração visual e o giro em aparelho Android ainda precisam de validação prática após cada lote de assets.
- As imagens são referências visuais; os valores e a comunicação MIDI continuam sendo controlados pela lógica do aplicativo.
- Não realizar gravação ou alteração de presets da BOSS GT-1 como parte da validação visual.

## Outros assets

A pasta também contém imagens vetoriais de pedais, amplificadores, equalizadores, pedais genéricos e acessórios. Os nomes dos arquivos são usados como identificadores pelo catálogo e devem ser preservados exatamente.
