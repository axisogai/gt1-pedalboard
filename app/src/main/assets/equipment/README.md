# Catálogo de imagens locais — GT1 Pedalboard

## Origem e armazenamento

Os assets oficiais deste projeto ficam versionados neste repositório, em:

`app/src/main/assets/equipment/`

Eles são empacotados com o aplicativo Android e carregados localmente pelo WebView. O funcionamento das imagens catalogadas não depende do Dropbox, de links temporários ou de acesso à internet.

O app também mantém suporte opcional para importar imagens adicionais por compartilhamento de PNG ou ZIP no Android. Essa importação é complementar: não é necessária para os assets já versionados aqui.

## Pedais BOSS adicionados em dezembro de 2026

| Arquivo | Modelo | Situação no catálogo |
|---|---|---|
| `boss ds1_nobg.png` | BOSS DS-1 | Associado a DISTORTION |
| `boss bf3_nobg.png` | BOSS BF-3 | Associado a FLANGER |
| `boss dd7_nobg.png` | BOSS DD-7 | Associado a STANDARD DELAY |
| `boss ph3_nobg.png` | BOSS PH-3 | Associado a PHASER |
| `boss rv6_nobg.png` | BOSS RV-6 | Referência visual de SPRING REVERB |
| `boss te2_nobg.png` | BOSS TE-2 | Associado a TERA ECHO |
| `boss tr2_nobg.png` | BOSS TR-2 | Associado a TREMOLO |
| `boss vb2_nobg.png` | BOSS VB-2 | Associado a VIBRATO |
| `boss ns2_nobg.png` | BOSS NS-2 | Associado ao bloco Noise Suppressor (NS), com controles THRESHOLD e RELEASE |
| `boss sl2_nobg.png` | BOSS SL-2 | Referência visual do efeito SLICER; pedal dedicado a padrões rítmicos de corte. Não representa um tipo nativo da GT-1, conforme o Parameter Guide oficial |

## Regras de uso

- Equipamentos reais só são associados a efeitos quando há correspondência funcional ou visual defensável.
- Pedais genéricos continuam separados dos modelos reais; não devem receber nomes de modelos BOSS reais.
- Os controles sobre as imagens usam posições calibradas por modelo. A calibração visual e o giro em aparelho Android ainda precisam de validação prática após cada lote de assets.
- As imagens são referências visuais; os valores e a comunicação MIDI continuam sendo controlados pela lógica do aplicativo.
- Não realizar gravação ou alteração de presets da BOSS GT-1 como parte da validação visual.

## Outros assets

A pasta também contém imagens vetoriais de pedais, amplificadores, equalizadores, pedais genéricos e acessórios. Os nomes dos arquivos são usados como identificadores pelo catálogo e devem ser preservados exatamente.
