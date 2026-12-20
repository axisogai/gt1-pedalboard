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

assert.match(html, /function graphicEqHtml\(id,knobs,on\)/,
  'GRAPHIC EQ must render its original GE-7 artwork');
assert.match(html, /data-ge7-knob=/,
  'GE-7 artwork must contain individually mapped interactive slider overlays');
assert.match(html, /const xs=\[37\.8,41\.3,44\.8,48\.2,51\.6,55\.0,58\.4,62\.8\]/,
  'GE-7 sliders must retain individually calibrated positions over all eight physical tracks');
assert.match(html, /function wireGraphicEqControls\(id\)/,
  'GE-7 artwork sliders must have dedicated pointer and keyboard interaction');
assert.match(html, /wireGraphicEqControls\(id\)/,
  'GE-7 artwork controls must be wired in the effect detail view');
assert.match(html, /data-ge7-foot/,
  'GE-7 original footswitch must remain interactive');
assert.ok(html.includes("class=\"ge7-led '+(on?'is-on':'')+'\""),
  'GE-7 original LED position must reflect the effect state');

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

console.log('UI regressions: faixa lateral, miniaturas, contraste/tipografia e wah motion OK');
