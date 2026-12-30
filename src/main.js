import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";
import { CONFIG } from "./config.js";
import { SaveStore } from "./storage.js";
import { World } from "./world.js";
import { Enemy } from "./entities.js";
import { Controls } from "./controls.js";

const store=new SaveStore();
const $=id=>document.getElementById(id);
let world,controls,player,enemies=[],running=false,health=100,armor=50,ammo=30,reserve=120,kills=0,wave=1,lastShot=0,damageMultiplier=1;
let raycaster=new THREE.Raycaster(), toastTimer;
const weapon=()=>CONFIG.weapons.find(w=>w.id===store.data.selectedWeapon)||CONFIG.weapons[0];
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),1900);}
function renderCharacters(){
  $("characterCards").innerHTML=CONFIG.characters.map(c=>`<button class="character-card ${store.data.selectedCharacter===c.id?"selected":""}" data-char="${c.id}"><div class="avatar">${c.icon}</div><b>${c.name}</b><small>${c.role}<br>${c.perk}</small></button>`).join("");
  document.querySelectorAll("[data-char]").forEach(el=>el.onclick=()=>{store.data.selectedCharacter=el.dataset.char;store.schedule();renderCharacters();});
  $("menuCash").textContent=store.data.cash;
}
function renderShop(){
  $("shopCash").textContent=store.data.cash;
  $("shopItems").innerHTML=CONFIG.weapons.map(w=>`<div class="shop-item"><b>${w.name}</b><small>${w.detail}</small><div class="cash-line">${w.price===0?"مجاني":w.price+" ورقة نقدية"}</div><button data-buy="${w.id}">${store.data.ownedWeapons.includes(w.id)?"مملوك":w.id==="armor"?"شراء الدرع":"شراء"}</button></div>`).join("");
  document.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{const item=CONFIG.weapons.find(w=>w.id===b.dataset.buy);if(store.data.ownedWeapons.includes(item.id)){store.data.selectedWeapon=item.id;store.save();toast("تم اختيار "+item.name);}else if(store.buy(item)){if(item.id!=="armor")store.data.selectedWeapon=item.id;renderShop();renderCharacters();toast("تم الشراء بنجاح");}else toast("رصيدك غير كافٍ");});
}
function show(id){$(id).classList.remove("hidden")}function hide(id){$(id).classList.add("hidden")}
function updateHud(){
  $("health").textContent=Math.ceil(health);$("armor").textContent=Math.ceil(armor);$("ammo").textContent=`${ammo} / ${reserve}`;$("cash").textContent=store.data.cash;$("enemyCount").textContent="الأعداء: "+enemies.filter(e=>!e.dead).length;
}
function spawnWave(){
  const count=CONFIG.wave.initialEnemies+Math.min(7,wave-1)*2;
  for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,r=12+Math.random()*6;const p=new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r);enemies.push(new Enemy(world.scene,p,Math.min(2,Math.floor((wave-1)/2))));}
  $("missionText").textContent=`الموجة ${wave} · صمد واهزم الأعداء`;updateHud();
}
function startGame(){
  hide("menu");hide("shop");hide("pause");show("game");
  if(!world){world=new World($("viewport"));player=new THREE.Vector3(0,0,15);controls=new Controls(world.camera,player,shoot,reload);}
  const c=CONFIG.characters.find(x=>x.id===store.data.selectedCharacter)||CONFIG.characters[0];
  health=c.health;armor=c.armor+(store.data.armorBonus||0);damageMultiplier=c.damage||1;ammo=weapon().ammo||30;reserve=weapon().ammo*4||120;kills=0;wave=1;enemies.forEach(e=>world.scene.remove(e.group));enemies=[];spawnWave();running=true;world.camera.position.set(player.x,1.65,player.z);requestAnimationFrame(loop);
}
function reload(){if(ammo===(weapon().ammo||30)||reserve<=0)return;const amount=Math.min((weapon().ammo||30)-ammo,reserve);ammo+=amount;reserve-=amount;updateHud();}
function shoot(){
  if(!running)return;const w=weapon(),now=performance.now();if(now-lastShot<(w.rate||CONFIG.player.fireRate)||ammo<=0){if(ammo<=0)toast("أعد التلقيم");return;}lastShot=now;ammo--;updateHud();
  raycaster.setFromCamera(new THREE.Vector2(0,0),world.camera);raycaster.far=55;
  const objects=[];enemies.filter(e=>!e.dead).forEach(e=>e.group.traverse(o=>{if(o.isMesh)objects.push(o)}));
  world.targets.forEach(o=>objects.push(o,...o.children));
  const hits=raycaster.intersectObjects(objects,true);
  if(hits.length){
    const hit=hits[0],enemy=hit.object.parent?.userData.enemy||hit.object.parent?.parent?.userData.enemy;
    if(enemy&&!enemy.dead){const dead=enemy.hit((w.damage||CONFIG.player.damage)*damageMultiplier);$("hitMarker").classList.add("show");setTimeout(()=>$("hitMarker").classList.remove("show"),100);if(dead){kills++;store.data.totalKills++;const reward=25+wave*5;store.addCash(reward);toast(`تم إسقاط العدو +${reward} ورقة نقدية`);updateHud();}}
    else if(hit.face){const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);world.addDamageMark(hit.point,normal);}
  }
  // Muzzle flash is a short-lived light attached to camera.
  const flash=new THREE.PointLight(0xffc36b,4,5);flash.position.set(.25,-.2,-.6);world.camera.add(flash);setTimeout(()=>{world.camera.remove(flash);flash.dispose?.();},55);
}
function takeDamage(amount){const absorbed=Math.min(armor,amount*.7);armor-=absorbed;health-=amount-absorbed;$("damageFlash").style.opacity=".22";setTimeout(()=>$("damageFlash").style.opacity="0",90);if(health<=0){health=0;running=false;store.data.bestWave=Math.max(store.data.bestWave,wave);store.save();toast("انتهت الجولة — حاول مرة أخرى");setTimeout(()=>{hide("game");show("menu");renderCharacters();},1400);}updateHud();}
let lastTime=0,spawnClock=0;
function loop(time){
  if(!running)return;const dt=Math.min(.04,(time-lastTime)/1000||.016);lastTime=time;
  controls.update(dt);
  enemies.forEach(e=>e.update(dt,player,takeDamage));
  enemies=enemies.filter(e=>!e.dead);
  if(enemies.length===0){wave++;spawnWave();}
  world.render();requestAnimationFrame(loop);
}
$("startBtn").onclick=startGame;$("shopOpen").onclick=()=>{renderShop();show("shop");};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>hide(b.dataset.close));
$("pauseBtn").onclick=()=>{if($("game").classList.contains("hidden"))return;running=false;show("pause");};
$("resumeBtn").onclick=()=>{hide("pause");running=true;lastTime=performance.now();requestAnimationFrame(loop);};
$("menuBtn").onclick=()=>{running=false;hide("pause");hide("game");show("menu");store.save();renderCharacters();};
renderCharacters();renderShop();updateHud();
addEventListener("pagehide",()=>store.save());
document.addEventListener("visibilitychange",()=>{if(document.hidden){store.save();if(running){running=false;show("pause");}}});
