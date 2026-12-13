# IR Studio — arquitetura técnica

Status: planejamento técnico aprovado para detalhamento; implementação ainda não iniciada.

## 1. Objetivo

Adicionar ao GT1 Pedalboard um módulo de carregamento e execução de Impulse Responses (IRs), para aplicar simulação de gabinete/microfone ao sinal da BOSS GT-1. O produto deve atender Windows e Android, priorizando Windows sem fechar a arquitetura para Android.

O IR Studio é um processador de áudio independente do editor SysEx/MIDI. Não altera, grava nem envia presets para a GT-1.

## 2. Arquitetura escolhida

### Interface
- Reaproveitar a interface web existente (app/src/main/assets/index.html) sempre que possível.
- Definir uma API JavaScript neutra (window.GT1Host) para operações do host; não acoplar a tela diretamente a Android.
- Android: Kotlin + WebView + JNI.
- Windows: aplicativo desktop .NET (WPF) + WebView2, chamando a biblioteca nativa por P/Invoke.
- Biblioteca, presets e preferências ficam em armazenamento local; funcionamento offline.

### Núcleo de áudio
- C++17, sem dependência de UI, compilado como biblioteca nativa compartilhada.
- Responsável por carregar/validar IR, preparar coeficientes, executar convolução, controlar bypass/ganho/mix e expor medidores.
- Mesmo código DSP para Windows e Android; cada plataforma fornece seu adaptador de áudio.
- Processamento em tempo real sem alocação de memória, leitura de disco, locks demorados ou logging no callback de áudio.

### Adaptadores de áudio
- Windows: WASAPI compartilhado como primeira implementação; modo exclusivo e ASIO ficam como opções posteriores, condicionadas a testes com drivers e dispositivos reais.
- Android: Oboe/AAudio, com fallback suportado pela própria Oboe.
- Detectar taxa de amostragem, quantidade de canais e tamanho de buffer reais do dispositivo. Não presumir que a GT-1 será reconhecida como interface USB class-compliant em todo Android.
- Bluetooth não será recomendado para monitoramento em tempo real por causa da latência.

## 3. Fluxo de sinal

Guitarra → BOSS GT-1 (efeitos internos) → USB/saída de áudio → entrada do computador ou celular → IR Studio (convolução) → saída de áudio com fones/monitores.

A primeira versão processa um único estágio de gabinete/IR depois da GT-1. O caminho de entrada e saída deve ser selecionável independentemente, permitindo interface externa quando a GT-1 não puder ser usada diretamente como dispositivo de áudio.

## 4. Formatos e processamento IR

Primeira versão:
- WAV PCM 16-bit, 24-bit e 32-bit float.
- Mono como formato principal; estéreo aceito quando o arquivo e a configuração permitirem.
- Taxas de amostragem comuns (44,1 kHz, 48 kHz e outras taxas declaradas no WAV), com conversão de taxa de amostragem de alta qualidade quando necessário.
- Validar cabeçalho, tamanho, canais, taxa e duração antes de ativar uma IR.
- Biblioteca organizada por fabricante, gabinete, alto-falante, microfone e posição, com tags editáveis.
- Importar arquivos locais; nunca depender de nuvem.
- Presets do IR Studio guardam arquivo/identificador da IR, ganho de entrada/saída, mix, bypass e configuração de dispositivo, sem embutir áudio duplicado.

O motor deve usar convolução particionada (FFT) para limitar CPU e latência com IRs longas. A duração máxima será configurável e validada por benchmark; não fixar um limite arbitrário antes de medir em Windows e Android.

Controles iniciais:
- IR liga/desliga (bypass).
- Seleção/carregamento da IR.
- Input trim e output level.
- Mix seco/molhado, com padrão 100% molhado para o uso típico depois da GT-1.
- Indicador de clipping e nível de entrada/saída.
- Buffer/latência e dispositivo de áudio na tela de configuração.

## 5. Contrato entre interface e host

A interface chama uma API abstrata, com operações equivalentes a:
- audio.getDevices() — listar entradas e saídas.
- audio.open(inputId, outputId, sampleRate, bufferSize) — abrir fluxo.
- audio.close() — encerrar com segurança.
- ir.list() / ir.import() / ir.load(id) — biblioteca.
- ir.setParameters({ bypass, inputGain, outputGain, mix }) — parâmetros.
- audio.getStatus() — estado, taxa real, buffer, clipping e medidores.

As chamadas assíncronas devem retornar sucesso/erro estruturado. A interface nunca deve presumir que o dispositivo abriu ou que a IR carregou antes da confirmação do host.

## 6. Segurança e estabilidade

- O callback de áudio não acessa arquivos, rede, UI nem banco de dados.
- Carregamento e preparação da IR ocorrem fora do callback; troca de IR usa troca atômica/duplo buffer para evitar estalos.
- Fechar o fluxo antes de liberar buffers e recursos nativos.
- Tratar desconexão USB, troca de dispositivo, suspensão/retomada e mudança de taxa.
- Limitar tamanho e duração de arquivos importados e rejeitar WAV inválido.
- O módulo não envia SysEx nem escreve presets na GT-1.

## 7. Etapas de implementação

1. **Fundação e documentação:** API host, modelo de dados da biblioteca, decisões de formatos e critérios de teste.
2. **Motor DSP Windows:** leitor WAV, validação, convolução particionada, bypass, ganho e testes offline com sinais de referência.
3. **Host Windows:** enumeração de dispositivos, seleção independente de entrada/saída, WASAPI, medidores e UI IR Studio.
4. **Integração com a GT-1:** verificar enumeração USB, taxa, canais, monitoramento e latência em hardware real. Não presumir compatibilidade até o teste.
5. **Android:** portar o mesmo DSP C++ via JNI e adicionar Oboe; validar USB direto e interface externa separadamente.
6. **Otimização e validação:** CPU, latência de ida e volta, estabilidade prolongada, troca de IR durante reprodução e testes em dispositivos de referência.

## 8. Critérios de aceite

- Importar, listar, selecionar e remover IRs locais.
- Reproduzir sinal de entrada processado sem estalos ou interrupções.
- Bypass alterna entre sinal original e sinal processado.
- Trocar IR sem travar nem produzir estalo audível.
- Exibir claramente dispositivo, taxa de amostragem, buffer e estado da conexão.
- Medir latência de ida e volta em hardware real e documentar os resultados.
- Build Windows e Android independentes, com o núcleo DSP compartilhado.
- Testes não podem escrever nem alterar presets da GT-1.

## 9. Limitações conhecidas / pontos a validar

- A documentação da GT-1 informa áudio USB para computador, mas não garante reconhecimento USB direto em todos os aparelhos Android.
- A disponibilidade de WASAPI/ASIO depende do driver e do dispositivo. ASIO não será requisito para a primeira versão.
- A latência real depende de driver, buffer, taxa, dispositivo e caminho de monitoramento; só pode ser confirmada por medição.
- A arquitetura atual do repositório é Android (Kotlin/WebView). O host Windows será um novo projeto, não uma compilação direta do APK.
