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

assert.ok(html.includes("const isPedalArt=!!artFile&&b.cat!=='PRA';"),
  'delay and other effect artwork must use the same individual pedal renderer as other equipment');
assert.ok(html.includes("const eq=id==='DLY'?(isPedalArt?pedalArtHtml(id,c,knobs,on,artFile,artLayoutRef):rackHtml(id,c,knobs,on)):"),
  'DLY must show its real pedal artwork with calibrated controls, retaining the rack panel only when no pedal artwork exists');
assert.ok(html.includes("const fallback=knobs.slice(mappedCount).map(k=>knobHtml(id,k,skin(id)[2],48,skin(id)[4])).join('');"),
  'delay parameters without a physical knob in the reference image must remain available in the lower control panel');
assert.ok(html.includes("const fallbackPanel=fallback?'<div class=\\\"knobs art-unmapped-knobs\\\""),
  'unmapped delay controls must be visibly placed below the pedal artwork');

assert.ok(html.includes('function wireRotary(el,readValue,onPreview,onCommit)'),
  'all rotary controls must share the AmpFree interaction implementation');
assert.ok(html.includes('p.distance<.3*radius'),
  'rotary controls must ignore angular movement inside the 30% dead zone');
assert.ok(html.includes('Math.max(.25,2*radius/p.distance)'),
  'rotary controls must provide finer adjustment as the finger moves away');
assert.ok(html.includes('current+(delta/(1.5*Math.PI))*100*precision'),
  'rotary controls must map circular movement to a 270-degree sweep');
assert.ok(html.includes('wireRotary(el,()=>val(id,k),upd,()=>pushKnob(id,k))'),
  'standard knobs must preview locally and commit to the GT-1 on release');
assert.ok(html.includes('wireRotary(el,()=>val(id,k),preview,()=>pushKnob(id,k))'),
  'photo-based equipment knobs must use the same rotary behavior');
assert.ok(html.includes('.led2.is-on{') && html.includes('255,77,42'),
  'equipment LEDs must have a visible warm glow when enabled');
assert.ok(html.includes('.led2.green.is-on'),
  'chain status LEDs must use the AmpFree green illuminated state');
assert.ok(html.includes("on===undefined||on===null?'':"),
  'equipment without a real enable switch must not show an artificial LED');

assert.ok(html.includes("'Marshall GUV’NOR':{knobs:[[17.2,12.5,90],[41.0,12.5,62],[64.3,12.5,62],[87.8,12.5,90]],led:[50,8.5,4.8]"),
  'Marshall GUVNOR must retain its original per-control geometry without an unvalidated global cap shrink');
assert.ok(html.includes("const sourceRadius=p[2],rotorScale=Number.isFinite(p[5])?p[5]:1"),
  'artwork rotors must preserve each pedal’s calibrated source radius unless an explicit per-knob override exists');
assert.ok(html.includes("const rotorScale=Number.isFinite(p[5])?p[5]:1;const diameter=Math.max(42,Math.min(66,p[2]*2*scale*rotorScale))"),
  'touch targets must use the same calibrated radius as the visible rotor');
assert.ok(html.includes("'Ibanez TS-808':{knobs:[[25.5,12.3,109],[50.0,12.3,109],[74.5,12.3,107]]"),
  'Tube Screamer Drive, Tone and Level must share the same physical horizontal row');
assert.ok(html.includes("'Octave fuzz':{knobs:[[25.0,14.5,100,25.0,14.5,.72],[75.0,14.5,100,75.0,14.5,.72]]"),
  'Octavia must retain its previously approved per-knob rotor scale');
assert.ok(html.includes("'BOSS NS-2':{knobs:[[37.5,16.4,33],[60.8,16.4,33],[84.2,16.4,33]],leds:[[50,5.3,4.5],[15,17.3,4.5]]"),
  'Noise Suppressor must expose its three physical knobs and both independent LEDs at their artwork positions');
assert.ok(html.includes("'BOSS ML-2':{knobs:[[19.5,17.0,48],[42.0,17.0,48],[64.5,17.0,48],[87.0,17.0,48]]"),
  'Metal Core knobs must cover their full visible caps rather than rotating only the small center');
assert.ok(html.includes("'BOSS BF-3':{knobs:[[18,17,48],[39,17,48],[60,17,48],[81,17,48]]"),
  'Flanger knobs must rotate across their complete visible caps');
assert.ok(html.includes("'BOSS TR-2':{knobs:[[30,11,76],[77,11,76],[53,19,66]]"),
  'Tremolo knobs must use full-cap source radii');
assert.ok(html.includes("const ledSize=Math.max(12,Math.min(34,visW*((p[2]||4.5)/100)))"),
  'artwork LED overlays must not be smaller than the physical lamp in the source image');
assert.ok(html.includes("ctx.drawImage(img,sx-cropRadius,sy-cropRadius,cropRadius*2,cropRadius*2"),
  'rotating artwork must crop only the calibrated inner knob cap, leaving the outer ring and chassis static');
assert.ok(html.includes("const ledSize=Math.max(12,Math.min(34,visW*((p[2]||4.5)/100)))"),
  'artwork LEDs must scale from the actual image and remain large enough to be visible');
assert.ok(html.includes("cfg.leds||(cfg.led?[cfg.led]:[])"),
  'artwork layout must support multiple independently positioned LEDs while retaining legacy single-LED layouts');
assert.ok(html.includes("data-art-led=\"'+i+'\""),
  'each physical LED must have its own overlay element');
assert.ok(html.includes("const fallback=knobs.slice(mappedCount).map(k=>knobHtml"),
  'equipment parameters without calibrated artwork coordinates must remain interactive as normal knobs below the image');
assert.ok(html.includes("const mappedCount=Math.min(knobs.length,positions.length)"),
  'artwork interaction must distinguish calibrated knobs from unmapped parameters');

assert.ok(html.includes("(id==='FX1'||id==='FX2')&&c.name==='GRAPHIC EQ'?graphicEqHtml(id,knobs,on)"),
  'GE-7 artwork and graphic EQ controls must render in either FX slot');
assert.ok(html.includes("(id==='FX1'||id==='FX2')&&c.name==='PARA.EQ'?parametricEqHtml(id,knobs,on)"),
  'EQ-20 artwork and parametric EQ controls must render in either FX slot');
assert.ok(html.includes('"name":"MODULATE","ref":"BOSS DD-7"'),
  'DLY MODULATE must retain its approved DD-7 equipment reference');
assert.ok(html.includes("'BOSS DD-7':'boss dd7_nobg.png'"),
  'DLY MODULATE must resolve to the local DD-7 artwork asset');

console.log('UI regressions: faixa lateral, miniaturas, contraste/tipografia e wah motion OK');
