import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import * as THREE from 'three';
export class PlayerController{
  constructor(camera,physics,dom){
    this.camera=camera;this.physics=physics;this.controls=new PointerLockControls(camera,dom);
    this.keys=new Set();this.velocity=new THREE.Vector3();this.stamina=100;this.walkSpeed=3.5;this.runSpeed=6.5;this.bob=0;this.onInteract=null;this.onFlashlight=null;this.onDamage=null;
    window.addEventListener('keydown',e=>{this.keys.add(e.code);if(e.code==='KeyE')this.onInteract?.();if(e.code==='KeyF')this.onFlashlight?.();});
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
  }
  requestLock(){if(!this.controls.isLocked)this.controls.lock();}unlock(){if(this.controls.isLocked)this.controls.unlock();}
  reset(){this.camera.position.set(0,1.65,7);this.stamina=100;this.velocity.set(0,0,0);}
  getPosition(){return this.camera.position.clone();}
  update(dt){
    if(!this.controls.isLocked)return;
    const forward=Number(this.keys.has('KeyW')||this.keys.has('ArrowUp'))-Number(this.keys.has('KeyS')||this.keys.has('ArrowDown'));
    const side=Number(this.keys.has('KeyD')||this.keys.has('ArrowRight'))-Number(this.keys.has('KeyA')||this.keys.has('ArrowLeft'));
    const moving=forward!==0||side!==0,run=this.keys.has('ShiftLeft')&&this.stamina>0&&moving;
    if(run)this.stamina=Math.max(0,this.stamina-26*dt);else this.stamina=Math.min(100,this.stamina+15*dt);
    const speed=run?this.runSpeed:this.walkSpeed,dir=new THREE.Vector3(side,0,-forward).normalize().applyQuaternion(this.camera.quaternion);dir.y=0;dir.normalize();
    const delta=dir.multiplyScalar(speed*dt);this.physics.move(this.camera.position,delta,.28);
    if(moving){this.bob+=dt*(run?13:8);this.camera.position.y=1.65+Math.sin(this.bob)*.025;}else this.camera.position.y=THREE.MathUtils.lerp(this.camera.position.y,1.65,dt*8);
  }
}
