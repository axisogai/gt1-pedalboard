'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../../..');
const html=fs.readFileSync(path.join(root,'app/src/main/assets/index.html'),'utf8');
const helper=html.match(/function wahPedalAngle\(value,layered\)\{[^}]*\}/);
assert.ok(helper,'wahPedalAngle helper must exist');
const sandbox={};vm.runInNewContext(helper[0]+';globalThis.angle=wahPedalAngle;',sandbox);
assert.equal(sandbox.angle(0,true),-10);
assert.equal(sandbox.angle(50,true),0);
assert.equal(sandbox.angle(100,true),10);
const cssStart=html.lastIndexOf('/* Pedais wah/expressão: base fixa');
assert.ok(cssStart>=0,'single authoritative layered-pedal CSS block');
const css=html.slice(cssStart,html.indexOf('</style>',cssStart));
assert.match(css,/aspect-ratio:2\/3/);
assert.match(css,/overflow:visible/);
assert.match(css,/\.expression-art \.expression-base\{[\s\S]*?z-index:1;transform:none!important/);
assert.match(css,/\.expression-art \.expression-platform\{[\s\S]*?transform-origin:50% 40%/);
assert.match(css,/rotateX\(var\(--pedal-angle,0deg\)\)/);
assert.match(css,/\.expression-art \.expression-hit\{[\s\S]*?bottom:0/,'the full expression treadle remains interactive');
assert.match(css,/\.expression-art\.has-footswitch \.expression-hit\{bottom:20%/,'wah footswitch hit area stays separate from treadle movement');
assert.doesNotMatch(css,/rotateY|rotateZ/);
assert.match(html,/const GENERIC_WAH_MOTION_ART=\{base:'boss wah 2 base_nobg\.png',platform:'boss wah 2 topo_nobg\.png'\}/);
assert.match(html,/lowerFile\.includes\('cry baby'\)\?'-5%'/,'Cry Baby treadle rises enough to cover its chassis switch');
assert.match(html,/\/\(rmc\|vox\|colorsound\)\/\.test\(lowerFile\)\?'-3%'/,'dedicated wah treadles receive a restrained upward alignment correction');
assert.match(html,/boss expressao base_transparent\.png'[\s\S]*boss expressao topo_transparent\.png/);
const equipment=path.join(root,'app/src/main/assets/equipment');
const pairs=[
 ['boss wah 2 base_nobg.png','boss wah 2 topo_nobg.png'],
 ['cry baby base.png','cry baby topo.png'],
 ['rmc base.png','rmc topo.png'],
 ['vox base.png','vox topo.png'],
 ['colorsound base.png','colorsound topo.png'],
 ['boss expressao base_transparent.png','boss expressao topo_transparent.png']
];
for(const [base,top] of pairs){
 const bp=path.join(equipment,base),tp=path.join(equipment,top);
 assert.ok(fs.existsSync(bp),'missing '+base);assert.ok(fs.existsSync(tp),'missing '+top);
 const b=fs.readFileSync(bp),t=fs.readFileSync(tp);
 assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');
 assert.equal(t.toString('hex',0,8),'89504e470d0a1a0a');
 assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[832,1248],base+' dimensions');
 assert.deepEqual([t.readUInt32BE(16),t.readUInt32BE(20)],[832,1248],top+' dimensions');
 assert.ok([4,6].includes(b[25]),base+' transparency');
 assert.ok([4,6].includes(t[25]),top+' transparency');
}
assert.match(html,/const pair=PEDAL_MOTION_ART\[c\.ref\]\|\|GENERIC_WAH_MOTION_ART/);
assert.match(html,/c\.name==='PEDAL BEND'/,'Pedal Bend remains outside generic wah mapping');
assert.match(html,/wireExpressionArt\(id\)/);
assert.match(html,/if\(document\.querySelector\('\.expression-art\[data-expression-id="'\+id\+'"\],\[data-pedal-motion="1"\]'\)\)wireWahArt\(id\)/,'all layered wah pedals and single-layer Pedal Bend receive pointer handlers');
const twah=html.slice(html.indexOf('function tWahArtHtml'),html.indexOf('function artPreviewHtml'));
assert.match(twah,/boss aw3_nobg\.png/,'T.WAH uses the original compact BOSS AW-3 pedal artwork');
assert.doesNotMatch(twah,/GENERIC_WAH_MOTION_ART|expressionArtHtml|wireWahArt/,'T.WAH stays independent from the Wah/FV expression-pedal motion system');
assert.match(html,/transform-origin:50% 40%/,'hinge axis is 60% up from the bottom edge of the top image');
const wire=html.match(/function wireExpressionArt\(id\)\{[\s\S]*?\n\}/);
assert.ok(wire,'expression motion wiring must exist');
assert.match(wire[0],/if\(id==='PDL'\)pushKnobT\(id,key\)/,'only PDL sends live position to the GT-1');
assert.match(wire[0],/if\(moved&&id==='PDL'\)pushKnob\(id,key\)/,'FV expression position remains local to the app');
console.log('Wah motion tests passed: aligned 832x1248 layers, fixed base, symmetric transverse ±10° rocking, 5 wah pairs and expression pedal.');
