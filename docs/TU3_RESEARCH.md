# Pesquisa do afinador TU-3 / BOSS GT-1

Data da pesquisa: 2026-12-27

## Objetivo

Representar o afinador interno da BOSS GT-1 com a arte fornecida do BOSS TU-3, sem usar o microfone do Android e sem criar um afinador independente. A guitarra permanece ligada diretamente à GT-1; a GT-1 deve continuar sendo responsável pela análise do sinal.

## Referências visuais fornecidas

Os arquivos `Boss tu3 off.png` e `Boss tu3 on.png` estão em `app/src/main/assets/equipment/` na branch `main`.

- A imagem OFF é a base visual preferida para futuros estados dinâmicos.
- A imagem ON serve como referência de iluminação e estado ativo.
- Preservar os arquivos originais, dimensões, transparência, proporções e enquadramento.
- Não inferir nota ou afinação a partir da imagem ON: a arte é estática.

## O que está confirmado

1. O manual oficial da GT-1 documenta o afinador interno, ativado pressionando UP e DOWN simultaneamente.
2. No modo TUNER, a GT-1 mostra a nota e um indicador de afinação no display físico.
3. A referência pode ser ajustada entre 435 e 445 Hz; a saída pode ser MUTE, BYPASS ou THRU.
4. A documentação oficial consultada não especifica uma mensagem MIDI/SysEx que retorne a nota detectada ou o desvio em cents.

## Comunicação nativa da GT-1

O README público do projeto independente GT-Connect também registra que a GT-1 não aceita diretamente Program Change nem Control Change; o controle externo é convertido para SysEx Roland. O código de protocolo consultado nesse projeto implementa identidade, leitura/escrita de memória e leitura do edit buffer, mas não documenta uma operação de afinador. Isso reforça que o CC#17 do MIDX-20 precisa ser tratado como uma função de tradução do bridge, e não como mensagem nativa da GT-1.

Referência consultada apenas para pesquisa de protocolo (sem copiar código): https://github.com/PauloNetoGit/GT-Connect

## Cuidado com CC#17

A documentação do Primova MIDX-20 GT-1 Bridge lista CC#17 como TUNER ON/OFF (0–63 OFF; 64–127 ON). Porém, o manual do MIDX-20 explica que um MIDI Bridge é software específico que recebe CC/PC e converte as solicitações para o equipamento-alvo. O fabricante também registra que o GT-1 requer o bridge específico.

**Conclusão:** CC#17 é um comando de entrada para o bridge MIDX-20, não prova que a GT-1 aceite CC#17 diretamente. Não enviar CC#17 diretamente à GT-1 como se fosse um comando nativo. A mensagem SysEx que o MIDX-20 gera para a GT-1 ainda precisa ser descoberta ou capturada.

## Estado da ponte MIDI no aplicativo

A branch de pesquisa amplia a recepção MIDI em `MidiBridge.kt`:

- decodifica os CINs USB-MIDI de mensagens comuns;
- preserva mensagens SysEx;
- encaminha mensagens MIDI completas para a callback `window.onMidi` já existente;
- a interface já registra mensagens recebidas no painel de log.

A alteração é observacional. Não envia comandos novos à GT-1, não altera a cadeia de efeitos, imagens, presets, PDL ou FV.

## Próximos passos

1. Investigar o protocolo SysEx gerado pelo MIDX-20 para CC#17, sem presumir o endereço ou inventar bytes.
2. Investigar se o GT-1 envia algum dado de nota/afinação enquanto o afinador está ativo.
3. Quando houver um comando SysEx fundamentado, validá-lo em hardware antes de ligar o clique da arte TU-3 a esse comando.
4. Só desenhar o arco e a nota dinamicamente se a GT-1 realmente transmitir dados suficientes. Caso contrário, manter esses campos indisponíveis, sem simulação.
5. Preservar o TU-3 como acessório visual separado da cadeia de nove blocos da GT-1.

## Fontes

- Manual oficial BOSS GT-1: https://rolandplanetexpress.com/wp-content/uploads/2018/09/GT-1_eng02_W.pdf
- Primova MIDX-20 GT-1 Bridge MIDI Implementation (CC#17): https://www.primovasound.com/pdf/MIDX_20_GT1.pdf
- Manual MIDX-20, explicação de MIDI Bridges: https://www.primovasound.com/pdf/MIDX20_Manual.pdf
- Primova MIDX-20, release notes e indicação de bridge específico para GT-1: https://www.primovasound.com/midx_20.html
