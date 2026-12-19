const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('app/src/main/assets/index.html', 'utf8');

assert.match(html, /\.expression-art \.expression-light-rail\s*\{/,
  'faixa luminosa lateral deve ter estilo próprio');
assert.match(html, /expression-light-rail" aria-hidden="true"/,
  'faixa luminosa deve ser inserida na arte do pedal');
assert.match(html, /setProperty\('--pedal-level',v\)/,
  'faixa luminosa deve acompanhar a posição do pedal');

assert.match(html, /const iconHtml=chainEquipmentThumbHtml\(id\)/,
  'tela inicial deve usar miniaturas reais dos equipamentos');
assert.match(html, /function chainEquipmentThumbHtml\(id\)/,
  'função de miniatura real deve existir');
assert.match(html, /chain-thumb-fallback/,
  'miniatura SVG deve permanecer como fallback para falha de asset');

assert.match(html, /function parametricEqHtml\(id,knobs,on\)/,
  'PARA.EQ must retain its dedicated parametric slider panel');
assert.match(html, /c\.name==='PARA\.EQ'\?parametricEqHtml\(id,knobs,on\)/,
  'PARA.EQ must render its dedicated control panel, not the generic stomp panel');

assert.ok(html.includes('function ampHtml(') && html.includes("const panel='<div class=\"amp-controls-only equipment-control-panel\""),
  'all CSS-rendered amplifier models must render a separate lower control panel');
assert.match(html, /amp-faceplate/,
  'amplifier artwork fascia must remain separate from its lower controls');
assert.match(html, /amp-controls-only equipment-control-panel/,
  'painel dos amplificadores deve usar o tema compartilhado');
assert.match(html, /--equip-ink:#f4f5f6/,
  'texto dos painéis de amplificador deve ter contraste claro');
assert.match(html, /knobHtml\(id,k,'#f4f5f6',44,L\.kn\)/,
  'rótulos dos controles de amplificador devem usar contraste claro');
assert.match(html, /\.equipment-control-panel \.nm[^}]*font-style:normal!important/,
  'painéis devem usar tipografia não itálica');

assert.match(html, /transform-origin:50% 40%/,
  'eixo mecânico aprovado dos wahs deve permanecer intacto');
assert.match(html, /Number\(\(\(normalized-50\)\*0\.20\)\.toFixed\(1\)\)/,
  'amplitude aprovada dos wahs deve permanecer intacta');

assert.ok(html.includes("const eq=id==='DLY'?rackHtml(id,c,knobs,on):"),
  'TAPE delay must render its interactive rack control panel');
assert.ok(html.includes("const isPedalArt=!!artFile&&b.cat!=='PRA'&&id!=='DLY';"),
  'TAPE delay reference artwork must remain a preview, not replace its interactive panel');

assert.match(html, /function wireRotary\\(el,readValue,onPreview,onCommit\\)/,
  'all rotary controls must share the AmpFree interaction implementation');
assert.match(html, /p\\.distance<\\.3\\*radius/,
  'rotary controls must ignore angular movement inside the 30% dead zone');
assert.match(html, /Math\\.max\\(\\.25,2\\*radius\\/p\\.distance\\)/,
  'rotary controls must provide finer adjustment as the finger moves away');
assert.match(html, /current\\+\\(delta\\/\\(1\\.5\\*Math\\.PI\\)\\)\\*100\\*precision/,
  'rotary controls must map circular movement to a 270-degree sweep');
assert.match(html, /wireRotary\\(el,\\(\\)=>val\\(id,k\\),upd,\\(\\)=>pushKnob\\(id,k\\)\\)/,
  'standard knobs must preview locally and commit to the GT-1 on release');
assert.match(html, /wireRotary\\(el,\\(\\)=>val\\(id,k\\),preview,\\(\\)=>pushKnob\\(id,k\\)\\)/,
  'photo-based equipment knobs must use the same rotary behavior');
assert.match(html, /\\.led2\\.is-on[^}]*box-shadow[^}]*255,77,42/,
  'equipment LEDs must have a visible warm glow when enabled');
assert.match(html, /\\.led2\\.green\\.is-on/,
  'chain status LEDs must use the AmpFree green illuminated state');
assert.match(html, /on===undefined\\|\\|on===null\\?''/,
  'equipment without a real enable switch must not show an artificial LED');

console.log('UI regressions: faixa lateral, miniaturas, contraste/tipografia e wah motion OK');
