import * as THREE from "three";

const mount = document.getElementById("game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9df);
scene.fog = new THREE.Fog(0x9bc9df, 45, 125);

const camera = new THREE.PerspectiveCamera(58, innerWidth/innerHeight, 0.1, 220);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:"low-power"});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe8f5ff,0x697b45,2.0));
const sun = new THREE.DirectionalLight(0xfff1d1,2.0);
sun.position.set(-25,40,20); sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-45; sun.shadow.camera.right=45; sun.shadow.camera.top=45; sun.shadow.camera.bottom=-45;
scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const grassMat=mat(0x6f9b4d), soilMat=mat(0x8a6743), roadMat=mat(0xa58b68), woodMat=mat(0x805638), leafMat=mat(0x397b3e), leaf2=mat(0x5b9849);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),grassMat); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,rt,rb,h,material,x,y,z,segments=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}

// Jalan desa dan petak sawah
box(scene,5,.06,100,roadMat,0,.03,0);
for(let i=0;i<3;i++){
 const field=new THREE.Mesh(new THREE.BoxGeometry(17,.12,13),soilMat);
 field.position.set(-16,.02,-17+i*19); field.receiveShadow=true;scene.add(field);
 const water=new THREE.Mesh(new THREE.BoxGeometry(16.6,.035,12.6),mat(0x8bb8a0,.25));
 water.position.set(-16,.11,-17+i*19);scene.add(water);
 for(let r=0;r<7;r++)for(let c=0;c<12;c++){
  const rice=cylinder(scene,.035,.055,.42,mat(0x4c873b),-23.5+c*1.35,.32,-22+i*19+r*1.7,5);
  rice.rotation.z=(Math.random()-.5)*.18;
 }
}
// Rumah
const house=new THREE.Group();scene.add(house);house.position.set(7,0,3);
box(house,7,3.2,6,mat(0xe1c9a0),0,1.6,0);
const roof=new THREE.Mesh(new THREE.ConeGeometry(5.3,2.6,4),mat(0x8b4932));roof.position.set(0,4.4,0);roof.rotation.y=Math.PI/4;roof.scale.set(1,1,.85);roof.castShadow=true;house.add(roof);
box(house,1.2,2.1,.15,woodMat,0,1.05,3.08);
for(let x of [-2.2,2.2])box(house,1.1,1,.16,mat(0x7db4c7),x,2,3.08);

// Kandang terbuka
const barn=new THREE.Group();scene.add(barn);barn.position.set(8,0,-8);
for(let x of [-3,3])for(let z of [-2.5,2.5])box(barn,.22,3,.22,woodMat,x,1.5,z);
box(barn,7,.25,6,mat(0x70472e),0,3.1,0);
for(let x=-2.5;x<=2.5;x+=.5)box(barn,.08,.8,.12,woodMat,x,.7,2.5);
box(barn,6,.12,.12,woodMat,0,1.1,2.5);

// Pohon
function tree(x,z,s=1){const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.scale.setScalar(s);cylinder(g,.22,.35,2.5,woodMat,0,1.25,0,7);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,1),leafMat);crown.position.y=3;crown.castShadow=true;g.add(crown);const c2=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,1),leaf2);c2.position.set(.7,3.3,.3);g.add(c2)}
for(const p of [[-12,8,1.2],[-23,2,1.3],[17,12,1.2],[23,-5,1.4],[-7,-30,1.5],[14,-25,1.2],[30,18,1.3],[-30,-17,1.3]])tree(...p);

// Kebun sayur
const garden=new THREE.Group();scene.add(garden);garden.position.set(14,0,14);
box(garden,9,.15,7,soilMat,0,.08,0);
for(let r=0;r<3;r++)for(let c=0;c<7;c++){
 const stem=cylinder(garden,.04,.05,.55,mat(0x367d39),-3.2+c*1.05,.4,-2+r*2,5);
 const fruit=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),mat(r===0?0xc94335:0x78a944));fruit.position.set(-3.2+c*1.05,.65,-2+r*2);garden.add(fruit);
}

// Karakter petani semi-realistis berbentuk 3D
const player=new THREE.Group();scene.add(player);player.position.set(1,0,5);
const skin=mat(0xb87950), shirt=mat(0x356c9d), pants=mat(0x35404a), boots=mat(0x49382c), hair=mat(0x24201d), hatMat=mat(0xc9a45e);
const torso= new THREE.Group();player.add(torso);
const body= new THREE.Mesh(new THREE.CapsuleGeometry(.38,.72,5,9),shirt);body.position.y=1.35;body.castShadow=true;torso.add(body);
const neck=cylinder(torso,.12,.13,.18,skin,0,1.88,0,8);
const head=new THREE.Mesh(new THREE.SphereGeometry(.29,12,10),skin);head.position.set(0,2.12,0);head.castShadow=true;torso.add(head);
const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.3,12,8,0,Math.PI*2,0,Math.PI*.55),hair);hairCap.position.set(0,2.19,0);torso.add(hairCap);
const hat=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.07,12),hatMat);hat.position.y=2.42;torso.add(hat);
const armPivots=[],legPivots=[];
for(const side of [-1,1]){
 const arm=new THREE.Group();arm.position.set(side*.48,1.62,0);torso.add(arm);armPivots.push(arm);
 const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.42,4,7),shirt);upper.position.y=-.28;arm.add(upper);
 const hand=new THREE.Mesh(new THREE.SphereGeometry(.12,8,7),skin);hand.position.y=-.58;arm.add(hand);
 const leg=new THREE.Group();leg.position.set(side*.19,.92,0);player.add(leg);legPivots.push(leg);
 const trouser=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.55,4,7),pants);trouser.position.y=-.37;leg.add(trouser);
 const foot=box(leg,.25,.15,.42,boots,0,-.75,.09);
}

// Sapi
const cow=new THREE.Group();scene.add(cow);cow.position.set(10,0,-8);
const cowWhite=mat(0xe9e3d5), cowPatch=mat(0x34302b), hornMat=mat(0xd7c7a0), muzzle=mat(0xc58e83);
box(cow,1.45,.82,.72,cowWhite,0,.95,0);
box(cow,.56,.62,.58,cowWhite,0,1.45,.48);
box(cow,.59,.2,.12,cowPatch,-.16,1.12,-.35);
box(cow,.34,.15,.12,cowPatch,.4,1.12,.1);
box(cow,.4,.22,.13,muzzle,0,1.27,.78);
for(const s of [-1,1]){
 const ear=box(cow,.32,.12,.2,cowWhite,s*.38,1.58,.42);ear.rotation.z=s*.25;
 const horn=cylinder(cow,.025,.09,.28,hornMat,s*.2,1.86,.48,6);horn.rotation.z=s*.2;
 for(const z of [-.23,.25])cylinder(cow,.09,.12,.7,mat(0x514337),s*.48,.36,z,7);
}
const tail=box(cow,.09,.65,.09,cowWhite,0,1.1,-.48);tail.rotation.x=-.35;

const pasture=new THREE.Vector3(25,0,18), barnHome=new THREE.Vector3(8,0,-8);
const ring=new THREE.Mesh(new THREE.RingGeometry(5.8,6.2,48),mat(0x9acb62));ring.rotation.x=-Math.PI/2;ring.position.copy(pasture);ring.position.y=.08;scene.add(ring);
const pastureLabel=makeLabel("AREA RUMPUT",pasture.x,pasture.z);
function makeLabel(txt,x,z){const c=document.createElement("canvas");c.width=512;c.height=96;const ctx=c.getContext("2d");ctx.fillStyle="#27492c";ctx.font="bold 42px sans-serif";ctx.textAlign="center";ctx.fillText(txt,256,60);const t=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(8,1.5),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(x,4,z);m.rotation.x=-.2;scene.add(m);return m}

let moveX=0,moveY=0,isRunning=false,cowFollowing=false,cowGrazing=false,missionDone=false;
let level=1,xp=0,money=50000,camYaw=0,camPitch=.28,firstPerson=false;
const clock=new THREE.Clock();
const $=id=>document.getElementById(id);
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>$("toast").classList.remove("show"),2200)}
function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
function updateHud(){$("level").textContent=level;$("money").textContent="Rp"+money.toLocaleString("id-ID");$("xp").textContent=xp+" / 100"}
const missions=[
 ["Kenali lingkungan desa","Jelajahi area sekitar rumah dan kandang.",1,"jalan"],
 ["Temui sapi","Dekati sapi di dekat kandang.",1,"sapi"],
 ["Ajak sapi ke padang rumput","Dekati sapi lalu tekan INTERAKSI, kemudian tuntun ke area rumput.",1,"gembala"],
 ["Kembalikan sapi ke kandang","Dekati sapi dan tekan INTERAKSI lagi, lalu bawa ke kandang.",1,"kandang"],
 ["Kunjungi kebun sayur","Datangi kebun kecil di sebelah timur rumah.",1,"kebun"]
];
let missionIndex=0,missionStep=0;
function currentMission(){const m=missions[Math.min(missionIndex,missions.length-1)];$("missionLevel").textContent="LEVEL "+level;$("missionTitle").textContent=m[0];$("missionDesc").textContent=m[1];$("missionProgress").textContent=(missionStep?1:0)+" / 1 selesai";$("progressBar").style.width=(missionStep?100:0)+"%"}
function completeMission(){if(missionDone)return;missionDone=true;xp+=100;money+=5000;toast("Misi selesai! +100 XP • +Rp5.000");if(xp>=100){xp-=100;level=Math.min(100,level+1);toast("LEVEL NAIK! Sekarang Level "+level)}updateHud();missionIndex++;missionStep=0;missionDone=false;if(missionIndex>=missions.length){missionIndex=0;level=Math.min(100,level+1);toast("Siklus misi selesai! Level bertambah")}currentMission()}
function checkMission(){
 const type=missions[Math.min(missionIndex,missions.length-1)][3];
 if(type==="jalan"&&distance(player.position,new THREE.Vector3(0,0,0))>8)missionStep=1;
 if(type==="sapi"&&distance(player.position,cow.position)<3.2)missionStep=1;
 if(type==="gembala"&&distance(cow.position,pasture)<5.5){cowFollowing=false;cowGrazing=true;missionStep=1;}
 if(type==="kandang"&&distance(cow.position,barnHome)<3.5){cowFollowing=false;cowGrazing=false;missionStep=1;}
 if(type==="kebun"&&distance(player.position,garden.position)<5)missionStep=1;
 if(missionStep){currentMission();completeMission()}
}
currentMission();updateHud();

const forward=new THREE.Vector3(),right=new THREE.Vector3(),move=new THREE.Vector3();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 forward.set(Math.sin(camYaw),0,-Math.cos(camYaw));
 right.set(Math.cos(camYaw),0,Math.sin(camYaw));
 move.set(0,0,0).addScaledVector(forward,moveY).addScaledVector(right,moveX);
 if(move.lengthSq()>.01){
  move.normalize();const speed=isRunning?7:4;
  player.position.addScaledVector(move,speed*dt);
  player.rotation.y=Math.atan2(move.x,move.z);
  const swing=Math.sin(clock.elapsedTime*(isRunning?12:8))*.55;
  legPivots[0].rotation.x=swing;legPivots[1].rotation.x=-swing;
  armPivots[0].rotation.x=-swing*.7;armPivots[1].rotation.x=swing*.7;
 }else{legPivots.forEach(p=>p.rotation.x*=.75);armPivots.forEach(p=>p.rotation.x*=.75)}
 // Batasi area jelajah
 player.position.x=THREE.MathUtils.clamp(player.position.x,-55,55);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-55,55);
 if(cowFollowing){
  const toPlayer=new THREE.Vector3(player.position.x-cow.position.x,0,player.position.z-cow.position.z);
  const d=toPlayer.length();
  if(d>2.2){toPlayer.normalize();cow.position.addScaledVector(toPlayer,Math.min(4.2*dt,d-2.2));cow.rotation.y=Math.atan2(toPlayer.x,toPlayer.z)}
  cow.position.y=Math.abs(Math.sin(clock.elapsedTime*9))*.035;
 }else if(cowGrazing){cow.rotation.y+=Math.sin(clock.elapsedTime)*.0008}
 // Kamera
 const target=player.position.clone();target.y=firstPerson?2.05:1.5;
 if(firstPerson){
  camera.position.copy(target);
  const look=target.clone().add(new THREE.Vector3(Math.sin(camYaw),0,-Math.cos(camYaw)));
  camera.lookAt(look);
 }else{
  const horizontal=9*Math.cos(camPitch),vertical=9*Math.sin(camPitch);
  camera.position.set(target.x+Math.sin(camYaw)*horizontal,target.y+vertical,target.z+Math.cos(camYaw)*horizontal);
  camera.lookAt(target.x,target.y,target.z);
 }
 renderer.render(scene,camera);
 checkMission();
}
animate();

// Joystick: kiri/kanan dan atas/bawah konsisten dengan arah layar.
const stickArea=$("stickArea"),knob=$("stickKnob");let stickPointer=null;
function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=37,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}knob.style.transform=`translate(${dx}px,${dy}px)`;moveX=dx/max;moveY=-dy/max}
stickArea.addEventListener("pointerdown",e=>{e.preventDefault();stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});
stickArea.addEventListener("pointermove",e=>{if(e.pointerId===stickPointer)setStick(e)});
function resetStick(){stickPointer=null;moveX=0;moveY=0;knob.style.transform="translate(0,0)"}
stickArea.addEventListener("pointerup",resetStick);stickArea.addEventListener("pointercancel",resetStick);

// Drag layar untuk kamera, kecuali area joystick/tombol.
let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener("pointermove",e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;camYaw-=dx*.005;camPitch=THREE.MathUtils.clamp(camPitch+dy*.003,-.15,.85)});
renderer.domElement.addEventListener("pointerup",()=>dragging=false);renderer.domElement.addEventListener("pointercancel",()=>dragging=false);

$("cameraBtn").onclick=()=>{firstPerson=!firstPerson;$("cameraBtn").innerHTML=firstPerson?"👁️<span>ORANG 1</span>":"📷<span>KAMERA</span>";toast(firstPerson?"Kamera orang pertama":"Kamera orang ketiga")};
$("runBtn").onpointerdown=()=>isRunning=true;$("runBtn").onpointerup=()=>isRunning=false;$("runBtn").onpointercancel=()=>isRunning=false;
$("interactBtn").onclick=()=>{
 if(distance(player.position,cow.position)>5){toast("Dekati sapi terlebih dahulu!");return}
 if(cowFollowing){cowFollowing=false;toast("Sapi berhenti mengikuti.");}
 else{cowFollowing=true;cowGrazing=false;toast("Sapi mulai mengikuti kamu!");}
};
$("helpBtn").onclick=()=>$("helpPanel").style.display="block";
$("closeHelp").onclick=()=>$("helpPanel").style.display="none";
$("helpPanel").style.display="block";
window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});
