export class Controls {
  constructor(camera, player, onFire, onReload) {
    this.camera=camera;this.player=player;this.onFire=onFire;this.onReload=onReload;
    this.keys={};this.move={x:0,y:0};this.look={x:0,y:0};this.joyPointer=null;this.lookPointer=null;this.gyro=false;this.yaw=0;this.pitch=0;
    this.bind();
  }
  bind(){
    addEventListener("keydown",e=>{this.keys[e.code]=true;if(e.code==="Space")e.preventDefault();});
    addEventListener("keyup",e=>this.keys[e.code]=false);
    const joy=document.getElementById("joystick"),stick=document.getElementById("stick");
    joy.addEventListener("pointerdown",e=>{this.joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);this.joy(e,joy,stick);});
    joy.addEventListener("pointermove",e=>{if(e.pointerId===this.joyPointer)this.joy(e,joy,stick);});
    const end=e=>{if(e.pointerId===this.joyPointer){this.joyPointer=null;this.move={x:0,y:0};stick.style.transform="translate(0,0)";}};
    joy.addEventListener("pointerup",end);joy.addEventListener("pointercancel",end);
    const fire=document.getElementById("fireBtn");fire.addEventListener("pointerdown",e=>{e.preventDefault();this.onFire();});
    document.getElementById("reloadBtn").onclick=()=>this.onReload();
    // Right side drag-look, excluding action buttons.
    const area=document.getElementById("game");
    area.addEventListener("pointerdown",e=>{if(e.clientX<innerWidth*.48||e.target.closest("button,.joystick"))return;this.lookPointer=e.pointerId;this.lastX=e.clientX;this.lastY=e.clientY;});
    area.addEventListener("pointermove",e=>{if(e.pointerId!==this.lookPointer||this.gyro)return;this.yaw-=(e.clientX-this.lastX)*.004;this.pitch-=(e.clientY-this.lastY)*.003;this.pitch=Math.max(-1.15,Math.min(1.15,this.pitch));this.lastX=e.clientX;this.lastY=e.clientY;});
    const stop=e=>{if(e.pointerId===this.lookPointer)this.lookPointer=null;};area.addEventListener("pointerup",stop);area.addEventListener("pointercancel",stop);
    document.getElementById("gyroBtn").onclick=()=>this.enableGyro();
  }
  joy(e,joy,stick){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=32,len=Math.hypot(dx,dy)||1,k=Math.min(1,max/len),x=dx*k,y=dy*k;this.move={x:x/max,y:y/max};stick.style.transform=`translate(${x}px,${y}px)`;}
  async enableGyro(){
    try{
      if(typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function"){
        const permission=await DeviceOrientationEvent.requestPermission();if(permission!=="granted")throw new Error("permission");
      }
      this.gyro=true;this.baseAlpha=null;
      addEventListener("deviceorientation",e=>{if(!this.gyro||e.alpha==null)return;if(this.baseAlpha==null){this.baseAlpha=e.alpha;this.baseBeta=e.beta||0;}let d=e.alpha-this.baseAlpha;while(d>180)d-=360;while(d< -180)d+=360;this.yaw=-d*.012;this.pitch=Math.max(-1.1,Math.min(1.1,((e.beta||0)-this.baseBeta)*.009));});
      document.getElementById("gyroState").textContent="مفعّل";document.getElementById("gyroBtn").textContent="إيقاف الجيروسكوب";
    }catch{this.gyro=false;document.getElementById("gyroState").textContent="غير متاح";alert("تعذر تفعيل الجيروسكوب. تحقق من صلاحية الحركة واستخدم HTTPS.");}
  }
  update(dt){
    const forward=(this.keys.KeyW||this.keys.ArrowUp?1:0)-(this.keys.KeyS||this.keys.ArrowDown?1:0)-this.move.y;
    const side=(this.keys.KeyD||this.keys.ArrowRight?1:0)-(this.keys.KeyA||this.keys.ArrowLeft?1:0)+this.move.x;
    const length=Math.hypot(forward,side)||1;const f=forward/length,s=side/length;
    const speed=this.player.speed*dt,fx=-Math.sin(this.yaw),fz=-Math.cos(this.yaw),rx=Math.cos(this.yaw),rz=-Math.sin(this.yaw);
    this.player.position.x+=(fx*f+rx*s)*speed;this.player.position.z+=(fz*f+rz*s)*speed;
    this.player.position.x=Math.max(-19,Math.min(19,this.player.position.x));this.player.position.z=Math.max(-19,Math.min(19,this.player.position.z));
    this.camera.position.set(this.player.position.x,1.65,this.player.position.z);this.camera.rotation.order="YXZ";this.camera.rotation.y=this.yaw;this.camera.rotation.x=this.pitch;
  }
}
