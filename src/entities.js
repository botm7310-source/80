import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";

export class Enemy {
  constructor(scene, position, level=0) {
    this.scene=scene; this.level=level; this.health=55+level*24; this.speed=1.25+level*.24; this.damage=7+level*2; this.attackCooldown=0; this.dead=false;
    this.group=new THREE.Group(); this.group.position.copy(position); scene.add(this.group);
    const armor=new THREE.MeshStandardMaterial({color:[0x66746b,0x7c5145,0x343c4c][Math.min(level,2)],roughness:.7});
    const skin=new THREE.MeshStandardMaterial({color:0x9b7864,roughness:.9});
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.32,.62,4,8),armor);torso.position.y=1.05;torso.castShadow=true;this.group.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),skin);head.position.y=1.72;head.castShadow=true;this.group.add(head);
    const helmet=new THREE.Mesh(new THREE.SphereGeometry(.255,12,8,0,Math.PI*2,0,Math.PI/2),armor);helmet.position.y=1.78;this.group.add(helmet);
    for(const x of [-.17,.17]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.7,8),armor);leg.position.set(x,.35,0);this.group.add(leg);}
    this.group.userData.enemy=this;
  }
  update(dt, playerPosition, onAttack) {
    if(this.dead)return;
    const delta=new THREE.Vector3().subVectors(playerPosition,this.group.position);const distance=delta.length();this.group.lookAt(playerPosition.x,1.1,playerPosition.z);
    this.attackCooldown=Math.max(0,this.attackCooldown-dt);
    if(distance>1.8){delta.normalize();this.group.position.addScaledVector(delta,this.speed*dt);}
    else if(this.attackCooldown===0){this.attackCooldown=1.05;onAttack(this.damage);}
  }
  hit(amount){this.health-=amount;if(this.health<=0){this.dead=true;this.scene.remove(this.group);return true;}return false;}
}
