(function(global){
'use strict';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function knobRotation(value,min=0,max=100,bakedDeg=0){
 const range=Number(max)-Number(min);
 const fraction=range===0?0:clamp((Number(value)-Number(min))/range,0,1);
 return -135+270*fraction-(Number(bakedDeg)||0);
}
function normalizeAngleDelta(previous,current){
 let delta=(Number(current)-Number(previous))%(Math.PI*2);
 if(delta<=-Math.PI)delta+=Math.PI*2;
 if(delta>Math.PI)delta-=Math.PI*2;
 return delta;
}
function knobPrecision(distance,radius){
 const d=Math.max(0,Number(distance)||0),r=Math.max(0,Number(radius)||0);
 if(!r||d<.3*r)return 0;
 return Math.max(.25,Math.min(1,(2*r)/d));
}
function mapKnobsToParameters(knobs,parameters){
 const unused=new Set(parameters.map((_,i)=>i)),mapped=knobs.map(()=>null);
 const test=(pattern,name)=>{
  if(!pattern)return false;
  try{return new RegExp(pattern,'i').test(String(name||''))}catch(_){return false}
 };
 knobs.forEach((knob,ki)=>{
  if(!knob.match)return;
  const pi=parameters.findIndex((p,i)=>unused.has(i)&&test(knob.match,p.name));
  if(pi>=0){mapped[ki]=pi;unused.delete(pi)}
 });
 knobs.forEach((knob,ki)=>{
  if(mapped[ki]!==null||knob.strict===true)return;
  const pi=parameters.findIndex((_,i)=>unused.has(i));
  if(pi>=0){mapped[ki]=pi;unused.delete(pi)}
 });
 return {mapped,unmatchedParameters:[...unused]};
}
function normalizeCalibration(config,imageName){
 const source=config||{};
 return Object.assign({},source,{
  version:source.version===undefined?1:source.version,
  image:source.image||imageName||'',
  knobs:Array.isArray(source.knobs)?source.knobs.map(k=>Object.assign({},k,{bakedDeg:k.bakedDeg===undefined?(k.baked===undefined?0:k.baked):k.bakedDeg})):source.knobs
 });
}
function validateCalibration(config,imageName){
 if(!config||(config.version!==undefined&&config.version!==1)||!Array.isArray(config.knobs))return {ok:false,error:'Formato de calibração inválido'};
 if(config.image&&imageName&&config.image!==imageName)return {ok:false,error:'A calibração pertence a outra imagem'};
 for(const [i,k] of config.knobs.entries()){
  if(!k||typeof k!=='object'||Array.isArray(k))return {ok:false,error:'Knob '+i+': configuração inválida'};
  for(const key of ['cx','cy','r'])if(!Number.isFinite(Number(k[key])))return {ok:false,error:'Knob '+i+': '+key+' inválido'};
  if(k.cx<0||k.cx>1||k.cy<0||k.cy>1||k.r<=0||k.r>0.5)return {ok:false,error:'Knob '+i+': coordenadas fora do intervalo'};
  for(const key of ['srcCx','srcCy'])if(k[key]!==undefined&&(!Number.isFinite(Number(k[key]))||Number(k[key])<0||Number(k[key])>1))return {ok:false,error:'Knob '+i+': '+key+' inválido'};
  if(k.srcR!==undefined&&(!Number.isFinite(Number(k.srcR))||Number(k.srcR)<=0||Number(k.srcR)>.5))return {ok:false,error:'Knob '+i+': srcR inválido'};
  if(k.bakedDeg!==undefined&&!Number.isFinite(Number(k.bakedDeg)))return {ok:false,error:'Knob '+i+': bakedDeg inválido'};
  if(k.match!==undefined&&typeof k.match!=='string')return {ok:false,error:'Knob '+i+': match inválido'};
 }
 if(config.leds!==undefined&&!Array.isArray(config.leds))return {ok:false,error:'Lista de LEDs inválida'};
 for(const [i,led] of (config.leds||[]).entries()){
  if(!led||typeof led!=='object'||Array.isArray(led))return {ok:false,error:'LED '+i+': configuração inválida'};
  for(const key of ['cx','cy','r'])if(!Number.isFinite(Number(led[key])))return {ok:false,error:'LED '+i+': '+key+' inválido'};
  if(led.cx<0||led.cx>1||led.cy<0||led.cy>1||led.r<=0||led.r>.5)return {ok:false,error:'LED '+i+': coordenadas fora do intervalo'};
  if(led.color!==undefined&&(typeof led.color!=='string'||!/^#[0-9a-f]{3,8}$/i.test(led.color)))return {ok:false,error:'LED '+i+': cor inválida'};
  for(const key of ['follows','draw'])if(led[key]!==undefined&&typeof led[key]!=='boolean')return {ok:false,error:'LED '+i+': '+key+' inválido'};
 }
 if(config.toggle!==undefined){const t=config.toggle;if(!t||typeof t!=='object'||Array.isArray(t)||!['x','y','w','h'].every(k=>Number.isFinite(Number(t[k])))||t.x<0||t.y<0||t.w<=0||t.h<=0||t.x+t.w>1||t.y+t.h>1)return {ok:false,error:'Área do footswitch inválida'}}
 return {ok:true};
}
function createCircularGesture(radius){
 let previous=null;
 return {
  start(x,y,cx,cy){previous=Math.atan2(y-cy,x-cx);return previous},
  move(x,y,cx,cy,min,max,value){
   const dx=x-cx,dy=y-cy,distance=Math.hypot(dx,dy);
   if(distance<.3*radius){previous=Math.atan2(dy,dx);return value}
   const angle=Math.atan2(dy,dx),delta=previous===null?0:normalizeAngleDelta(previous,angle);
   previous=angle;
   const precision=knobPrecision(distance,radius);
   const span=max-min;
   return clamp(value+(delta/(270*Math.PI/180))*precision*span,min,max);
  },
  end(){previous=null}
 };
}
global.GT1KnobCalibration={clamp,knobRotation,normalizeAngleDelta,knobPrecision,mapKnobsToParameters,normalizeCalibration,validateCalibration,createCircularGesture};
})(typeof window!=='undefined'?window:globalThis);
