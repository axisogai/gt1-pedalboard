# IR Studio — arquitetura técnica

Status: especificação inicial; nenhuma implementação de áudio ou comunicação com hardware é considerada validada.

## 1. Objetivo e escopo aprovado

Adicionar ao GT1 Pedalboard um módulo de Impulse Response (IR) com:

- Modo **GT-1 conectada**: a GT-1 continua executando seus efeitos; o áudio é capturado pelo computador/dispositivo, processado pelo motor IR e enviado à saída selecionada.
- Modo **independente**: o áudio entra no aplicativo e o IR pode ser usado sem a GT-1.
- Biblioteca híbrida: IRs incluídas com o aplicativo e importação de arquivos do usuário.
- Windows como primeira plataforma de implementação; Android previsto desde o desenho inicial.
- Operação local/offline para biblioteca e processamento.
- Nenhuma escrita de presets, alteração de firmware ou envio de comandos SysEx para modificar a GT-1.

## 2. Estado atual do repositório

O projeto atual é Android (Kotlin + WebView, Gradle, minSdk 26). Não há, no estado verificado, host Windows, módulo C++ de áudio ou implementação de convolução. Esta especificação não presume que a conexão de áudio USB da GT-1 funcione em todos os dispositivos.

O módulo IR deve ser desenvolvido em branch isolada e não deve alterar o fluxo MIDI/SysEx existente enquanto a camada de áudio não estiver testada separadamente.

## 3. Arquitetura proposta

Separar em quatro camadas:

1. **Interface GT1 Pedalboard** — navegação, seleção de IR, presets do aplicativo, controles de entrada/saída, monitoramento e medidores.
2. **Adaptadores de áudio por plataforma** — Windows e Android enumeram dispositivos, abrem entrada/saída, negociam formato e entregam buffers ao motor.
3. **IR Engine compartilhado (C++17)** — validação de parâmetros, convolução FIR, gerenciamento de buffers, ganho e crossfade ao trocar IR. Expor uma API C estável para integração.
4. **Biblioteca e metadados** — arquivos WAV locais, importação, validação, favoritos, categorias, atribuição de IR a presets do aplicativo e metadados em JSON.

### Hosts

- **Windows (prioridade):** aplicativo desktop Windows integrado ao ecossistema GT1 Pedalboard. Host inicial proposto em .NET 10/WPF; áudio via WASAPI (modo compartilhado e exclusivo, conforme suporte). Avaliar ASIO posteriormente, sem torná-lo requisito inicial.
- **Android:** manter o aplicativo Kotlin existente; camada nativa C++ via Android NDK/JNI e Oboe para entrada/saída de baixa latência.
- **DSP:** o mesmo núcleo C++ deve ser compilável para Windows e Android. Nenhuma regra de interface, USB ou sistema operacional deve entrar no núcleo DSP.

A decisão sobre compartilhar componentes visuais entre desktop e Android fica separada da decisão sobre compartilhar o motor DSP.

## 4. Roteamento de sinal

### Modo GT-1 conectada

Guitarra → GT-1 (efeitos e cadeia configurados na pedaleira) → saída de áudio USB da GT-1 → host do aplicativo → IR Engine → saída de áudio selecionada.

O aplicativo deve permitir selecionar separadamente dispositivo de entrada e saída, mostrar o formato negociado e alertar quando a entrada e saída escolhidas possam criar realimentação ou monitoramento duplicado.

### Modo independente

Guitarra/interface de áudio → host do aplicativo → IR Engine → saída de áudio.

No modo independente, a posição do bloco IR poderá ser configurada na cadeia virtual do aplicativo. No modo GT-1 conectada, a primeira versão posiciona o IR depois da cadeia física da GT-1.

**Limitação a validar:** a disponibilidade simultânea de entrada e saída USB da GT-1 depende do driver, sistema operacional e dispositivo. Não prometer USB direto no Android antes de um teste real. Se a GT-1 não for reconhecida como dispositivo de áudio USB compatível, a alternativa é usar a saída analógica da GT-1 ligada a uma interface de áudio USB compatível.

Bluetooth não será usado para monitoramento em tempo real devido à latência.

## 5. Formato e validação das IRs

Primeira versão:

- WAV PCM, mono ou estéreo.
- Taxas de amostragem aceitas: 44.1, 48, 88.2 e 96 kHz; converter/resamplear para a taxa ativa do dispositivo quando necessário.
- Profundidade: PCM 16-bit, 24-bit e 32-bit; rejeitar ou informar claramente formatos não suportados.
- Limite inicial configurável para duração/tamanho do arquivo, com validação antes de carregar para memória.
- Detectar arquivo truncado, cabeçalho inválido, canal inválido, silêncio total, amostras não finitas e pico excessivo.
- Preservar o arquivo original importado; nunca sobrescrever IR do usuário.
- Exibir duração, taxa, canais e pico; normalização será opcional e não destrutiva.

A biblioteca incluída deve conter somente arquivos com licença e redistribuição verificadas. Cada IR incluída terá metadados de origem e licença.

## 6. Contrato inicial do IR Engine

A API nativa deve oferecer operações equivalentes a:

- criar/destruir instância do motor;
- consultar capacidades e versão;
- configurar taxa de amostragem, canais e tamanho máximo de bloco;
- carregar IR já validada;
- ativar/desativar processamento;
- ajustar ganho de entrada/saída e mix seco/molhado;
- processar buffers sem alocação de memória no callback de áudio;
- consultar estado, latência estimada e erros fora do callback.

Regras obrigatórias do callback:

- sem alocação/liberação de memória;
- sem acesso a disco;
- sem locks bloqueantes;
- sem logs síncronos;
- sem operações de interface;
- troca de IR por preparação fora do callback e crossfade seguro.

Começar com convolução FIR direta para validação funcional em blocos pequenos; adotar convolução particionada por FFT para IRs longas e desempenho em tempo real. A escolha do tamanho de partição será medida, não presumida.

## 7. Persistência e associação a presets

Metadados locais em JSON, independentes dos arquivos WAV. Um preset do aplicativo pode guardar:

- identificador da IR;
- ativação do bloco;
- mix seco/molhado;
- ganho de entrada e saída;
- modo de processamento;
- preferência de dispositivo, sem fixar identificadores que mudam entre conexões.

Não modificar o conteúdo dos presets armazenados na GT-1. A associação IR é metadado do preset do aplicativo.

## 8. Latência, formatos e monitoramento

- Consultar a taxa real de entrada/saída e o tamanho de buffer do dispositivo.
- Medir latência de ida e volta quando possível; não exibir estimativas como medições.
- Começar com buffers conservadores e oferecer ajuste progressivo.
- Tratar conversão de taxa, especialmente 44.1 kHz da GT-1 para dispositivos Android que operem em 48 kHz.
- Exibir clipping, underruns/dropouts e estado de sincronização.
- Evitar monitoramento simultâneo do sinal direto da interface e do sinal processado, salvo quando o usuário habilitar explicitamente o mix seco.

## 9. Plano de implementação

1. **Contrato e testes do formato WAV** — leitor, validador e testes com WAV mono/estéreo, PCM 16/24/32-bit, taxas suportadas e arquivos inválidos.
2. **Núcleo DSP offline** — convolução de referência, testes determinísticos, comparação numérica e tratamento de canais.
3. **Otimização para tempo real** — FFT particionada, medição de CPU, memória e latência em diferentes tamanhos de IR/bloco.
4. **Host Windows** — enumeração de dispositivos, captura, reprodução, seleção de entrada/saída e monitoramento.
5. **Biblioteca IR** — importação, catálogo incluído, metadados, favoritos e associação a presets do aplicativo.
6. **Integração com a interface GT1 Pedalboard** — controles e estados sem misturar áudio com MIDI/SysEx.
7. **Android** — Oboe/JNI, conversão de taxa e testes em aparelhos reais; validar USB OTG diretamente e documentar compatibilidade.
8. **Validação ponta a ponta** — latência, estabilidade, troca de IR em execução, desconexão de dispositivo, clipping e recuperação de falhas.

## 10. Critérios de aceitação

- Convolução offline produz resultado determinístico e validado por testes.
- WAV inválido não derruba o aplicativo nem substitui a IR ativa.
- Trocar IR não causa clique abrupto nem bloqueia o callback.
- Processamento em tempo real sustenta a taxa e o tamanho de buffer selecionados sem underruns nos equipamentos de referência.
- Entrada e saída podem ser escolhidas independentemente no Windows.
- Modo independente funciona sem GT-1.
- Modo GT-1 conectada só é declarado compatível após teste de áudio real.
- Android só é declarado compatível após testes de captura/reprodução USB ou interface externa em dispositivos reais.
- Nenhum teste ou recurso escreve presets ou firmware na GT-1.

## 11. Pendências técnicas explícitas

- Confirmar quais modelos/firmwares e drivers da GT-1 expõem áudio USB utilizável no Windows.
- Testar se Android reconhece a GT-1 diretamente como dispositivo USB Audio; manter interface externa como rota alternativa.
- Definir limites máximos de duração e tamanho das IRs após medições.
- Verificar licenças das IRs distribuídas com o aplicativo.
- Decidir, após protótipo, se WASAPI compartilhado/exclusivo cobre os casos necessários e se ASIO merece adaptador adicional.
- Selecionar estratégia FFT/particionamento com base em benchmark.

---
Esta especificação descreve o plano. Não representa implementação concluída nem compatibilidade de hardware já comprovada.
