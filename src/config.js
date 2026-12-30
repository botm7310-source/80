export const CONFIG = {
  saveKey: "harb_al_dimaa_save_v1",
  arena: { width: 42, depth: 42 },
  player: { speed: 5.2, maxHealth: 100, maxArmor: 50, fireRate: 170, damage: 26 },
  wave: { initialEnemies: 5, spawnInterval: 2.4 },
  characters: [
    { id:"raed", name:"رائد", role:"المتوازن", perk:"توازن بين السرعة والصحة", health:100, speed:5.2, armor:50, color:"#788b9a", icon:"🪖" },
    { id:"sahm", name:"سهم", role:"القناص", perk:"سرعة حركة أعلى وضرر إضافي", health:85, speed:6.4, armor:35, damage:1.25, color:"#8c9b71", icon:"🎯" },
    { id:"jabal", name:"جبل", role:"المدرّع", perk:"صحة ودرع أعلى", health:125, speed:4.5, armor:80, color:"#a77b61", icon:"🛡️" }
  ],
  weapons: [
    {id:"rifle",name:"بندقية هجومية",detail:"سلاح أساسي متوازن",price:0,damage:26,rate:170,ammo:30},
    {id:"smg",name:"رشاش سريع",detail:"معدل إطلاق مرتفع",price:180,damage:17,rate:90,ammo:40},
    {id:"marksman",name:"بندقية دقيقة",detail:"ضرر مرتفع وإطلاق أبطأ",price:260,damage:58,rate:520,ammo:12},
    {id:"armor",name:"درع ميداني +50",detail:"يزيد نقاط الحماية",price:120,armor:50}
  ]
};
