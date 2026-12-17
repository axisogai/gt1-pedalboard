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

## AI / Graphify: mapa de conhecimento do projeto

Este README é a principal entrada documental do Graphify para este repositório. No plano Graphify Free, o código pode ser indexado, mas, entre os documentos, somente o `README.md` é indexado. Portanto, mantenha esta seção atualizada e não presuma que o grafo conheça automaticamente todos os arquivos de `docs/`, imagens, capturas ou decisões discutidas em conversas.

### Identidade e limites do projeto

Este repositório contém o **GT-1 Pedalboard**, aplicativo Android independente para edição visual e interação MIDI com a pedaleira BOSS GT-1. Não confundir com GT-1 Tone Studio, AmpAll ou Amplifree. O nome do produto, o protocolo, os recursos gráficos e as regras específicas deste repositório devem ser mantidos separados dos demais projetos.

### Mapa de código e recursos

- `app/src/main/java/br/axisogai/gt1pedalboard/` — implementação Android nativa, ciclo de vida, integração MIDI e ponte com a interface.
- `app/src/main/assets/index.html` — interface WebView, componentes visuais, cadeia de efeitos, controles, estilos e lógica de interação no front-end.
- `app/src/main/assets/equipment/` — imagens e recursos visuais dos equipamentos e pedais. Verifique os arquivos reais e suas dimensões antes de substituir, recortar ou redimensionar recursos.
- `app/src/test/` — testes automatizados. Procure testes existentes de interface, knobs, movimento, alinhamento e integridade dos recursos.
- `app/src/main/AndroidManifest.xml` e arquivos Gradle — permissões, configuração Android, dependências e compilação.
- `.github/workflows/` — workflows de CI e geração de APK.
- `development/` — material de desenvolvimento, capturas e referências fornecidas pelo usuário, quando presente.

Use Graphify para localizar as classes, funções e dependências exatas dentro desses diretórios. Os caminhos acima são um mapa inicial e devem ser confirmados na árvore atual do repositório.

### Arquitetura e fronteiras funcionais

- A aplicação combina código Android/Kotlin, comunicação MIDI e interface WebView.
- Preserve a separação entre estado visual local, estado do editor e operações efetivamente transmitidas ao hardware.
- Não presuma que uma alteração visual ou de parâmetro no aplicativo tenha sido enviada ou aceita pela GT-1.
- Trate os endereços, comandos e respostas SysEx conforme o nível de evidência disponível. Diferencie dados herdados de outros projetos, hipóteses, testes automatizados e confirmação física na GT-1.
- Mantenha compatibilidade com USB-MIDI e os caminhos de transporte já implementados; não remova uma alternativa sem avaliar os impactos.
- Recursos sem endereço SysEx confirmado podem ser apenas visuais/locais. Não invente endereços nem simule confirmação de hardware.

### Regras de identidade visual e imagens

- As imagens de equipamentos fornecidas pelo usuário são referências prioritárias. Não as substitua por imagens genéricas ou versões encontradas na internet sem autorização.
- Preserve proporções, transparência, alinhamento, enquadramento, orientação e detalhes dos arquivos originais.
- Em equipamentos compostos por base e topo, mantenha o chassi/base fixo e alinhe as camadas usando as dimensões e referências originais; não deforme, gire ou recorte o conjunto de forma independente.
- Em pedais de expressão e wah, o movimento visual deve representar a inclinação real da plataforma em torno do eixo transversal de articulação, sem rotação horizontal do pedal ou movimento indevido da base.
- Preserve logotipos e inscrições que fazem parte das imagens fornecidas, sem encobri-los com outras camadas.
- Para pedais genéricos ilustrativos, respeite as associações e regras visuais já aprovadas no histórico do projeto. Não atribua uma imagem genérica a um equipamento real quando houver referência específica.
- Verifique dimensões, transparência, recortes, ordem das camadas, pontos de pivô e comportamento em diferentes tamanhos de tela.
- Não considere uma arte correta apenas porque a compilação foi concluída; faça validação visual sempre que possível.

### Segurança e testes de hardware

- O padrão de desenvolvimento é análise estática, testes locais e operações de leitura.
- Não conecte à GT-1 nem envie comandos MIDI/SysEx de escrita, gravação, alteração de parâmetros ou carregamento de presets sem autorização explícita do usuário para aquele teste.
- Não grave presets nem altere memória da pedaleira durante testes automatizados ou validações visuais.
- Separe claramente testes de compilação, testes automatizados, testes com dispositivo desconectado e testes físicos.
- Endereços e fluxos não validados no hardware devem continuar identificados como não validados.
- Antes de qualquer teste físico autorizado, explique a operação, seus possíveis efeitos e como preservar/restaurar os dados.

### Fluxo de trabalho com Graphify

1. Confirme no Graphify o repositório, a disponibilidade do índice e o commit indexado. O índice pode estar atrás da branch de desenvolvimento.
2. Faça perguntas direcionadas ao grafo para localizar componentes Android, ponte WebView, lógica JavaScript, MIDI, SysEx, catálogo de efeitos, imagens e testes.
3. Use busca por símbolos, vizinhos de arquivos, impacto e testes relacionados para restringir a área de análise.
4. Leia diretamente apenas os arquivos e trechos necessários e confirme que correspondem ao HEAD atual do Git.
5. Inspecione diffs, rode testes focados e execute o workflow de build. Não trate relações inferidas pelo grafo como prova de comportamento.
6. Registre no Graphify decisões duradouras, convenções visuais, limitações do protocolo e resultados de testes confirmados. Não registre hipóteses como fatos.
7. Atualize este README quando a arquitetura, os diretórios, as regras visuais, a segurança ou os comandos de build/teste mudarem.

### Compilação e verificação

- Build local: `gradle :app:assembleDebug` (JDK 17 e Android SDK, respeitando a versão exigida pelos arquivos Gradle).
- CI: consulte os workflows atuais em `.github/workflows/`; eles são a referência para os testes e a geração do APK.
- Execute testes automatizados relevantes antes de gerar o APK.
- Para alterações visuais, valide a interface e as imagens em dispositivo/emulador quando possível.
- Informe o commit, o resultado dos testes, o artefato gerado e qualquer validação manual ainda pendente.

### Manutenção do contexto

Este README deve funcionar como um índice semântico compacto do projeto: explique o que cada área faz, como as partes se relacionam, quais regras não podem ser violadas e como validar alterações. Não copie arquivos-fonte inteiros para cá. Prefira caminhos relativos estáveis, termos técnicos consistentes e informações verificáveis.
