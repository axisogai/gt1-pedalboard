'use strict';
const assert=require('node:assert/strict');
require('../main/assets/knob-calibration.js');
const K=global.GT1KnobCalibration;
assert.equal(K.knobRotation(0),-135);
assert.equal(K.knobRotation(50),0);
assert.equal(K.knobRotation(100),135);
assert.equal(K.knobRotation(50,0,200,12),-79.5);
assert.ok(Math.abs(K.normalizeAngleDelta(179*Math.PI/180,-179*Math.PI/180)-2*Math.PI/180)<1e-10);
assert.ok(Math.abs(K.normalizeAngleDelta(-179*Math.PI/180,179*Math.PI/180)+2*Math.PI/180)<1e-10);
assert.equal(K.knobPrecision(0.2,1),0);
assert.equal(K.knobPrecision(2,1),1);
assert.equal(K.knobPrecision(20,1),0.25);
const mapped=K.mapKnobsToParameters(
 [{match:'time|rate'},{match:'mix|level'},{match:'strict-name',strict:true},{match:'',strict:false}],
 [{name:'Rate'},{name:'Effect Level'},{name:'Depth'},{name:'Unmatched'}]
);
assert.deepEqual(mapped.mapped,[0,1,null,2]);
assert.deepEqual(mapped.unmatchedParameters,[3]);
assert.equal(K.validateCalibration({knobs:[{cx:.5,cy:.5,r:.1,baked:0}]},'pedal.png').ok,true);
const legacy=K.normalizeCalibration({knobs:[{cx:.5,cy:.5,r:.1,baked:12}]},'pedal.png');
assert.equal(legacy.version,1);
assert.equal(legacy.image,'pedal.png');
assert.equal(legacy.knobs[0].bakedDeg,12);
assert.equal(K.validateCalibration({version:1,knobs:[{cx:2,cy:.5,r:.1}]},'pedal.png').ok,false);
assert.equal(K.validateCalibration({knobs:[],leds:[{cx:.5,cy:.1,r:.02,color:'#FF3030',follows:true,draw:true}]},'pedal.png').ok,true);
assert.equal(K.validateCalibration({knobs:[],leds:[{cx:1.2,cy:.1,r:.02}]},'pedal.png').ok,false);
assert.equal(K.validateCalibration({knobs:[],leds:[{cx:.5,cy:.1,r:.02,color:'red'}]},'pedal.png').ok,false);
assert.equal(K.validateCalibration({knobs:[],toggle:{x:.8,y:.8,w:.4,h:.4}},'pedal.png').ok,false);
console.log('knob-calibration: 8 grupos de testes OK');
