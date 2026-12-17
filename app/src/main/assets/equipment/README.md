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
| `boss os2_nobg.png` | BOSS OS-2 | NATURAL OD, WARM OD, CRUNCH, MID BOOST e CLEAN BST | Referência visual confirmada; TREBLE BST usa o Rangemaster |
| `boss sg1_nobg.png` | BOSS SG-1 | SLOW GEAR | Calibrar controles |
| `boss ac3_nobg.png` | BOSS AC-3 | AC.PROC | Calibrar controles; manter o nome nativo AC.PROC |
| `boss fb2_nobg.png` | BOSS FB-2 | FEEDBACKER | Calibrar controles |

### Associações visuais confirmadas e integradas

| Arquivo de imagem | Referência confirmada | Tipo/posição no GT1 Pedalboard | Observação |
|---|---|---|---|
| `BOSS CS-3 vetorial.png` | BOSS CS-3 | COMPRESSOR → modelo BOSS | Os quatro controles correspondem a Sustain, Attack, Tone e Level; manter os parâmetros nativos do bloco. |
| `boss gt100.png` | BOSS GT-100 | SUB DELAY, TONE MODIFY, GUITAR SIM, AC.GTR SIM; COMPRESSOR → HI-BAND, LIGHT, FAT, MILD e STEREO | Representação visual compartilhada; não altera os nomes nem os parâmetros nativos dos efeitos. |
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
| `boss os2_nobg.png` | BOSS OS-2 | NATURAL OD, WARM OD, CRUNCH, MID BOOST e CLEAN BST | Os cinco tipos e seus parâmetros nativos permanecem distintos. |
| `rangemaster.png` | Dallas Rangemaster Treble Booster | OD → TREBLE BST | Referência visual exclusiva do TREBLE BST; não altera os parâmetros nativos. |
| `boss stack 4x2.png` | Stack BOSS 4x2 | STACK CRUNCH e HiGAIN STACK | Referência visual exclusiva desses dois tipos; controles e parâmetros nativos permanecem inalterados. |
| `boss amp.png` | Amplificador BOSS genérico | NATRL CLN, FULL RANGE, COMBO CRUNCH, POWER DRIVE, EXTREME LEAD, CORE METAL, JC CLEAN e BG LEAD | Arte genérica; não atribuir modelo real específico a esses tipos. |

A referência visual do SLICER é o **BOSS SL-20** (Loop Station). O asset anteriormente nomeado `boss sl2_nobg.png` foi renomeado para `boss sl20_nobg.png` conforme identificação do usuário. O nome do arquivo e a referência visual não criam um bloco SLICER fictício na cadeia nativa da GT-1.

A matriz de referência foi atualizada em 13/12/2026 e prevalece sobre as pendências históricas desta seção. PS-5, CH-1, DM-2 e a representação autorizada do RE-201 já possuem arquivos no catálogo. Para DELAY TAPE, manter o nome Roland RE-201 como referência e usar `Roland - RE-101 Space Echo vectorial.png` como representação visual autorizada. A presença de um arquivo não autoriza criar um novo tipo de efeito nem alterar os parâmetros nativos.

As associações acima são referências visuais propostas, não declarações de equivalência eletrônica ou de algoritmo. A calibração das posições dos knobs, LED e footswitch precisa ser feita por imagem antes de ativar controles sobre cada arte.

**Precisão dos nomes:** na GT-1, a distorção associada visualmente ao ML-2 aparece como `METAL DS`, não `METAL CORE`; `CORE METAL` é um tipo de PREAMP. O compressor CS-3 é uma opção de modelo dentro de COMPRESSOR. O equalizador GE-7 é uma referência visual para GRAPHIC EQ. O SL-2 não autoriza criar um bloco SLICER que não exista na lista nativa de efeitos da GT-1.

### Movimento visual dos pedais wah e expressão

Os wahs com arte dividida usam duas camadas PNG no mesmo canvas original de **832 × 1248 px**:

| Modelo | Base fixa | Plataforma móvel |
|---|---|---|
| Cry Baby V2 | `cry baby base.png` | `cry baby topo.png` |
| RMC Real McCoy | `rmc base.png` | `rmc topo.png` |
| VOX V846 | `vox base.png` | `vox topo.png` |
| Colorsound Wah | `colorsound base.png` | `colorsound topo.png` |

A base/chassis permanece imóvel. Somente a plataforma superior bascula para frente e para trás em torno do eixo transversal próximo ao calcanhar: **toe-down** inclina a ponta dianteira para baixo; **heel-down** faz o movimento oposto. A implementação usa `rotateX` exclusivamente na camada superior, com faixa visual de aproximadamente ±25°; não deve usar `rotateY`/`rotateZ` nem girar a imagem completa. As camadas são desenhadas no mesmo retângulo, sem escalas independentes, e o rodapé fixo da base fica acima da plataforma móvel para preservar os logotipos. Os recortes de acionamento do footswitch continuam específicos por modelo.

A referência visual enviada pelo usuário em `development/prints` mostra a plataforma assentada na base e os logotipos preservados. PDL continua usando o parâmetro nativo `PEDAL POS`; FV usa a posição visual local do pedal de expressão. Nenhum arquivo é substituído por GIF ou por arte externa, e a comunicação MIDI/SysEx existente não é alterada.

## Calibração de knobs gráficos

Cada arte pode ter um arquivo `<nome-da-imagem>.knobs.json` na mesma pasta. O app procura esse arquivo automaticamente e mantém o layout antigo como fallback quando não há calibração.

Exemplo: `boss ch1.png` → `boss ch1.knobs.json`.

- `cx` e `cy`: centro do knob em frações da imagem original (0–1).
- `r`: raio visual como fração da largura original.
- `bakedDeg`: ângulo do ponteiro já desenhado na arte; também aceita a chave legada `baked`.
- `match`: regex para ligar o knob ao nome do parâmetro; `strict: true` impede associação sequencial.
- `srcCx`, `srcCy`, `srcR`: recorte de origem alternativo opcional.
- `toggle`: retângulo em frações da imagem; `leds[]`: LEDs opcionais.

O exemplo de formato está em `knob-calibration.example.json` e o contrato em `knob-calibration.schema.json`. Na tela de edição de um pedal com arte, o botão **Calibrar imagem dos knobs** abre `knob-calibrator.html` já com a imagem atual carregada. A ferramenta permite criar e mover círculos, ajustar raio e ângulo e exportar o JSON. Use **Salvar no app** para gravar a calibração diretamente no armazenamento local; também é possível baixar/compartilhar o `.knobs.json` ou incluí-lo junto com as imagens em um ZIP.

Os parâmetros que não encontrarem knob na imagem permanecem como controles genéricos abaixo da arte. Knobs sem parâmetro recebem um `×` discreto. O gesto altera o estado visual local e envia MIDI/SysEx somente ao terminar ou cancelar; a releitura de preset/MIDI ressincroniza os valores.

## Regras de uso

- Equipamentos reais só são associados a efeitos quando há correspondência funcional ou visual defensável.
- Pedais genéricos continuam separados dos modelos reais; não devem receber nomes de modelos BOSS reais.
- Os controles sobre as imagens usam posições calibradas por modelo. A calibração visual e o giro em aparelho Android ainda precisam de validação prática após cada lote de assets.
- As imagens são referências visuais; os valores e a comunicação MIDI continuam sendo controlados pela lógica do aplicativo.
- Não realizar gravação ou alteração de presets da BOSS GT-1 como parte da validação visual.

## Outros assets

A pasta também contém imagens vetoriais de pedais, amplificadores, equalizadores, pedais genéricos e acessórios. Os nomes dos arquivos são usados como identificadores pelo catálogo e devem ser preservados exatamente.

| `boss dd7_nobg.png` | BOSS DD-7 | DLY → MODULATE | Representação visual do delay modulado. |
| `boss dd6.png` | BOSS DD-6 | DLY → REVERSE | Representação visual do delay reverso. |

## Auditoria visual e de consistência — 15/12/2026

- Inventário do catálogo: 172 imagens PNG/WebP em `equipment/`.
- Referências de arquivos de imagem encontradas no código: 118 nomes distintos; todos correspondem a arquivos existentes no catálogo.
- Arquivos `.knobs.json` versionados: nenhum. Portanto, as posições atualmente exibidas vêm dos layouts legados `PEDAL_LAYOUT`/`GENERIC_ART_LAYOUT` ou dos controles genéricos; não há calibração individual persistida no repositório para afirmar que todos os knobs estejam visualmente alinhados.
- O calibrador visual continua disponível e as calibrações importadas/salvas localmente continuam sendo lidas pelo app. Para tornar os ajustes reproduzíveis entre instalações, os JSONs exportados devem ser incorporados ao diretório `equipment/` junto às imagens correspondentes.
- Corrigida a miniatura do bloco PRA na cadeia: `STACK CRUNCH` e `HiGAIN STACK` agora usam `boss stack 4x2.png`, igual à tela de edição; os demais preamps mantêm `boss amp.png` quando aplicável.
- Os quadros de DLY e amplificadores já aplicam o tema cromático extraído da imagem e a família tipográfica Barlow Condensed. A validação final de aparência, contraste e posição dos controles ainda depende de inspeção das telas renderizadas no Android; a auditoria estática do código não substitui essa etapa.

## Pedais wah com animação em duas camadas

Os pares de imagens enviados em `ec6c8ccf90` foram incorporados à branch de integração:

| Modelo/referência | Camada fixa | Camada móvel |
|---|---|---|
| Cry Baby V2 | `cry baby base.png` | `cry baby topo.png` |
| RMC Real McCoy | `rmc base.png` | `rmc topo.png` |
| VOX V846 | `vox base.png` | `vox topo.png` |
| ColorSound Wah (alias para uso futuro) | `colorsound base.png` | `colorsound topo.png` |

As oito imagens compartilham a tela transparente de 832 × 1248 px. O aplicativo mantém a base fixa e aplica a rotação em perspectiva apenas à camada superior, com a articulação na borda inferior da plataforma. O controle continua vinculado ao parâmetro `PEDAL POS`; a alteração visual não muda o protocolo MIDI/SysEx nem a estrutura de patches.

A referência ColorSound foi cadastrada como alias visual, mas não foi criada uma nova opção de efeito na GT-1: ela só será exibida quando houver um tipo/ref compatível no catálogo. A calibração fina do pivô e do ângulo máximo ainda deve ser confirmada por inspeção das telas renderizadas.

### Ajuste após as capturas de 15/12/2026

- A tela do wah usa as duas artes no mesmo canvas, mas a plataforma móvel é limitada a 88% da altura para não avançar sobre a região inferior do chassis.
- Uma faixa inferior recortada da própria imagem da base é desenhada acima da plataforma, preservando o logotipo e o acabamento inferior sem esconder a área móvel central.
- O recorte inferior é calibrado por modelo: Cry Baby 82%, RMC 79% e VOX 90%. A inclinação continua limitada a 30° de amplitude total entre os extremos de PEDAL POS.
- A correção estática e o build precisam ser confirmados com novas capturas no Android; não alterar o protocolo MIDI/SysEx nem presets durante essa validação.
