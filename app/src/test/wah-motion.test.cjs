'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../../..');
const html = fs.readFileSync(path.join(root, 'app/src/main/assets/index.html'), 'utf8');

const helper = html.match(/function wahPedalAngle\(value,layered\)\{[^}]*\}/);
assert.ok(helper, 'wahPedalAngle helper must exist');
const sandbox = {};
vm.runInNewContext(helper[0] + '; globalThis.angle = wahPedalAngle;', sandbox);

assert.equal(sandbox.angle(0, true), -6, 'heel-down endpoint should lift the toe by a restrained 6 degrees');
assert.equal(sandbox.angle(50, true), -3, 'mid travel should interpolate halfway from the source toe-down pose');
assert.equal(sandbox.angle(100, true), 0, 'toe-down source artwork remains the unrotated endpoint');
assert.equal(sandbox.angle(0, false), 4, 'non-layered expression pedal keeps its existing range');
assert.equal(sandbox.angle(100, false), -4, 'non-layered expression pedal keeps its existing range');

const finalLayerCssStart = html.lastIndexOf('/* Pedais wah/expressão: canvas integral comum');
assert.ok(finalLayerCssStart >= 0, 'single authoritative full-canvas wah CSS block must exist');
const layeredCss = html.slice(finalLayerCssStart, html.indexOf('</style>', finalLayerCssStart));
assert.match(layeredCss, /aspect-ratio:2\/3/, 'layered pedal stage must preserve the source 832×1248 canvas ratio');
assert.match(layeredCss, /overflow:visible/, 'the stage must not clip the moving treadle at either end');
assert.match(layeredCss, /\.expression-art\.layered-wah \.expression-base\{[\s\S]*?clip-path:none!important/, 'the fixed chassis must render in full, including its lower edge');
assert.match(layeredCss, /\.expression-art\.layered-wah \.expression-platform\{[\s\S]*?clip-path:none!important/, 'the treadle must render its complete transparent canvas');
assert.match(layeredCss, /transform-origin:50% 14%/, 'treadle pivot must stay at the hinge end opposite the toe logo');
assert.match(layeredCss, /transform:perspective\(1800px\) rotateX\(var\(--pedal-angle,0deg\)\)/, 'only the treadle must rock around the transverse X axis');
assert.doesNotMatch(layeredCss, /rotateY|rotateZ/, 'wah treadle must not yaw or spin in the image plane');
assert.doesNotMatch(layeredCss, /clip-path:polygon/, 'no polygon crop may cut the base or treadle artwork');
assert.doesNotMatch(html, /expression-base-footer/, 'the duplicate cropped footer layer must be removed');
assert.match(layeredCss, /\.expression-art\.layered-wah\{[\s\S]*?overflow:visible/, 'layered wah container must allow the full artwork to remain visible');
const equipment = path.join(root, 'app/src/main/assets/equipment');
const pairs = [
  ['boss wah 2 base_nobg.png', 'boss wah 2 topo_nobg.png'],
  ['cry baby base.png', 'cry baby topo.png'],
  ['rmc base.png', 'rmc topo.png'],
  ['vox base.png', 'vox topo.png'],
  ['colorsound base.png', 'colorsound topo.png'],
];
for (const [base, top] of pairs) {
  const basePath = path.join(equipment, base);
  const topPath = path.join(equipment, top);
  assert.ok(fs.existsSync(basePath), `missing base image: ${base}`);
  assert.ok(fs.existsSync(topPath), `missing treadle image: ${top}`);
  const basePng = fs.readFileSync(basePath);
  const topPng = fs.readFileSync(topPath);
  assert.equal(basePng.toString('hex', 0, 8), '89504e470d0a1a0a', `${base} must be PNG`);
  assert.equal(topPng.toString('hex', 0, 8), '89504e470d0a1a0a', `${top} must be PNG`);
  assert.deepEqual(
    [basePng.readUInt32BE(16), basePng.readUInt32BE(20)],
    [topPng.readUInt32BE(16), topPng.readUInt32BE(20)],
    `${base} and ${top} must use the same canvas dimensions`,
  );
  assert.ok([4, 6].includes(basePng[25]), `${base} must preserve PNG transparency`);
  assert.ok([4, 6].includes(topPng[25]), `${top} must preserve PNG transparency`);
  assert.deepEqual(
    [basePng.readUInt32BE(16), basePng.readUInt32BE(20)],
    [832, 1248],
    `${base} / ${top} should retain the user-supplied 832×1248 alignment canvas`,
  );
}

for (const file of [
  'boss wah 2 base_nobg.png', 'boss wah 2 topo_nobg.png',
  'cry baby base.png', 'cry baby topo.png',
  'rmc base.png', 'rmc topo.png',
  'vox base.png', 'vox topo.png',
  'colorsound base.png', 'colorsound topo.png',
]) {
  assert.ok(html.includes(file), `UI mapping should reference ${file}`);
}

const wahRenderer = html.match(/function wahArtHtml\(id,c,knobs,on\)\{[\s\S]*?\n\}/);
assert.ok(wahRenderer, 'wah renderer must exist');
assert.match(html, /const GENERIC_WAH_MOTION_ART=\{base:'boss wah 2 base_nobg\.png',platform:'boss wah 2 topo_nobg\.png'\}/, 'generic wahs must use the approved transparent BOSS wah pair');
assert.match(wahRenderer[0], /PEDAL_MOTION_ART\[c\.ref\]\|\|\(c\.name==='PEDAL BEND'\?null:GENERIC_WAH_MOTION_ART\)/, 'only wah types without a specific model should use the generic BOSS wah pair');
assert.match(wahRenderer[0], /const file=pair\?pair\.base:'boss gt100\.png'/, 'Pedal Bend keeps its separate visual reference');
assert.match(wahRenderer[0], /<img class="expression-base"[^>]*><img class="expression-platform"/, 'the full fixed base and full movable treadle must be layered on the same canvas');
assert.doesNotMatch(wahRenderer[0], /expression-base-footer/, 'the renderer must not add a cropped duplicate of the base');

console.log('Wah motion tests passed: transverse rocking, heel pivot, fixed base/logo, generic BOSS wah restoration, and 5 aligned image pairs.');
