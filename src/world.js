import * as THREE from 'three';

const mat=(color,roughness=1,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const box=(w,h,d,m)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);

export class World {
  constructor(renderer){
    this.renderer=renderer;
    this.scene=new THREE.Scene();
    this.scene.background=new THREE.Color(0x87969a);
    this.scene.fog=new THREE.FogExp2(0x87969a,.012);
    this.camera=new THREE.PerspectiveCamera(44,innerWidth/innerHeight,.1,260);
    this.camera.position.set(0,10,27);
    this.camera.lookAt(0,3,0);
    this.clock=new THREE.Clock();
    this.people=[];
    this.cars=[];
    this.particles=[];
    this.wind=2.4;
    this.target=null;
    this.aimPoint=new THREE.Vector2(0,0);
    this.aimWorld=new THREE.Vector3();
    this.raycaster=new THREE.Raycaster();
    this.pointerDown=false;
    this.zoom=0;
    this.pan=new THREE.Vector2();
    this.cameraBase=new THREE.Vector3(0,10,27);
    this.createLights();
    this.createGround();
    this.createArchitecture();
    this.createStreet();
    this.createProps();
    this.createCrowd();
    this.createAtmosphere();
    this.resize();
  }

  createLights(){
    this.scene.add(new THREE.HemisphereLight(0xc5d4d5,0x40413c,2.0));
    const sun=new THREE.DirectionalLight(0xffdfb2,3.2);sun.position.set(-18,30,16);sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-48;sun.shadow.camera.right=48;sun.shadow.camera.top=42;sun.shadow.camera.bottom=-42;sun.shadow.bias=-.0003;
    this.scene.add(sun);
    const fill=new THREE.DirectionalLight(0x8fb6c9,1.2);fill.position.set(24,12,-12);this.scene.add(fill);
    const glow=new THREE.PointLight(0xd89b58,65,38,2);glow.position.set(-9,7,2);this.scene.add(glow);
  }

  createGround(){
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mat(0x4e5650));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;this.scene.add(ground);
    const plaza=new THREE.Mesh(new THREE.PlaneGeometry(31,27),mat(0x777b70));plaza.rotation.x=-Math.PI/2;plaza.position.set(0,.005,0);plaza.receiveShadow=true;this.scene.add(plaza);
    const tile=mat(0x95978a),dark=mat(0x626b64);
    for(let x=-14;x<=14;x+=2)for(let z=-12;z<=12;z+=2){const o=new THREE.Mesh(new THREE.PlaneGeometry(1.93,1.93),((x+z)%4===0)?tile:dark);o.rotation.x=-Math.PI/2;o.position.set(x,.012,z);this.scene.add(o)}
    for(let i=0;i<6;i++){const line=new THREE.Mesh(new THREE.BoxGeometry(30,.012,.035),mat(0xbbb7a2));line.position.set(0,.025,-10+i*4);this.scene.add(line)}
  }

  createBuilding(x,z,w,h,d,color,seed=0){
    const g=new THREE.Group();g.position.set(x,0,z);
    const body=box(w,h,d,mat(color));body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
    const roof=box(w+0.5,.35,d+.5,mat(0x353e3b));roof.position.y=h+.12;g.add(roof);
    const windowMat=mat(0xb9a989,.35,.2),dark=mat(0x29383b);
    const cols=Math.max(2,Math.floor(w/2.4)),rows=Math.max(2,Math.floor(h/2.6));
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const wx=-w/2+.9+c*(w-1.8)/(cols-1||1),wy=1.6+r*2.3;
      if(wy>h-1)continue;
      const win=box(.78,1.15,.06,(Math.sin(seed+c*4+r*8)>-.25)?windowMat:dark);win.position.set(wx,wy,d/2+.035);g.add(win);
      const sill=box(.9,.09,.14,mat(0x555a50));sill.position.set(wx,wy-.63,d/2+.07);g.add(sill);
    }
    const door=box(1.25,2.4,.09,mat(0x292e2a));door.position.set(0,1.2,d/2+.06);g.add(door);
    const sign=box(w*.58,.55,.13,mat(seed%2?0x8d4b2d:0x485c55));sign.position.set(0,h*.65,d/2+.1);g.add(sign);
    this.scene.add(g);return g;
  }

  createArchitecture(){
    const blocks=[
      [-22,-18,13,22,9,0x8a7967],[-5,-21,14,29,10,0x74766d],[16,-19,16,24,10,0x8e8878],
      [-25,9,12,17,9,0x7d6d5e],[25,11,13,20,10,0x7e8278],[-12,22,17,18,9,0x8a7969],[10,23,17,20,10,0x77786f]
    ];
    blocks.forEach((b,i)=>this.createBuilding(...b,i+1));
    // Distant skyline silhouettes
    for(let i=0;i<30;i++){const x=-65+i*4.5,h=12+(Math.sin(i*5.2)*.5+.5)*27;const b=box(3.5,h,4,mat(i%2?0x697579:0x626d70));b.position.set(x,h/2,-58-Math.random()*9);this.scene.add(b)}
  }

  createStreet(){
    const road=box(14,.08,88,mat(0x30383a));road.position.set(0,.02,0);road.receiveShadow=true;this.scene.add(road);
    const sidewalkMat=mat(0x9b9585);
    for(const x of [-8.2,8.2]){const walk=box(2.2,.22,86,sidewalkMat);walk.position.set(x,.1,0);this.scene.add(walk)}
    for(let z=-39;z<40;z+=7){const stripe=box(.25,.025,3,mat(0xd4cbb0));stripe.position.set(0,.07,z);this.scene.add(stripe)}
    const lampMat=mat(0x202729,.45,.65),lampLight=mat(0xffd99a,.25);
    for(const z of [-29,-15,0,15,29])for(const x of [-10,10]){
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.15,6,8),lampMat);pole.position.set(x,3,z);this.scene.add(pole);
      const arm=box(1.25,.12,.12,lampMat);arm.position.set(x+(x<0?.5:-.5),5.8,z);this.scene.add(arm);
      const bulb=new THREE.Mesh(new THREE.BoxGeometry(.65,.12,.3),lampLight);bulb.position.copy(arm.position).add(new THREE.Vector3(x<0?.3:-.3,-.13,0));this.scene.add(bulb);
      const light=new THREE.PointLight(0xffd4a1,13,13);light.position.set(x,5.4,z);this.scene.add(light);
    }
  }

  createTree(x,z,scale=1){
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,2.1,7),mat(0x594637));trunk.position.y=1.05;g.add(trunk);
    for(let i=0;i<4;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05-i*.12,1),mat([0x53644c,0x68734e,0x485c4b][i%3]));crown.position.set((Math.random()-.5)*.5,2.2+i*.35,(Math.random()-.5)*.4);crown.scale.set(1,.92,1);crown.castShadow=true;g.add(crown)}
    this.scene.add(g);
  }

  createProps(){
    for(const z of [-13,0,13]){this.createTree(-12,z,1.1);this.createTree(12,z,.9)}
    const benchMat=mat(0x59483a),metal=mat(0x343c3d,.5,.6);
    for(const [x,z] of [[-5,-8],[5,8],[-5,9],[5,-8]]){
      const seat=box(2.4,.16,.65,benchMat);seat.position.set(x,.65,z);this.scene.add(seat);
      for(const dx of [-.9,.9]){const leg=box(.12,.65,.55,metal);leg.position.set(x+dx,.32,z);this.scene.add(leg)}
      const back=box(2.4,.8,.13,benchMat);back.position.set(x,1.05,z-.25);this.scene.add(back);
    }
    // market umbrellas + kiosks
    for(const [x,z,c] of [[-9,-5,0xa95f3f],[9,5,0x536d69]]){
      const kiosk=box(2.4,2.4,1.7,mat(0x777367));kiosk.position.set(x,1.2,z);this.scene.add(kiosk);
      const canopy=new THREE.Mesh(new THREE.ConeGeometry(2,1,4),mat(c));canopy.position.set(x,2.9,z);canopy.rotation.y=Math.PI/4;this.scene.add(canopy);
      const counter=box(2.5,.25,.5,mat(0x4d4439));counter.position.set(x,1.1,z+.9);this.scene.add(counter);
    }
    // bollards
    for(let z=-12;z<=12;z+=3)for(const x of [-7.2,7.2]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.8,8),mat(0x333c3d));p.position.set(x,.4,z);this.scene.add(p)}
  }

  makePerson({x,z,coat=0x53666c,bag=0x353b3b,target=false,phase=0}){
    const g=new THREE.Group();g.position.set(x,0,z);
    const skin=mat(0xb88969),clothes=mat(coat),pants=mat(0x303639),shoes=mat(0x171c1f),hair=mat(0x292622);
    const torso= new THREE.Mesh(new THREE.CapsuleGeometry(.34,.76,4,7),clothes);torso.position.y=1.25;torso.castShadow=true;g.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),skin);head.position.y=2.03;g.add(head);
    const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.245,8,6,0,Math.PI*2,0,Math.PI*.55),hair);hairCap.position.y=2.11;g.add(hairCap);
    for(const side of [-1,1]){
      const legPivot=new THREE.Group();legPivot.position.set(side*.17,.65,0);
      const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.5,3,6),pants);leg.position.y=-.18;legPivot.add(leg);g.add(legPivot);
      const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,3,6),clothes);arm.position.set(side*.42,1.35,0);arm.rotation.z=side*.12;g.add(arm);
    }
    const foot=box(.25,.14,.42,shoes);foot.position.set(0,.08,.06);g.add(foot);
    if(bag){const backpack=box(.48,.58,.2,mat(bag));backpack.position.set(0,1.35,-.34);g.add(backpack)}
    if(target){
      const band=new THREE.Mesh(new THREE.TorusGeometry(.16,.045,5,12),mat(0x283f39));band.position.set(.37,1.42,.03);band.rotation.y=Math.PI/2;g.add(band);
      const caseGroup=new THREE.Group();const c=box(.48,.48,.25,mat(0x17b8bb,.6,.15));c.position.y=0;caseGroup.add(c);caseGroup.position.set(.5,.86,.22);g.add(caseGroup);this.targetCase=caseGroup;
    }
    g.userData={phase,speed:.5+Math.random()*.35,originX:x,originZ:z,walk:Math.random()*Math.PI*2,target};
    this.scene.add(g);this.people.push(g);return g;
  }

  createCrowd(){
    const coats=[0x5d6260,0x8b7760,0x394f55,0x6d6e65,0x525a53,0x8b8a7b,0x343d43,0x987b5e];
    for(let i=0;i<26;i++){
      const x=-11+Math.random()*22,z=-10+Math.random()*20;
      if(Math.abs(x)<2.2&&Math.abs(z)<3)continue;
      this.makePerson({x,z,coat:coats[i%coats.length],bag:i%3===0?0x303938:null,phase:Math.random()*8});
    }
    this.target=this.makePerson({x:5.3,z:2.3,coat:0xb97932,bag:0x34474a,target:true,phase:1});
    this.target.userData.originX=5.3;this.target.userData.originZ=2.3;
    // target begins on a subtle patrol route
    this.target.userData.route=[new THREE.Vector3(5.3,0,2.3),new THREE.Vector3(3.8,0,-1.8),new THREE.Vector3(7,0,-4.2),new THREE.Vector3(5.3,0,2.3)];
    const civilian=this.makePerson({x:2.5,z:3.5,coat:0xb97932,bag:0x303b42,phase:3});
    civilian.userData.decoy=true;
  }

  createAtmosphere(){
    const count=420,positions=new Float32Array(count*3);
    for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*70;positions[i*3+1]=Math.random()*18;positions[i*3+2]=(Math.random()-.5)*65}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const points=new THREE.Points(geo,new THREE.PointsMaterial({color:0xd9d0b5,size:.045,transparent:true,opacity:.35}));this.scene.add(points);this.dust=points;
  }

  update(dt){
    const t=this.clock.elapsedTime;
    for(const p of this.people){
      const u=p.userData;
      u.walk+=dt*u.speed*3;
      p.position.y=Math.abs(Math.sin(u.walk))*.035;
      if(u.route){
        const route=u.route;const index=Math.floor(t*.08)% (route.length-1),f=(t*.08)%1;
        p.position.lerpVectors(route[index],route[index+1],f);
        p.rotation.y=Math.atan2(route[index+1].x-route[index].x,route[index+1].z-route[index].z);
      }else if(!u.target&&!u.decoy){
        p.position.x=u.originX+Math.sin(t*.16+u.phase)*.38;
        p.position.z=u.originZ+Math.cos(t*.12+u.phase)*.3;
      }
    }
    this.dust.position.x=Math.sin(t*.08)*2;
    const desired=this.cameraBase.clone();desired.x+=this.pan.x;desired.y+=this.pan.y;desired.z-=this.zoom*13;
    this.camera.position.lerp(desired,1-Math.exp(-dt*4));
    this.camera.lookAt(this.pan.x*.35,3+this.pan.y*.25,0);
    if(this.targetCase)this.targetCase.rotation.y=Math.sin(t*2)*.1;
  }

  setAimFromPointer(ndc){this.aimPoint.copy(ndc);this.raycaster.setFromCamera(ndc,this.camera);const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-1.2);this.raycaster.ray.intersectPlane(plane,this.aimWorld)}
  resize(){const w=innerWidth,h=innerHeight;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h);this.renderer.setPixelRatio(Math.min(devicePixelRatio,2))}
}