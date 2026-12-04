# GT-1 Pedalboard

App Android (Kotlin + WebView) exclusivo para o Boss GT-1. Pode ser instalado junto do GT1Man (applicationId próprio: `br.axisogai.gt1pedalboard`).

## Estado (v0.9)
- Visual realista: pedais, amps (vários estilos), rack, wah e EQ gráfico, sem nomes originais nas faces; cadeia de efeitos estilo pedalboard com setas laranja e mini-cadeia na parte de baixo das telas de efeito.
- Protocolo corrigido (não testado no hardware): ID de dispositivo 0x00 como o GT1Man, Identity + modo de edição ao conectar, endereços reais do mapa da GT-1 (tipos, knobs, liga/desliga, ordem da cadeia).
- Presets: lê os 99 presets de usuário da GT-1, mostra lista para escolher e carrega efeitos, tipos e parâmetros no app. Knobs sem endereço mapeado (PRE-DELAY do reverb, FV, liga/desliga do NS) ficam só no app.

## v0.8
- USB: aceita interfaces "vendor" (bulk) de dispositivos Roland/Yamaha/etc., como o GT1Man faz; diagnóstico mostra todos os dispositivos USB e suas interfaces.

## v0.7
- USB direto pelo UsbManager (como o GT1Man): procura interface MIDI Streaming (classe 1/subclasse 3), pede permissão USB e fala USB-MIDI por conta própria. O caminho do MidiManager do Android continua como alternativa.

## v0.6
- Busca por IA rápida por padrão (sem pesquisa na web; opção de pesquisar).
- Conexão MIDI: lista atualiza sozinha ao ligar/desligar, conecta automaticamente, botão Atualizar e diagnóstico de dispositivos.

## v0.5
- Timbre por IA no estilo do Amplifree: o Claude pesquisa o equipamento original, responde com tabela Original → GT-1, fidelidade das fontes, ajustes de ouvido e fontes, e gera um arquivo `.json`. O app recebe o arquivo (ou texto) pelo Compartilhar e mostra tudo num cartão.

## v0.3
- Timbre por IA: campo "Artista - Música" (validado), botão que abre o Claude com um prompt que pede um JSON (`schema gt1-pedalboard/1`). O app recebe o JSON pelo Compartilhar do Claude (ou colando) e carrega a cadeia, tipos e knobs.

## v0.2
- Tela de edição por bloco: tipos (dropdown, setas ◀ ▶ e faixa horizontal), knobs arrastáveis, pedal de pisar cromado. Catálogo de tipos do guia do GT-1.
- Tipos e knobs ainda só no app (sem envio SysEx).

## v0.1 – teste de conexão
- Tela da cadeia com 9 blocos, cores de pedal, toque liga/desliga, segurar e arrastar reordena (só visual).
- Conexão MIDI por USB (OTG) e por Bluetooth (BLE-MIDI, **não testado**).
- "Testar conexão" envia Identity Request; "Ler do GT-1" envia RQ1 dos blocos com endereço conhecido.
- "Perguntar ao Claude" abre o app do Claude (compartilhar texto) ou o site, sem API.

## Atenção: endereços SysEx
Os endereços vêm do mapa usado pelo GT1Man e **ainda não foram validados no hardware**. Ao testar, veja as linhas →/← do log em "Testar conexão" e reporte problemas.

## Compilar
O GitHub Actions compila sozinho a cada push (aba Actions → artefato `gt1-pedalboard-debug`). Para publicar em Releases: `git tag v0.1.0 && git push --tags`.
Local: `gradle :app:assembleDebug` (JDK 17 + Android SDK).
