import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";

export class World {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x7b8991);
    this.scene.fog = new THREE.Fog(0x7b8991, 24, 75);
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.08, 120);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);
    this.clock = new THREE.Clock();
    this.targets = [];
    this.damageMarks = [];
    this.build();
    this.resize();
    addEventListener("resize", () => this.resize());
  }
  material(color, roughness=.82, metalness=0) { return new THREE.MeshStandardMaterial({color,roughness,metalness}); }
  box(x,y,z,w,h,d,mat,receive=true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=receive; this.scene.add(mesh); return mesh;
  }
  build() {
    this.scene.add(new THREE.HemisphereLight(0xdce7f0,0x30343a,2.0));
    const sun = new THREE.DirectionalLight(0xffe2bd,2.4); sun.position.set(-12,22,9); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); this.scene.add(sun);
    this.box(0,-.35,0,44,.6,44,this.material(0x45494a));
    const grid = new THREE.GridHelper(44,44,0x626767,0x505657); grid.position.y=-.035; this.scene.add(grid);
    const wallMat=this.material(0x777b78), darkMat=this.material(0x343a3e), carMat=this.material(0x6b3434,.55,.35), glass=this.material(0x263c49,.25,.4);
    // Outer structures and cover walls.
    [[0,2,-21,42,4,.7],[0,2,21,42,4,.7],[-21,2,0,.7,4,42],[21,2,0,.7,4,42],
     [-9,1.5,-8,8,3,.6],[8,1.5,8,9,3,.6],[1,1.4,-13,7,2.8,.6],[-13,1.4,9,.6,2.8,8]]
      .forEach(a=>this.box(...a,wallMat));
    // Damaged-looking concrete blocks.
    for(let i=0;i<9;i++){
      const x=(i%3)*5-6, z=Math.floor(i/3)*5-5;
      this.box(x,1.1,z,2.5,2.2,2.5,darkMat);
    }
    // Parked vehicles: visible body, cabin and wheels.
    for(const [x,z,rot] of [[-14,-2,.15],[14,13,-.3],[12,-13,.1]]){
      const car=new THREE.Group(); car.position.set(x,0,z); car.rotation.y=rot; this.scene.add(car);
      const body=new THREE.Mesh(new THREE.BoxGeometry(4.5,1.1,2.1),carMat); body.position.y=.8; body.castShadow=true; body.receiveShadow=true; car.add(body);
      const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.3,.85,1.8),glass); cabin.position.set(-.25,1.72,0); car.add(cabin);
      for(const wx of [-1.45,1.45]) for(const wz of [-1.08,1.08]) {const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.22,12),this.material(0x17191b));wheel.rotation.z=Math.PI/2;wheel.position.set(wx,.48,wz);car.add(wheel);}
      car.userData.damageable=true; this.targets.push(car);
    }
    // Ambient practical lights.
    for(const [x,z] of [[-17,-17],[17,-17],[-17,17],[17,17]]) {
      const lamp=new THREE.PointLight(0xffc58c,32,12,2);lamp.position.set(x,3,z);this.scene.add(lamp);
    }
  }
  addDamageMark(point, normal) {
    if (this.damageMarks.length > 180) { const old=this.damageMarks.shift(); this.scene.remove(old); old.geometry.dispose(); old.material.dispose(); }
    const mark=new THREE.Mesh(new THREE.CircleGeometry(.07+Math.random()*.045,8),new THREE.MeshBasicMaterial({color:0x171311,side:THREE.DoubleSide,depthWrite:false}));
    mark.position.copy(point).addScaledVector(normal,.012); mark.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),normal); this.scene.add(mark); this.damageMarks.push(mark);
  }
  resize() { const w=this.container.clientWidth||innerWidth,h=this.container.clientHeight||innerHeight;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false); }
  render() { this.renderer.render(this.scene,this.camera); }
}
