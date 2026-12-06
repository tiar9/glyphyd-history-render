import * as THREE from "three";

const W=1080,H=1920,DURATION=30;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x07141d);
scene.fog=new THREE.FogExp2(0x07141d,.018);
const camera=new THREE.PerspectiveCamera(35,W/H,.1,120);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
renderer.setSize(W,H); renderer.setPixelRatio(1);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.3;
document.getElementById("stage").prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb8d7df,0x18251d,2));
const sun=new THREE.DirectionalLight(0xffd59a,3.4); sun.position.set(-9,16,10); scene.add(sun);
const rim=new THREE.PointLight(0x3b9fb5,55,55); rim.position.set(10,9,-10); scene.add(rim);
const goldLight=new THREE.PointLight(0xffbd62,38,30); goldLight.position.set(-2,5,3); scene.add(goldLight);

const sea=new THREE.Mesh(new THREE.PlaneGeometry(42,32),new THREE.MeshStandardMaterial({color:0x102b39,roughness:.78,metalness:.12}));
sea.rotation.x=-Math.PI/2; sea.position.y=-.38; scene.add(sea);
const grid=new THREE.GridHelper(42,42,0x52717a,0x294651); grid.position.y=-.34; grid.material.transparent=true; grid.material.opacity=.13; scene.add(grid);

function makeLand(points,color,height=.42){
 const sh=new THREE.Shape(); sh.moveTo(points[0][0],points[0][1]);
 for(let i=1;i<points.length;i++) sh.lineTo(points[i][0],points[i][1]); sh.closePath();
 const geo=new THREE.ExtrudeGeometry(sh,{depth:height,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.13,bevelThickness:.12});
 const mat=new THREE.MeshStandardMaterial({color,roughness:.92,metalness:.02});
 const mesh=new THREE.Mesh(geo,mat); mesh.rotation.x=-Math.PI/2; mesh.position.y=.03; scene.add(mesh); return mesh;
}
// Stylized Mediterranean geography for a cinematic explainer, not a survey map.
makeLand([[-14,8],[-13,4],[-11,2],[-9,0],[-7,-3],[-6,-6],[-3,-8],[-1,-7],[1,-5],[2,-2],[1,1],[-1,4],[-4,7],[-8,10],[-12,10]],0x66766b);
makeLand([[-9,10],[-7,7],[-5,5],[-2,4],[1,5],[4,7],[8,8],[12,7],[15,9],[14,12],[-3,13]],0x788577);
makeLand([[1,5],[3,4],[5,2],[6,-1],[8,-3],[10,-5],[12,-4],[13,-1],[11,2],[9,5],[6,7]],0x758272);
makeLand([[-11,-8],[-8,-6],[-5,-5],[-2,-6],[1,-8],[4,-10],[7,-11],[10,-10],[12,-8],[8,-7],[4,-7],[0,-6],[-4,-7],[-8,-9]],0x827e6b);
makeLand([[-1,4],[0,3],[1,1],[2,-1],[1,-3],[0,-2],[-1,0]],0x95876b);
makeLand([[3,1],[5,0],[6,-2],[5,-4],[3,-3],[2,-1]],0x92886d);
makeLand([[7,1],[8,0],[9,-1],[10,0],[9,2]],0x8c896f);

const empirePolys=[
 [[-1.8,3.5],[-.2,3.4],[1.1,2],[1.4,-1],[.2,-2.8],[-1,-1.5],[-1.8,1]],
 [[-8,6],[-4,5],[-1,3],[1,2],[3,1],[5,2],[7,4],[5,7],[-1,8],[-6,8]],
 [[-11,7],[-7,6],[-3,5],[1,4],[5,3],[9,4],[11,7],[9,9],[2,10],[-6,9]],
 [[-9,-5],[-5,-5],[-1,-6],[4,-7],[8,-8],[10,-7],[8,-5],[3,-4],[-3,-3],[-7,-3]]
];
const empires=empirePolys.map(p=>{const m=makeLand(p,0xb8873e,.18);m.material=new THREE.MeshStandardMaterial({color:0xb8873e,emissive:0x6c3d0c,emissiveIntensity:.48,roughness:.58,transparent:true,opacity:0});m.scale.set(.88,.88,.88);return m;});

const cityData=[[-1,1.2],[1.8,.4],[-6,3],[4,1],[-4,-1],[7,1],[2,-5]];
const cityMeshes=cityData.map(([x,z])=>{
 const g=new THREE.Group();
 const dot=new THREE.Mesh(new THREE.SphereGeometry(.14,20,16),new THREE.MeshBasicMaterial({color:0xffe0a0}));dot.position.y=.22;g.add(dot);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(.26,.025,8,40),new THREE.MeshBasicMaterial({color:0xf4bd66,transparent:true,opacity:.7}));halo.rotation.x=Math.PI/2;halo.position.y=.18;g.add(halo);
 g.position.set(x,.9,z);g.scale.setScalar(.001);scene.add(g);return g;
});

const routeDefs=[
 {start:13.6,end:16.5,pts:[[-1,1.2],[-2,2],[-4,2.7],[-6,3]]},
 {start:16.2,end:19.1,pts:[[-1,1.2],[.5,1],[2,1],[4,1]]},
 {start:18.5,end:21.5,pts:[[-1,1.2],[0,-1],[1,-3],[2,-5]]},
 {start:21,end:25,pts:[[-1,1.2],[2,1],[4,0],[7,1]]}
];
const routeObjects=routeDefs.map(def=>{
 const curve=new THREE.CatmullRomCurve3(def.pts.map(([x,z])=>new THREE.Vector3(x,1.03,z)));
 const geo=new THREE.BufferGeometry().setFromPoints(curve.getPoints(100));
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffd17b,transparent:true,opacity:.95}));
 line.geometry.setDrawRange(0,0); scene.add(line);
 const marker=new THREE.Mesh(new THREE.SphereGeometry(.105,16,12),new THREE.MeshBasicMaterial({color:0xffe6aa}));
 marker.visible=false; scene.add(marker); return {def,curve,line,marker};
});

const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0x9cb9c2,size:.035,transparent:true,opacity:.6}));
const starPositions=[]; for(let i=0;i<380;i++) starPositions.push((Math.random()-.5)*42,Math.random()*8+2,(Math.random()-.5)*32);
stars.geometry.setAttribute("position",new THREE.Float32BufferAttribute(starPositions,3)); scene.add(stars);

const beats=[
 {a:0,b:4.5,date:"753 SM",tag:"SEBUAH KOTA KECIL",title:"ROMA<br>BELUM BERARTI",desc:"Di tepi Sungai Tiber, sebuah kota kecil mulai menulis kisah yang kelak mengubah dunia."},
 {a:4.5,b:9,date:"509 SM",tag:"LAHIRNYA REPUBLIK",title:"RAJA-RAJA<br>DIUSIR",desc:"Monarki berakhir. Roma membangun republik dan mulai memperluas pengaruhnya di Italia."},
 {a:9,b:14,date:"264–146 SM",tag:"PERANG PUNIK",title:"MEDITERANIA<br>JADI MEDAN TEMPUR",desc:"Persaingan dengan Kartago mengubah Roma menjadi kekuatan besar di kawasan Mediterania."},
 {a:14,b:19,date:"44 SM",tag:"AKHIR REPUBLIK",title:"SEORANG JENDERAL<br>MENGGUNCANG ROMA",desc:"Julius Caesar dibunuh. Republik terjerumus ke dalam perang saudara."},
 {a:19,b:24.5,date:"27 SM",tag:"KELAHIRAN KEKAISARAN",title:"AUGUSTUS<br>MENGAMBIL ALIH",desc:"Octavianus menjadi Augustus. Era kekaisaran dimulai, dengan wilayah yang membentang luas."},
 {a:24.5,b:30,date:"ABAD KE-2 M",tag:"PUNCAK KEKUASAAN",title:"ROMA MENGUASAI<br>DUNIA MEREKA",desc:"Pada masa Trajanus, kekaisaran mencapai bentang wilayah terluasnya—dari Britania hingga Timur Dekat."}
];
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};

window.renderAt=t=>{
 const beat=beats.find(x=>t>=x.a&&t<x.b)||beats[beats.length-1];
 const reveal=[3.1,7.1,11.4,16.1];
 empires.forEach((m,i)=>{const p=smooth((t-reveal[i])/.95);m.material.opacity=.82*p;const sc=.88+.12*p;m.scale.set(sc,sc,sc);});
 routeObjects.forEach(({def,curve,line,marker})=>{
  const p=smooth((t-def.start)/(def.end-def.start));
  line.geometry.setDrawRange(0,Math.floor(p*100));line.visible=p>0;
  marker.visible=p>0&&p<1;
  if(marker.visible){const v=curve.getPointAt(p);marker.position.copy(v);marker.position.y=1.12;}
 });
 cityMeshes.forEach((g,i)=>{const p=smooth((t-(8.7+i*.72))/.65);g.scale.setScalar(.001+.999*p);g.children[1].rotation.z=t*1.5+i;g.children[1].scale.setScalar(1+.18*Math.sin(t*4+i));});
 const phase=t/30,orbit=phase*Math.PI*2.25,push=Math.sin(smooth(phase)*Math.PI);
 const focusX=phase<.45?-1.5+phase*2.3:phase<.78?-.45:.2;
 camera.position.set(Math.sin(orbit)*3.7+focusX,10.7+Math.sin(phase*Math.PI*2)*1.15-push*1.2,25.5-push*5.2);
 camera.lookAt(focusX*.35,.1,0);camera.rotation.z=Math.sin(phase*Math.PI*2)*.012;
 stars.rotation.y=t*.006;rim.intensity=48+Math.sin(t*1.8)*8;goldLight.intensity=32+Math.sin(t*2.2)*9;
 renderer.render(scene,camera);
 document.getElementById("date").textContent=beat.date;
 document.getElementById("kicker").textContent=beat.tag;
 document.getElementById("title").innerHTML=beat.title;
 document.getElementById("desc").textContent=beat.desc;
 document.getElementById("bar").style.width=(t/DURATION*100)+"%";
};
window.__ready=true;window.renderAt(0);
