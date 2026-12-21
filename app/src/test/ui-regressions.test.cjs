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
assert.match(html, /const xs=\[18\.5,27\.5,36\.6,45\.7,54\.8,63\.9,72\.9,84\.9\]/,
  'GE-7 sliders must align individually with all eight tracks in the updated artwork');
assert.match(html, /artSource\('boss eq7\.png'\)/,
  'GE-7 must use the updated full-pedal artwork supplied by the user');
assert.match(html, /\.ge7-art\{position:relative;width:min\(100%,330px\);aspect-ratio:757\/1337/,
  'GE-7 must display the updated artwork at its native portrait proportions without the old crop');
assert.match(html, /\.ge7-slider:before\{[^}]*width:12%;height:20%[^}]*border-radius:2px;background:#080a0c/,
  'GE-7 must cover only the narrow fixed source marker inside the black rail, never leave a plug-shaped black patch');
assert.match(html, /\.ge7-slider \.ge7-thumb\{[^}]*width:112%;height:27%[^}]*linear-gradient\(90deg,#d5cfbd 0%,#f5f0df 18%,#fffdf2 42%,#f7f2e3 72%,#d2cbb9 100%\)/,
  'GE-7 moving slider caps must reproduce the original ivory-white plastic plug');
assert.match(html, /top:var\(--ge7-position,50%\)/,
  'GE-7 slider caps must use a valid percentage position');
assert.match(html, /setProperty\('--ge7-position',\(4\.5\+\(100-v\)\*\.91\)\+'%'\)/,
  'GE-7 pointer movement must update each slider cap across its full calibrated travel');
assert.match(html, /setProperty\('--ge7-position',\(4\.5\+\(100-next\)\*\.91\)\+'%'\)/,
  'GE-7 keyboard movement must update each slider cap across its full calibrated travel');
assert.match(html, /\.ge7-led\{position:absolute;left:79\.05%;top:5\.95%/,
  'GE-7 LED glow overlay must align with the red LED in the updated artwork');
assert.match(html, /\.ge7-foot-hit\{position:absolute;left:50%;top:78%;width:82%;height:26%/,
  'GE-7 footswitch hit area must cover the black lower stomp surface, matching other BOSS pedal touch areas');
assert.match(html, /function wireGraphicEqControls\(id\)/,
  'GE-7 artwork sliders must have dedicated pointer and keyboard interaction');
assert.match(html, /wireGraphicEqControls\(id\)/,
  'GE-7 artwork controls must be wired in the effect detail view');
assert.match(html, /data-ge7-foot/,
  'GE-7 original footswitch must remain interactive');
assert.ok(html.includes("class=\"ge7-led '+(on?'is-on':'')+'\""),
  'GE-7 original LED position must reflect the effect state');

assert.match(html, /function parametricEqHtml\(id,knobs,on\)/,
  'PARA.EQ must render its dedicated EQ-200 artwork control surface');
assert.match(html, /artSource\('boss eq200\.png'\)/,
  'PARA.EQ must use the updated EQ-200 artwork without printed slider caps');
assert.match(html, /const xs=\[9\.1,16\.7,24\.2,31\.8,39\.4,47,54\.5,62\.1,84\.8\]/,
  'PARA.EQ nine controls must align to eight individual EQ-200 tracks and the LEVEL track');
assert.match(html, /data-eq200-knob=/,
  'PARA.EQ must expose individually mapped interactive fader overlays');
assert.match(html, /class="eq200-legend"/,
  'PARA.EQ must identify GT-1 parameter names separately without altering EQ-200 printed labels');
assert.match(html, /function wireParametricEqControls\(id\)/,
  'PARA.EQ artwork sliders must have dedicated pointer and keyboard interaction');
assert.match(html, /wireParametricEqControls\(id\)/,
  'PARA.EQ artwork controls must be wired in the effect detail view');
assert.match(html, /data-eq200-foot/,
  'EQ-200 ON/OFF footswitch must remain interactive');
assert.match(html, /\.eq200-art\{position:relative;width:min\(100%,520px\);aspect-ratio:583\/795/,
  'EQ-200 must occupy the same pedal width while preserving the actual body proportions');
assert.match(html, /\.eq200-art>img\{[^}]*object-fit:cover;object-position:center center/,
  'EQ-200 source margins must be cropped without stretching the pedal');
assert.match(html, /\.eq200-slider\{position:absolute;top:13\.1%;height:23\.4%;width:5\.2%/,
  'EQ-200 interactive faders must align to the tracks in the cursor-free image');
assert.match(html, /\.eq200-slider \.eq200-thumb\{[^}]*height:16%/,
  'EQ-200 must render one movable physical-style slider cap per mapped parameter');
// Coordenadas medidas no print atualizado de 20/12/2026 às 11:36, relativas ao quadro completo do EQ-200.
assert.match(html, /\.eq200-led\{position:absolute;left:11\.1%;top:75\.9%;width:18\.5%;height:1\.7%/,
  'EQ-200 ON/OFF indicator must align with the red luminous strip directly above the left footswitch in the latest uploaded screenshot');
assert.match(html, /\.eq200-led\.is-on\{background:linear-gradient/,
  'EQ-200 red ON/OFF strip must visibly distinguish the enabled state');
assert.match(html, /c\.name==='PARA\.EQ'\?parametricEqHtml\(id,knobs,on\)/,
  'PARA.EQ must render its dedicated control surface, not the generic stomp panel');
assert.match(html, /'TONE MODIFY':\['FAT','PRESENCE','MILD','TIGHT','ENHANCE','RESO 1','RESO 2','RESO 3'\]/,
  'TONE MODIFY must expose all eight GT-1 tone-shaping modes');
assert.match(html, /fam==='Compressor'\|\|fam==='Limiter'\|\|fam==='ToneModify'/,
  'TONE MODIFY mode selector must map to its own GT-1 Type parameter');
assert.match(html, /function toneModifyHtml\(id,c,knobs,on\)/,
  'TONE MODIFY must render its dedicated reference-plus-controls panel');
assert.match(html, /return artPreviewHtml\(id,c\)\+panel/,
  'TONE MODIFY must retain the approved BOSS GT-100 reference and place functional controls beneath it');
assert.match(html, /"LOW","HIGH","RESONANCE","LEVEL"/,
  'TONE MODIFY must preserve its four mapped tone controls');
assert.match(html, /toneModify\?toneModifyHtml\(id,c,knobs,on\)/,
  'TONE MODIFY must not fall back to the generic stomp panel');
assert.match(html, /'GUITAR SIM':\['S → H','H → S','H → HALF TN','S → HOLLOW','H → HOLLOW','S → AC','H → AC','PIEZO → AC'\]/,
  'GUITAR SIM must expose the eight official GT-1 simulator types');
assert.match(html, /fam==='Compressor'\|\|fam==='Limiter'\|\|fam==='ToneModify'\|\|fam==='GuitarSim'/,
  'GUITAR SIM type selection must map to its own GT-1 Type parameter');
assert.match(html, /function guitarSimHtml\(id,c,knobs,on\)/,
  'GUITAR SIM must render its dedicated reference-plus-controls panel');
assert.match(html, /return artPreviewHtml\(id,c\)\+panel/,
  'GUITAR SIM must retain the approved BOSS GT-100 reference and place functional controls beneath it');
assert.match(html, /guitarSim\?guitarSimHtml\(id,c,knobs,on\)/,
  'GUITAR SIM must not fall back to the generic stomp panel');

assert.match(html, /function acGuitarSimHtml\(id,c,knobs,on\)/,
  'AC.GTR SIM must render its dedicated reference-plus-controls panel');
assert.match(html, /acGuitarSim\?acGuitarSimHtml\(id,c,knobs,on\)/,
  'AC.GTR SIM must not fall back to the generic stomp panel');
assert.match(html, /toneModify\|\|guitarSim\|\|acGuitarSim\|\|acProcessor\|\|tWah\|\|slowGear\|\|octave\|\|pitchShifter\|\|harmonist\|\|overtone\|\|feedbacker\?'':artFile/,
  'AC.GTR SIM must suppress the outer generic artwork preview because its dedicated renderer already includes the reference image');
assert.match(html, /"ACGuitarSim":\{"len":5,"p":\{"Body":\[1,1,100\],"Low":\[2,1,100\],"High":\[0,1,100\],"Level":\[4,1,100\]\}\}/,
  'AC.GTR SIM must preserve the GT-1 parameter addresses for BODY, LOW, HIGH and LEVEL');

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


assert.match(html, /'BOSS AC-3':\{knobs:\[\[19\.06,17\.07,53,19\.06,17\.07\],\[40\.21,17\.07,55,40\.21,17\.07\],\[61\.54,17\.07,54,61\.54,17\.07\],\[82\.69,17\.20,49\.5,82\.69,17\.20\]\],led:\[50\.0,6\.5\],foot:\[50,85\]/,
  'AC.PROC must use the original BOSS AC-3 control geometry');
assert.match(html, /\[82\.69,17\.20,49\.5,82\.69,17\.20\]/,
  'AC.PROC MODE must keep its individual circular crop dimensions');
assert.match(html, /if\(foot&&\(ref==='BOSS AW-3'\|\|ref==='BOSS SG-1'\)\)/,
  'SLOW GEAR footswitch hit area must be restricted to the black BOSS logo plate, not the whole lower pedal');
assert.match(html, /'BOSS SG-1':\{knobs:\[\[28\.5,12\.8,80,28\.5,12\.8\],\[71\.5,12\.8,80,71\.5,12\.8\]\],led:\[50\.0,6\.1\],foot:\[50,77\]/,
  'SLOW GEAR must use the measured two-knob, LED and BOSS footswitch geometry from the SG-1 artwork');
assert.match(html, /'BOSS PS-5':\{knobs:\[\[60\.5,17\.1,58\]\],unmapped:\[\[18\.3,17\.1,58\],\[39\.5,17\.1,58\],\[81\.5,17\.1,58\]\],led:\[50\.0,6\.3\],foot:\[50,76\]/,
  'PITCH SHIFTER must use measured PS-5 PITCH, unavailable controls and CHECK LED positions');
assert.ok(html.indexOf("const pitchShifter=id==='FX1'&&c.name==='PITCH SHIFTER'") < html.indexOf('const artLayoutRef=feedbacker?'),
  'PITCH SHIFTER selector must be initialized before its first use during pedal rendering');
assert.match(html, /'BOSS PS-6':\{knobs:\[\[18\.8,17\.6,45\],\[39\.25,17\.6,45\],\[60\.25,17\.6,45\],\[81\.1,17\.6,45\]\],unmapped:\[\[18\.8,17\.6,45\],\[81\.1,17\.6,45\]\],led:\[50,6\.8\],foot:\[50,76\]/,
  'HARMONIST must use PS-6 physical control, LED and BOSS footswitch geometry');
assert.match(html, /'BOSS PS-6':\{knobs:\[\[18\.8,17\.6,45\],\[39\.25,17\.6,45\],\[60\.25,17\.6,45\],\[81\.1,17\.6,45\]\]/,
  'PS-6 SHIFT and KEY rotor centers must match the original artwork individually');
assert.doesNotMatch(html, /left:15\.2%;top:18\.3%|left:85\.2%;top:18\.3%/,
  'PS-6 unavailable-knob markers must use calibrated alpha-bound coordinates, not stage percentages');
assert.match(html, /function harmonistHtml\(id,c,on\)/,
  'HARMONIST must use a dedicated PS-6 renderer');
assert.match(html, /pedalArtHtml\(id,c,\['BALANCE','HARMONY','KEY','MODE'\],on,'boss ps6_nobg\.png','BOSS PS-6'\)/,
  'PS-6 artwork must preserve physical knob order');
assert.match(html, /data-art-knob="BALANCE" data-art-disabled="1"/,
  'PS-6 BALANCE must be visibly unavailable and non-interactive');
assert.match(html, /data-art-knob="MODE" data-art-disabled="1"/,
  'PS-6 MODE must be visibly unavailable and non-interactive');
assert.match(html, /"knobs":\["HARMONY","KEY","PRE-DELAY","E\.LEVEL","FEEDBACK","D\.LEVEL"\]/,
  'GT-1 Harmonist must expose all mapped parameters including Master Key');
assert.match(html, /fam==='Harmonist'\?Object\.assign\(\{\},al,\{KEY:\['Master Key'\]\}\)/,
  'HARMONIST KEY control must map to GT-1 Master Key without changing other effects');
assert.match(html, /if\(foot&&ref==='BOSS PS-6'\)[\s\S]*?foot\.style\.width='82%'[\s\S]*?foot\.style\.height='30%'/,
  'PS-6 footswitch hit area must stay within the black BOSS logo plate');
assert.match(html, /function pitchShifterHtml\(id,c,on\)/,
  'PITCH SHIFTER must use a dedicated PS-5 renderer');
assert.match(html, /pedalArtHtml\(id,c,\['PITCH'\],on,'Boss ps5\.png','BOSS PS-5'\)/,
  'Only the physical PS-5 PITCH selector maps directly to GT-1 PITCH');
assert.match(html, /\['FINE','PRE-DELAY','E\.LEVEL','FEEDBACK','D\.LEVEL'\]/,
  'Remaining GT-1 pitch-shifter parameters must be available in the auxiliary panel');
assert.match(html, /if\(foot&&ref==='BOSS PS-5'\)[\s\S]*?foot\.style\.width='82%'[\s\S]*?foot\.style\.height='30%'/,
  'PS-5 footswitch hit area must stay within the black BOSS logo plate');
assert.match(html, /'BOSS OC-3':\{knobs:\[\[14\.9,16\.5,60\],\[36\.8,16\.5,60\],\[58\.7,16\.5,60\]\],unmapped:\[\[80\.6,16\.5,60\]\],led:\[47\.7,6\.3\],foot:\[50,77\]/,
  'OCTAVE must use calibrated OC-3 knob, unavailable MODE, LED and footswitch positions');
assert.match(html, /'BOSS MO-2':\{knobs:\[\[17\.6,17\.2,52\],\[38\.9,17\.2,52\],\[60\.4,17\.2,52\],\[81\.9,17\.2,52\]\],unmapped:\[\[17\.6,17\.2,52\],\[81\.9,17\.2,52\]\],led:\[49\.7,6\.5\],foot:\[50,81\]/,
  'OVERTONE must use calibrated MO-2 physical knobs, unavailable BALANCE/MODE, LED and footswitch geometry');
assert.match(html, /'BOSS FB-2':\{knobs:\[\[17\.8,17\.1,52\],\[39\.2,17\.1,52\],\[60\.8,17\.1,52\],\[82\.2,17\.1,52\]\],unmapped:\[\[17\.8,17\.1,52\],\[60\.8,17\.1,52\],\[82\.2,17\.1,52\]\],led:\[50\.1,6\.45\],foot:\[50,77\.2\]/,
  'FEEDBACKER must use calibrated FB-2 knob, LED and footswitch geometry');
assert.match(html, /function feedbackerHtml\(id,c,on\)/,
  'FEEDBACKER must render a dedicated BOSS FB-2 panel');
assert.match(html, /pedalArtHtml\(id,c,\['BOOST LEVEL','DEPTH','TONE','CHARACTER'\],on,'boss fb2_nobg\.png','BOSS FB-2'\)/,
  'FB-2 artwork must retain its four original physical control positions');
assert.match(html, /data-art-knob="BOOST LEVEL" data-art-disabled="1"[\s\S]*?data-art-knob="TONE" data-art-disabled="1"[\s\S]*?data-art-knob="CHARACTER" data-art-disabled="1"/,
  'BOOST LEVEL, TONE and CHARACTER must remain unavailable');
assert.match(html, /function setFeedbackerTrigger\(id,on\)[\s\S]*?ST\.val\[id\+'\:TRIGGER'\]=on\?100:0[\s\S]*?pushKnob\(id,'TRIGGER'\)/,
  'FEEDBACKER trigger must write the real GT-1 Trigger parameter');
assert.match(html, /function wireFeedbackerControls\(id\)[\s\S]*?pointerdown[\s\S]*?pointerup[\s\S]*?setFeedbackerTrigger\(id,true\)/,
  'Auxiliary trigger control must be momentary, active only while pressed');
assert.match(html, /if\(id==='FX1'&&cur\(id\)\.name==='FEEDBACKER'\)[\s\S]*?foot\.addEventListener\('pointerdown'[\s\S]*?foot\.addEventListener\('click'/,
  'FB-2 footswitch must engage momentary feedback and retain effect on/off click');
assert.match(html, /if\(foot&&ref==='BOSS FB-2'\)[\s\S]*?foot\.style\.width='84%'[\s\S]*?foot\.style\.height='30%'/,
  'FB-2 footswitch hit area must stay within the black BOSS logo plate');
assert.match(html, /function overToneHtml\(id,c,on\)/,
  'OVERTONE must render a dedicated BOSS MO-2 panel');
assert.match(html, /pedalArtHtml\(id,c,\['BALANCE','TONE','DETUNE','MODE'\],on,'boss mo2_nobg\.png','BOSS MO-2'\)/,
  'MO-2 artwork must preserve all four original physical control positions');
assert.match(html, /data-art-knob="BALANCE" data-art-disabled="1"[\s\S]*?data-art-knob="MODE" data-art-disabled="1"/,
  'MO-2 BALANCE and MODE must remain visibly unavailable and non-interactive');
assert.match(html, /\['LOWER','UPPER','D\.LEVEL'\]/,
  'GT-1 OVERTONE LOWER, UPPER and DIRECT LEVEL must be available in the auxiliary panel');
assert.match(html, /if\(foot&&ref==='BOSS MO-2'\)[\s\S]*?foot\.style\.width='78%'[\s\S]*?foot\.style\.height='30%'/,
  'MO-2 footswitch hit area must stay within the black BOSS logo plate');
assert.match(html, /function octaveHtml\(id,c,on\)/,
  'OCTAVE must render a dedicated BOSS OC-3 pedal');
assert.match(html, /pedalArtHtml\(id,c,\['DIRECT','-1 OCT','-2 OCT'\],on,'boss oc3_nobg\.png','BOSS OC-3'\)/,
  'OC-3 DIRECT, OCT1 and CONTROL in OCT2 mode must map to GT-1 Direct, -1 Oct and -2 Oct');
assert.match(html, /octave\?'boss oc3_nobg\.png'/,
  'OCTAVE must use the existing original BOSS OC-3 asset');
assert.match(html, /octave\?'BOSS OC-3'/,
  'OCTAVE must use its individual physical control geometry');
assert.match(html, /if\(foot&&ref==='BOSS OC-3'\)[\s\S]*?foot\.style\.width='78%'[\s\S]*?foot\.style\.height='30%'/,
  'OC-3 footswitch hit area must be limited to the black BOSS logo plate');
assert.match(html, /function slowGearHtml\(id,c,on\)/,
  'SLOW GEAR must render its own BOSS SG-1 panel');
assert.match(html, /pedalArtHtml\(id,c,\['SENS','RISE TIME'\],on,'boss sg1_nobg\.png','BOSS SG-1'\)/,
  'SG-1 SENS and ATTACK must map to GT-1 SENS and RISE TIME on the physical artwork');
assert.match(html, /knobHtml\(id,'LEVEL','#f4f5f6',48,'b'\)/,
  'GT-1 SLOW GEAR LEVEL must be a separate auxiliary control, not assigned to an SG-1 knob');
assert.match(html, /slowGear\?slowGearHtml\(id,c,on\)/,
  'SLOW GEAR must not fall back to the generic stomp renderer');
assert.match(html, /slowGear\?'boss sg1_nobg\.png'/,
  'SLOW GEAR must use the existing original BOSS SG-1 asset');
assert.match(html, /function acProcessorHtml\(id,c,knobs,on\)/,
  'AC.PROC must render the BOSS AC-3 artwork with a dedicated mapped control panel');
assert.match(html, /pedalArtHtml\(id,c,\['LEVEL','BASS','TREBLE','Type'\],on,'boss ac3_nobg\.png','BOSS AC-3'\)/,
  'AC-3 LEVEL, BODY and TOP controls must be assigned to GT-1 LEVEL, BASS and TREBLE respectively');
assert.match(html, /\['LEVEL','BASS','TREBLE','Type'\]/,
  'AC-3 MODE selector must rotate as the discrete GT-1 AC.PROC TYPE control');
assert.match(html, /fam==='Compressor'\|\|fam==='Limiter'\|\|fam==='ToneModify'\|\|fam==='GuitarSim'\|\|fam==='ACProcessor'/,
  'AC.PROC TYPE must be mapped to the GT-1 ACProcessor Type parameter');
assert.match(html, /acProcessor\?acProcessorHtml\(id,c,knobs,on\)/,
  'AC.PROC must not fall back to the generic stomp panel');
assert.match(html, /BODY do AC-3 foi associado a BASS como aproximação/,
  'AC.PROC must disclose that BODY-to-BASS is an approximate functional mapping');
assert.match(html, /ST\.val\[id\+':Type'\].*pushKnob\(id,'Type'\)/,
  'AC.PROC selector must write the exact case-sensitive GT-1 Type parameter key');

assert.match(html, /data-ac-type=/,
  'AC-3 MODE knob movement must synchronize the four GT-1 TYPE selection chips');
assert.match(html, /k==='Type'\?Math\.round\(Math\.max\(0,Math\.min\(100,next\)\)\*3\/100\)\*100\/3:next/,
  'AC-3 MODE knob must snap to the four discrete GT-1 TYPE values');


assert.match(html, /function tWahArtHtml\(id,c,knobs,on\)/,
  'T.WAH must use its dedicated BOSS AW-3 compact-pedal renderer');
const twahRenderer = html.slice(html.indexOf('function tWahArtHtml'), html.indexOf('function artPreviewHtml'));
assert.match(twahRenderer, /boss aw3_nobg\.png/,
  'T.WAH must use the original BOSS AW-3 artwork');
assert.doesNotMatch(twahRenderer, /expressionArtHtml|GENERIC_WAH_MOTION_ART|PEDAL POS/,
  'T.WAH must not reuse the moving Wah/FV expression-pedal renderer');
assert.match(html, /function wireTWahControls\(id\)/,
  'T.WAH must have isolated knob, mode and footswitch event handlers');
assert.match(html, /if\(id==='FX1'&&c\.name==='T\. WAH'\)wireTWahControls\(id\)/,
  'only the FX1 T.WAH detail view may activate the dedicated T.WAH controls');
assert.match(html, /m\.Mode=\{lin:lin0\+tw\.Mode\[0\][^;]+;m\.Polarity=\{lin:lin0\+tw\.Polarity\[0\]/,
  'T.WAH MODE must write the actual GT-1 Mode and Polarity parameters');
assert.match(html, /data-art-knob="FREQ"/,
  'AW-3 MANUAL must control GT-1 FREQ through its calibrated artwork position');
assert.match(html, /data-art-knob="SENS"/,
  'AW-3 SENS must control GT-1 SENS through its calibrated artwork position');
assert.match(html, /'BOSS AW-3':\{knobs:\[\[39\.26,17\.38,57,39\.26,17\.38\],\[60\.57,17\.38,57,60\.57,17\.38\],\[81\.54,17\.38,57,81\.54,17\.38\]\],unmapped:\[\[17\.95,17\.38,57\]\],led:\[49\.83,6\.40\]/,
  'AW-3 must use individually measured MANUAL, SENS and MODE crop centers, a separate DECAY marker and the exact LED center');
assert.match(html, /function layoutPedalArt\(img\)[\s\S]*?ref==='BOSS AW-3'[\s\S]*?width='84%'[\s\S]*?height='31%'/,
  'AW-3 footswitch hit area must match the black BOSS logo pad, not the lower pedal edge');
assert.match(html, /data-art-value=\"'\+\(mode\*50\)\+'\"/,
  'AW-3 MODE rotor must show three discrete positions independently of the GT-1 binary Mode byte');
assert.match(html, /el\.dataset\.artValue===undefined\?val\(stage\.dataset\.pedalId\|\|''\,el\.dataset\.artKnob\):Number\(el\.dataset\.artValue\)/,
  'rotor renderer must support the AW-3 discrete visual MODE position');
assert.match(html, /const extras=\['PEAK','LEVEL'\]/,
  'GT-1 PEAK and LEVEL must remain additional controls, not be mapped to AW-3 DECAY');
assert.match(html, /unmapped:\[\[17\.95,17\.38,57\]\]/,
  'AW-3 DECAY must be visibly marked unavailable at its own original knob position');
assert.match(html, /modeNames=\['UP','DOWN','SHARP'\]/,
  'T.WAH mode selector must expose only the supported UP, DOWN and SHARP modes');
assert.match(html, /HUMANIZER não existe como modo nativo/,
  'the UI must disclose that AW-3 HUMANIZER is not a native GT-1 T.WAH mode');
assert.match(html, /TEMPO também não é reproduzido pelo T.WAH/,
  'the UI must not misrepresent WAVE PEDAL as native AW-3 TEMPO equivalence');
assert.match(html, /\.twah-device\{[^}]*aspect-ratio:800\/1184/,
  'AW-3 artwork must preserve its original aspect ratio');
assert.doesNotMatch(twahRenderer, /wireWahArt|wireExpressionArt|expression-art/,
  'T.WAH must not invoke shared Wah/FV movement or event wiring');



assert.match(html, /setTWahMode\(id,index\)/,
  'T.WAH mode updates must use the owning pedal id, not ambient selection state');
assert.ok(html.includes("stage.parentElement.querySelectorAll('[data-twah-mode-choice]')"),
  'auxiliary UP, DOWN and SHARP buttons must be wired outside the artwork container');
assert.ok(html.includes("data-art-ref=\"BOSS AW-3\""),
  'T.WAH must use the shared source-normalized art layout without altering Wah/FV');
assert.ok(html.includes("ref==='BOSS AW-3'"),
  'the AW-3-specific footswitch region must remain isolated from other BOSS pedals');

