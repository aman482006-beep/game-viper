import * as THREE from 'three';
import {World} from './world.js';
import {Game,MISSIONS} from './game.js';
import {UI} from './ui.js';
import './style.css';

const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const world=new World(renderer),ui=new UI(),game=new Game(world,ui);
let pointer=new THREE.Vector2(0,0),dragging=false,lastPointer={x:0,y:0},lastTap=0,audioOn=false,audioCtx=null;
const raycaster=world.raycaster;
const clock=new THREE.Clock();

function setPointer(e){const r=canvas.getBoundingClientRect();pointer.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);world.setAimFromPointer(pointer)}
canvas.addEventListener('pointerdown',e=>{dragging=true;lastPointer={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);setPointer(e)});
canvas.addEventListener('pointermove',e=>{
 if(dragging&&game.state==='active'&&e.buttons===1){const dx=e.clientX-lastPointer.x,dy=e.clientY-lastPointer.y;world.pan.x=THREE.MathUtils.clamp(world.pan.x-dx*.018,-7,7);world.pan.y=THREE.MathUtils.clamp(world.pan.y+dy*.012,-2,5);lastPointer={x:e.clientX,y:e.clientY}}
 setPointer(e);
});
canvas.addEventListener('pointerup',()=>{dragging=false});
canvas.addEventListener('wheel',e=>{if(game.state==='active'){world.zoom=THREE.MathUtils.clamp(world.zoom+Math.sign(e.deltaY)*.09,0,1)}},{passive:true});
window.addEventListener('keydown',e=>{
 if(game.state==='active'){
  const k=e.key.toLowerCase();if(k==='a')world.pan.x=Math.min(7,world.pan.x+.6);if(k==='d')world.pan.x=Math.max(-7,world.pan.x-.6);
  if(k==='w')world.pan.y=Math.min(5,world.pan.y+.4);if(k==='s')world.pan.y=Math.max(-2,world.pan.y-.4);
  if(k===' ')game.fire();
 }
});
document.querySelector('#deployButton').addEventListener('click',()=>{game.deploy();ui.toast('OPERATION LIVE // IDENTIFY THE TARGET')});
document.querySelector('#fireButton').addEventListener('click',()=>game.fire());
document.querySelector('#nextMissionButton').addEventListener('click',()=>{game.loadMission(game.missionIndex+1);ui.showBriefing()});
document.querySelector('#replayButton').addEventListener('click',()=>{game.loadMission(game.missionIndex);ui.showBriefing()});
document.querySelector('#soundToggle').addEventListener('click',()=>{audioOn=!audioOn;document.querySelector('#soundToggle').innerHTML=(audioOn?'♫':'♪')+' <span>'+(audioOn?'SOUND ON':'SOUND OFF')+'</span>';if(audioOn&&!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)()}});
game.onState=s=>{if(s==='active')canvas.style.cursor='crosshair';else canvas.style.cursor='default'};

ui.renderMission(MISSIONS[0],0);
ui.hideLoading();

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 if(game.state!=='firing')world.update(dt);
 game.update(dt);
 renderer.render(world.scene,world.camera);
}
animate();
window.addEventListener('resize',()=>world.resize());
