import * as THREE from 'three';

export const MISSIONS=[
 {code:'SV-001',name:'THE LAST WITNESS',chapter:'DUSK PROTOCOL',sector:'01-A',copy:'A courier has entered the old quarter. Identify the individual carrying the classified package. Avoid civilian exposure. One opportunity.',objective:'Identify the courier in the plaza',clues:['AMBER FIELD JACKET','CYAN DOCUMENT CASE','RIGHT-HAND WRIST BAND'],wind:2.4,range:84},
 {code:'SV-002',name:'GLASS HORIZON',chapter:'BROKEN SIGNAL',sector:'02-C',copy:'A second contact is moving through the market. The crowd is denser and the wind has shifted. Verify the visual profile before committing.',objective:'Identify the contact near the market',clues:['DARK OLIVE COAT','RED SHOULDER STRAP','STANDING NEAR THE WEST KIOSK'],wind:-3.1,range:112},
 {code:'SV-003',name:'NIGHT SHIFT',chapter:'BLACK CIRCUIT',sector:'03-F',copy:'A handoff is underway beneath the street lamps. Several people match partial descriptors. Patience and observation are critical.',objective:'Verify the courier at the crossing',clues:['CHARCOAL HOOD','SILVER CASE','MOVING EASTBOUND'],wind:4.6,range:136}
];

export class Game {
 constructor(world,ui){
  this.world=world;this.ui=ui;this.missionIndex=0;this.state='briefing';this.startTime=0;this.shots=0;this.score=0;this.onState=()=>{};
  this.mission=Missionsafe(MISSIONS[0]);
  this.projectile=null;this.projectileTime=0;this.projectileDuration=1.8;this.tracer=null;this.slow=false;this.lastTime=0;
 }
 loadMission(index){
  this.missionIndex=index%MISSIONS.length;this.mission={...MISSIONS[this.missionIndex]};this.world.wind=this.mission.wind;
  this.ui.renderMission(this.mission,this.missionIndex);
  this.resetWorld();
  this.state='briefing';this.onState(this.state);
 }
 resetWorld(){
  this.world.people.forEach(p=>{if(p.userData.target){p.visible=true;p.position.set(5.3,0,2.3)}});
  this.world.people.forEach(p=>{p.visible=true});
  if(this.tracer){this.world.scene.remove(this.tracer);this.tracer=null}
  this.projectile=null;this.shots=0;
 }
 deploy(){
  if(this.state!=='briefing')return;
  this.state='active';this.startTime=performance.now();this.onState(this.state);this.ui.showHud(this.mission);
 }
 isTargetAt(ndc){
  this.world.setAimFromPointer(ndc);
  const ray=this.world.raycaster;
  const candidates=this.world.people.filter(p=>p.visible);
  const hits=ray.intersectObjects(candidates,true);
  if(!hits.length)return null;
  let root=hits[0].object;
  while(root.parent&&!root.userData.target&&!root.userData.decoy)root=root.parent;
  return root;
 }
 fire(){
  if(this.state!=='active'||this.shots>0)return;
  this.shots=1;
  const hit=this.isTargetAt(this.world.aimPoint);
  const targetHit=hit?.userData.target===true;
  const hitCivilian=!!hit&&!targetHit;
  const targetPos=this.world.target.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,1.2,0));
  const end=hit?hit.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,1.1,0)):this.world.aimWorld.clone();
  // Ballistic curve: gravity and wind are visible as a curved tracer.
  const start=this.world.camera.position.clone().add(new THREE.Vector3(0,-.2,-1.8));
  const windDrift=this.mission.wind*.018;
  const control=start.clone().lerp(end,.53);control.y+=3.8;control.x+=windDrift*5;
  const curve=new THREE.QuadraticBezierCurve3(start,control,end);
  const points=curve.getPoints(80);
  const geometry=new THREE.BufferGeometry().setFromPoints(points);
  this.tracer=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:0xd8ff51,transparent:true,opacity:.9}));
  this.world.scene.add(this.tracer);
  this.projectile={curve,targetHit,hitCivilian,end,elapsed:0,start,control};
  this.projectileTime=0;this.state='firing';this.onState(this.state);this.ui.setShotStatus('PROJECTILE IN FLIGHT');
  this.world.people.forEach(p=>{if(p!==hit&&p!==this.world.target)p.userData.frozen=true});
 }
 update(dt){
  if(this.state!=='firing')return;
  this.projectileTime+=dt;
  const p=Math.min(this.projectileTime/this.projectileDuration,1);
  const point=this.projectile.curve.getPoint(p);
  this.world.camera.position.lerp(point.clone().add(new THREE.Vector3(0,1.1,5)),.045);
  this.world.camera.lookAt(this.projectile.end);
  if(p>=1){
    this.state='result';this.onState(this.state);
    const elapsed=Math.floor((performance.now()-this.startTime)/1000);
    const good=this.projectile.targetHit;
    this.ui.showResult({success:good,exposure:this.projectile.hitCivilian?'CIVILIAN':'NONE',elapsed,mission:this.mission});
    if(good)this.score+=1000;
  }
 }
 getElapsed(){return Math.max(0,Math.floor((performance.now()-this.startTime)/1000))}
}

function Missionsafe(m){return {...m}}
