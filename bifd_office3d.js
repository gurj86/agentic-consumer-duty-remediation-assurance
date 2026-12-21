// BiFD office. No case text, model input or assessment results enter the scene.
(() => {
 const T=window.THREE, host=$("office-stage"), canvas=$("office-canvas");
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-9,9,8,-8,.1,80);
 const materials=new Map(), cube=new T.BoxGeometry(), ball=new T.SphereGeometry(.5,12,9);
 const pot=new T.CylinderGeometry(.5,.38,1,12);
 const root=new T.Group();scene.add(root);
 const light=new T.DirectionalLight(0xfff2db,2.15);
 light.position.set(5,9,5);scene.add(light,new T.HemisphereLight(0xf5fcff,0xb4c2dc,2.1));
 function shape(parent,color,x,y,z,w,h,d,geo=cube){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.8}));
  const mesh=new T.Mesh(geo,materials.get(color));
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
 }
 function group(parent,x,y,z){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 const dark=0x22394e,oak=0xe5ad76,ivory=0xfff4d8,teal=0x00897e;
 const box=(...a)=>shape(root,...a);
 box(dark,0,-.27,0,13.6,.5,11.7);
 for(let i=0;i<13;i++)box(i%2?0xdde6e7:0xe5ebeb,i-6,0,0,.997,.09,11.32);
 box(0x457283,0,1.43,-5.61,13.2,2.9,.16);
 box(0x315969,-6.52,1.43,0,.15,2.9,11.34);
 for(let i=-2;i<=2;i++){
  box(0x9dd7e6,i*2.45,1.81,-5.49,2.25,1.76,.08);
  box(0xe9f7fd,i*2.45,1.95,-5.42,.06,1.52,.05);
  box(ivory,i*2.45,.9,-5.4,2.36,.09,.27);
 }
 for(let i=0;i<4;i++){
  box(ivory,-6.4,1.86,-4+i*2.45,.12,1.35,1.47);
  box([teal,oak,0x77b0cd,0xde7351][i],-6.32,1.86,-4+i*2.45,.08,1,.98);
 }
 function plant(x,z){
  shape(root,ivory,x,.36,z,.68,.65,.68,pot);
  for(let i=0;i<7;i++){
   const a=i*2.4;
   const leaf=shape(root,i%2?0x21886c:0x55b582,x+.21*Math.cos(a),.95+i*.047,z+.21*Math.sin(a),.24,.93,.28,ball);
   leaf.rotation.z=-.58*Math.cos(a);leaf.rotation.x=.58*Math.sin(a);
  }
 }
 for(const x of [-5.95,5.95])for(const z of [-4.7,-1.75,1.72,4.9])plant(x,z);
 const glass=new T.MeshStandardMaterial({color:0x65cddc,transparent:true,opacity:.22,depthWrite:false});
 for(const x of [-1.95,1.95]){
  const pane=box(teal,x,1.28,3.41,.06,2.4,3.3);pane.material=glass;
  for(const z of [1.73,5.1])box(dark,x,1.28,z,.06,2.46,.06);
  box(dark,x,2.5,3.41,.07,.07,3.4);
 }
 const desks=officeNames.map((name,i)=>{
  const x=(i%3-1)*4,z=(Math.floor(i/3)-1)*3.52;
  const g=group(root,x,0,z);
  const item=(...args)=>shape(g,...args);
  const hue=[0x247e92,0x5766ad,0xb8613f,0x7e5c93,0x278362,0x426990,0x155163,0x9b5933,0x1d7161][i];
  item(i===7?0x94cbd4:i===8?0x97d3c2:0xc4d7dc,0,.067,0,3.55,.04,2.91);
  item(dark,0,.48,-.64,.19,.75,.2);
  item(dark,0,.69,-.64,1,.17,.9);
  item(dark,0,1.07,-1.01,1,.95,.19);
  for(const sign of [-1,1]){
   item(dark,sign*1.21,.52,.34,.12,.93,.94);
   item(dark,sign*.25,.55,-.18,.29,.34,.89);
  }
  item(oak,0,1,.35,2.83,.13,1.22);
  item(dark,0,1.085,.02,.87,.04,.29);
  item(dark,0,1.29,.57,.12,.44,.14);
  item(dark,0,1.55,.63,1.25,.77,.11);
  const lamp=item(0x829ba8,0,1.52,.70,.65,.074,.05);
  const folder=item(0xf7b548,-.97,1.1,.32,.59,.08,.69);folder.rotation.y=.17;
  item(ivory,-.97,1.153,.32,.44,.032,.5).rotation.y=.17;
  shape(g,ivory,1.02,1.215,.36,.27,.3,.27,pot);
  const body=group(g,0,.78,-.6);
  shape(body,hue,0,.41,0,.89,1,.61,ball);
  const head=group(body,0,1,.04),skin=[0xba7450,0xf0b58c,0x915333,0xeab084][i%4];
  const hair=[0x312831,0x754633,0x292b35,0x503224][i%4];
  shape(head,skin,0,.07,0,.78,.86,.76,ball);
  shape(head,hair,0,.29,-.09,.82,.58,.79,ball);
  if(i%3===0)shape(head,hair,0,.56,-.22,.46,.44,.46,ball);
  if(i%3===1)shape(head,hair,-.31,.06,-.12,.23,.84,.51,ball);
  const arms=[];
  for(const sign of [-1,1]){
   shape(head,dark,.145*sign,.06,.35,.064,.091,.06,ball);
   const arm=group(body,sign*.38,.55,0);
   shape(arm,hue,0,-.1,.23,.24,.27,.63,ball).rotation.x=.42;
   shape(arm,skin,-sign*.08,-.18,.53,.24,.19,.29,ball);arms.push(arm);
  }
  const label=document.createElement("span");label.textContent=["Investigation","Affordability","Forbearance","Vulnerability","Call quality","Outcomes","Lead QA","Governance","Human QA"][i];
  label.className="desk-tag";host.append(label);
  return {name,body,head,arms,lamp,label,folder,anchor:new T.Vector3(x,.94,z+1.02),point:new T.Vector3(x,1.52,z)};
 });
 const flights=[];
 function reset(){for(const f of flights)root.remove(f.mesh);flights.length=0}
 function handover(target){
  const end=officeNames.indexOf(target);
  if(end<6||!visible)return;
  for(const i of end===6?[0,1,2,3,4,5]:[end-1]){
   const mesh=group(root,0,0,0);
   shape(mesh,0xf59c27,0,0,0,.73,.09,.86);
   shape(mesh,0xfffcf2,0,.06,0,.56,.05,.7);
   for(let j=0;j<3;j++)shape(mesh,teal,0,.095,.17*j-.18,.4,.01,.04);
   flights.push({mesh,from:desks[i].point,to:desks[end].point,start:performance.now()});
  }
  draw();
 }
 let angle=.25,visible=false,frame=0,active=[],last=0;
 const point=new T.Vector3();
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio,w<600?1.45:2));renderer.setSize(w,h,false);
  const span=Math.max(14.4,17.7*h/w);
  camera.top=span/2;camera.bottom=-span/2;camera.left=-span*w/h/2;camera.right=-camera.left;
  camera.position.set(Math.sin(angle)*20,22,Math.cos(angle)*20);camera.lookAt(0,.75,0);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  for(const d of desks){
   point.copy(d.anchor).project(camera);
   d.label.style.left=(point.x+1)*50+"%";d.label.style.top=(1-point.y)*50+"%";
  }
  draw();
 }
 function draw(){if(visible&&!frame)frame=requestAnimationFrame(tick)}
 function tick(t){
  frame=0;if(!visible)return;
  if(t-last<32){draw();return}last=t;
  desks.forEach((d,i)=>{
   const run=active[i]==="running";
   d.head.rotation.y=run?.23*Math.sin(t*.003+i):0;
   d.body.rotation.x=run?.13+.06*Math.sin(t*.005+i):0;
   d.arms.forEach((arm,j)=>arm.rotation.x=run?.18*Math.sin(t*.016+i+j*Math.PI):0);
  });
  for(let i=flights.length-1;i>=0;i--){
   const f=flights[i],p=Math.min(1,Math.max(0,(t-f.start)/1450));
   f.mesh.position.lerpVectors(f.from,f.to,p);f.mesh.position.y+=3*Math.sin(p*Math.PI);
   f.mesh.rotation.y=p*1.4;
   if(p===1){root.remove(f.mesh);flights.splice(i,1)}
  }
  renderer.render(scene,camera);
  if(flights.length||active.includes("running"))draw();
 }
 let start;
 canvas.onpointerdown=e=>{start=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(start){angle=Math.max(-.47,Math.min(.65,start[1]-(e.clientX-start[0])*.007));resize()}};
 canvas.onlostpointercapture=()=>start=null;
 $("office-home").onclick=()=>{angle=.25;resize()};
 new ResizeObserver(resize).observe(host);
 canvas.addEventListener("webglcontextlost",()=>officeFallback("3D unavailable. Showing 2D."));
 window.officeScene={
  handover,reset,
  show(value){visible=value;if(value)resize();else reset()},
  update(states){
   active=states;
   desks.forEach((d,i)=>{
    const state=states[i];d.label.dataset.phase=state;
    const color=({running:0x48ffd9,complete:0x65d5a3,pending:0xffb941,failed:0xff7256})[state]||0x829ba8;
    if(!d.lamp.userData.own){d.lamp.material=new T.MeshBasicMaterial();d.lamp.userData.own=true}
    d.lamp.material.color.setHex(color);d.folder.visible=state==="complete"||state==="pending";
   });draw();
  }
 };
 officeDisplay();
})();
