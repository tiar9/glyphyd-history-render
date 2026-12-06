import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x091923);
scene.fog = new THREE.Fog(0x091923, 18, 42);
const camera = new THREE.PerspectiveCamera(34, 1080/1920, .1, 100);
camera.position.set(0, 13, 27);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(1080, 1920);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
document.getElementById("stage").prepend(renderer.domElement);

scene.add(new THREE.AmbientLight(0xb8c9ce, 1.4));
const key = new THREE.DirectionalLight(0xffd99a, 3.2); key.position.set(-8,15,10); scene.add(key);
const fill = new THREE.PointLight(0x4b91a0, 40, 50); fill.position.set(8,8,-8); scene.add(fill);

const sea = new THREE.Mesh(new THREE.PlaneGeometry(36,28), new THREE.MeshStandardMaterial({color:0x102e3b,roughness:.9}));
sea.rotation.x = -Math.PI/2; sea.position.y = -.25; scene.add(sea);
const grid = new THREE.GridHelper(36,36,0x41606a,0x29434d);
grid.position.y=-.22; grid.material.transparent=true; grid.material.opacity=.22; scene.add(grid);

// Simplified illustrative land shapes, not a historically precise GIS map.
function land(points, color=0x718071, height=.5) {
  const shape = new THREE.Shape(); shape.moveTo(...points[0]);
  for (let i=1;i<points.length;i++) shape.lineTo(...points[i]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.1,bevelThickness:.1});
  const mesh = new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.9}));
  mesh.rotation.x=-Math.PI/2; mesh.position.y=.05; scene.add(mesh); return mesh;
}
land([[-13,8],[-12,5],[-10,3],[-8,1],[-6,-1],[-5,-4],[-3,-6],[-1,-7],[1,-6],[2,-3],[1,0],[-1,3],[-3,6],[-6,9],[-10,10]],0x697a6b);
land([[-8,10],[-7,7],[-5,5],[-2,4],[1,5],[4,7],[8,8],[12,7],[14,9],[13,12],[-2,13]],0x788476);
land([[1,5],[3,4],[5,2],[6,-1],[8,-3],[10,-5],[12,-4],[13,-1],[11,2],[9,5],[6,7]],0x758272);
land([[-10,-8],[-8,-6],[-5,-5],[-2,-6],[1,-8],[4,-10],[7,-11],[10,-10],[11,-8],[8,-7],[4,-7],[0,-6],[-4,-7],[-8,-9]],0x827d68);
land([[-1,4],[0,3],[1,1],[2,-1],[1,-3],[0,-2],[-1,0]],0x9a8b69);
land([[3,1],[5,0],[6,-2],[5,-4],[3,-3],[2,-1]],0x8f886e);
land([[7,1],[8,0],[9,-1],[10,0],[9,2]],0x8c8a70);

const empireMat = new THREE.MeshStandardMaterial({color:0xb68a43,emissive:0x5a3510,emissiveIntensity:.35,roughness:.65});
const regions = [
 {at:3.2,pts:[[-1.7,3.5],[-.2,3.4],[1.1,2],[1.4,-1],[.2,-2.8],[-1,-1.5],[-1.7,1]]},
 {at:7,pts:[[-8,6],[-4,5],[-1,3],[1,2],[3,1],[5,2],[7,4],[5,7],[-1,8],[-6,8]]},
 {at:11.5,pts:[[-11,7],[-7,6],[-3,5],[1,4],[5,3],[9,4],[11,7],[9,9],[2,10],[-6,9]]},
 {at:16,pts:[[-9,-5],[-5,-5],[-1,-6],[4,-7],[8,-8],[10,-7],[8,-5],[3,-4],[-3,-3],[-7,-3]]}
];
const overlays = regions.map(r => {const m=land(r.pts,0xb68a43,.16);m.material=empireMat;m.visible=false;return m;});

const cities=[[-1,1.2],[1.8,.4],[-6,3],[4,1],[-4,-1],[7,1],[2,-5]];
const dots=cities.map(([x,z])=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.16,16,12),new THREE.MeshBasicMaterial({color:0xf1d28b}));d.position.set(x,.95,z);scene.add(d);return d;});
const routePaths=[[[-1,1.2],[-2,2],[-4,3],[-6,3]],[[-1,1.2],[1,1],[3,1],[4,1]],[[-1,1.2],[0,-1],[2,-3],[2,-5]],[[-1,1.2],[2,1],[4,0],[7,1]]];
const routes=routePaths.map(p=>{const curve=new THREE.CatmullRomCurve3(p.map(([x,z])=>new THREE.Vector3(x,1.05,z)));const line=new THREE.Mesh(new THREE.TubeGeometry(curve,48,.035,6,false),new THREE.MeshBasicMaterial({color:0xe8c77d}));line.visible=false;scene.add(line);return line;});

const beats=[
 {a:0,b:4.5,date:"753 SM",tag:"SEBUAH KOTA KECIL",title:"ROMA<br>BELUM BERARTI",desc:"Di tepi Sungai Tiber, sebuah kota kecil mulai menulis kisah yang kelak mengubah dunia."},
 {a:4.5,b:9,date:"509 SM",tag:"LAHIRNYA REPUBLIK",title:"RAJA-RAJA<br>DIUSIR",desc:"Monarki berakhir. Roma membangun republik dan mulai memperluas pengaruhnya di Italia."},
 {a:9,b:14,date:"264–146 SM",tag:"PERANG PUNIK",title:"MEDITERANIA<br>JADI MEDAN TEMPUR",desc:"Persaingan dengan Kartago mengubah Roma menjadi kekuatan besar di kawasan Mediterania."},
 {a:14,b:19,date:"44 SM",tag:"AKHIR REPUBLIK",title:"SEORANG JENDERAL<br>MENGGUNCANG ROMA",desc:"Julius Caesar dibunuh. Republik terjerumus ke dalam perang saudara."},
 {a:19,b:24.5,date:"27 SM",tag:"KELAHIRAN KEKAISARAN",title:"AUGUSTUS<br>MENGAMBIL ALIH",desc:"Octavianus menjadi Augustus. Era kekaisaran dimulai, dengan wilayah yang membentang luas."},
 {a:24.5,b:30,date:"ABAD KE-2 M",tag:"PUNCAK KEKUASAAN",title:"ROMA MENGUASAI<br>DUNIA MEREKA",desc:"Pada masa Trajanus, kekaisaran mencapai bentang wilayah terluasnya—dari Britania hingga Timur Dekat."}
];
window.renderAt = t => {
 const s=beats.find(x=>t>=x.a&&t<x.b)||beats.at(-1);
 overlays.forEach((o,i)=>o.visible=t>=regions[i].at);
 routes.forEach((r,i)=>r.visible=t>=14+i*.9);
 dots.forEach((d,i)=>d.scale.setScalar(t>9+i*.5?1:.001));
 const angle=t/30*Math.PI*2;
 camera.position.x=Math.sin(angle)*2.4;
 camera.position.z=27-Math.sin(t/30*Math.PI)*3;
 camera.position.y=13+Math.sin(t/30*Math.PI*2)*.8;
 camera.lookAt(0,0,0); renderer.render(scene,camera);
 document.getElementById("date").textContent=s.date;
 document.getElementById("kicker").textContent=s.tag;
 document.getElementById("title").innerHTML=s.title;
 document.getElementById("desc").textContent=s.desc;
 document.getElementById("bar").style.width=(t/30*100)+"%";
};
window.__ready=true; window.renderAt(0);
