/* A real lightweight 3D sunflower: curved petals, seeded face, leaves and ceramic pot. */
(function(){
 'use strict';
 const stage=document.getElementById('plantViewport'),status=document.getElementById('plantStatus');if(!stage)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:720px)');
 let renderer,scene,camera,night=false,visible=true,hoverX=0,hoverY=0,greeting=0,watering=0,previous=0,elapsed=0;
 const messages=['A little care goes a long way.','You can grow at your own pace.','One gentle step is enough.','It is lovely to see you, Moncy.'];
 function hello(){greeting=2.8;status.textContent=messages[Math.floor(Math.random()*messages.length)];}
 function water(){watering=3.2;greeting=2.4;status.textContent='A little water, a little kindness. Thank you, Moncy.';}
 document.getElementById('plantHello').addEventListener('click',hello);document.getElementById('plantWater').addEventListener('click',water);
 stage.addEventListener('pointermove',event=>{const rect=stage.getBoundingClientRect();hoverX=(event.clientX-rect.left)/rect.width*2-1;hoverY=(event.clientY-rect.top)/rect.height*2-1;});stage.addEventListener('pointerleave',()=>{hoverX=hoverY=0;});stage.addEventListener('click',hello);
 if(!window.THREE){status.textContent='Your companion is here. 3D is unavailable in this browser.';return;}
 const T=THREE;
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch(_){status.textContent='Your companion is here. 3D is unavailable in this browser.';return;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,small.matches?1.25:1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 stage.append(renderer.domElement);stage.classList.add('plant-ready');renderer.domElement.setAttribute('aria-hidden','true');
 scene=new T.Scene();camera=new T.PerspectiveCamera(36,1,.1,40);camera.position.set(0,2.6,9.4);camera.lookAt(0,2.3,0);
 const ambient=new T.HemisphereLight(0xfff8dd,0x384333,1.1);scene.add(ambient);
 const sun=new T.DirectionalLight(0xffedc5,2.2);sun.position.set(-3,7,5);sun.castShadow=true;sun.shadow.mapSize.set(small.matches?512:1024,small.matches?512:1024);sun.shadow.camera.left=-3;sun.shadow.camera.right=3;sun.shadow.camera.top=6;sun.shadow.camera.bottom=-1;sun.shadow.bias=-.001;scene.add(sun);
 const rim=new T.DirectionalLight(0xd5e8ff,.8);rim.position.set(4,4,-3);scene.add(rim);
 const green=new T.MeshStandardMaterial({color:0x557c31,roughness:.65,side:T.DoubleSide}),vein=new T.MeshStandardMaterial({color:0x99b663,roughness:.8});
 const petalMat=new T.MeshPhysicalMaterial({color:0xf2bd32,roughness:.43,clearcoat:.12,side:T.DoubleSide}),innerMat=new T.MeshPhysicalMaterial({color:0xffd257,roughness:.5,side:T.DoubleSide});
 const ivory=new T.MeshStandardMaterial({color:0xddcdb2,roughness:.9}),soil=new T.MeshStandardMaterial({color:0x3e2b19,roughness:1}),faceMat=new T.MeshStandardMaterial({color:0x6c421c,roughness:.85}),dark=new T.MeshStandardMaterial({color:0x2c1b13,roughness:.35});
 const potProfile=[[.45,0],[.53,.05],[.68,.82],[.72,.98],[.72,1.06],[.62,1.06],[.61,.95],[.48,.08]].map(p=>new T.Vector2(...p));
 const pot=new T.Mesh(new T.LatheGeometry(potProfile,48),ivory);pot.castShadow=pot.receiveShadow=true;scene.add(pot);
 const rimPot=new T.Mesh(new T.TorusGeometry(.67,.05,10,64),ivory);rimPot.rotation.x=Math.PI/2;rimPot.position.y=1.02;scene.add(rimPot);
 const soilTop=new T.Mesh(new T.CylinderGeometry(.615,.615,.07,48),soil);soilTop.position.y=.985;soilTop.receiveShadow=true;scene.add(soilTop);
 const ground=new T.Mesh(new T.CircleGeometry(2.8,64),new T.ShadowMaterial({opacity:.2}));ground.rotation.x=-Math.PI/2;ground.position.y=-.01;ground.receiveShadow=true;scene.add(ground);
 const plant=new T.Group();plant.position.y=1;scene.add(plant);
 function tube(points,radius,material,parent=plant){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const mesh=new T.Mesh(new T.TubeGeometry(curve,24,radius,8,false),material);mesh.castShadow=true;parent.add(mesh);return mesh;}
 tube([[0,-.05,0],[-.06,.7,0],[.08,1.6,0],[0,2.35,0]],.065,green);
 function blade(length,width,bend){const verts=[],uv=[],idx=[],rows=20,cols=8;for(let i=0;i<=rows;i++){const u=i/rows;for(let j=0;j<=cols;j++){const v=j/cols*2-1;verts.push(Math.sin(Math.PI*u)*width*v,length*u,bend*Math.sin(Math.PI*u)-v*v*.10+u*u*.1);uv.push(j/cols,u);}}
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();return geo;}
 const leaves=[];
 for(const [side,y,z] of [[-1,.65,.1],[1,1.15,-.05],[-1,1.55,-.2]]){
  const leafGroup=new T.Group();leafGroup.position.set(0,y,z);leafGroup.rotation.z=side*-1.05;leafGroup.rotation.y=side*.3;
  const leaf=new T.Mesh(blade(1.15,.36,.18),green);leaf.castShadow=true;leaf.receiveShadow=true;leafGroup.add(leaf);
  tube([[0,0,.02],[0,.45,.2],[0,.85,.18],[0,1.13,.12]],.012,vein,leafGroup);
  for(let j=1;j<5;j++){const u=j/5;for(const s of [-1,1])tube([[0,u*.85,.18],[s*.18*Math.sin(u*Math.PI),u*.85+.15,.16],[s*.28*Math.sin(u*Math.PI),u*.85+.22,.10]],.004,vein,leafGroup);}
  plant.add(leafGroup);leaves.push({group:leafGroup,base:leafGroup.rotation.z});
 }
 const head=new T.Group();head.position.set(0,2.4,0);plant.add(head);
 const petalGeo=blade(1.04,.20,.13),innerGeo=blade(.86,.17,.16);
 for(let layer=0;layer<2;layer++){const count=layer?19:24;for(let i=0;i<count;i++){const angle=i/count*Math.PI*2+(layer?.12:0),pivot=new T.Group();pivot.rotation.z=angle;
  const petal=new T.Mesh(layer?innerGeo:petalGeo,layer?innerMat:petalMat);petal.position.set(0,.38,layer?.035:-.09);petal.rotation.x=layer?.1:-.05;petal.castShadow=true;petal.receiveShadow=true;pivot.add(petal);head.add(pivot);
 }}
 const face=new T.Mesh(new T.SphereGeometry(.63,48,32),faceMat);face.scale.z=.38;face.castShadow=true;face.receiveShadow=true;head.add(face);
 const seedGeo=new T.SphereGeometry(.018,6,4),seedMat=new T.MeshStandardMaterial({color:0xa47935,roughness:.9});const seeds=new T.InstancedMesh(seedGeo,seedMat,420);const dummy=new T.Object3D();let seedCount=0;
 for(let i=0;i<480;i++){const a=i*2.39996,r=Math.sqrt(i/480)*.59,x=Math.cos(a)*r,y=Math.sin(a)*r;if(Math.abs(x)<.39&&y>-.34&&y<.20)continue;dummy.position.set(x,y,.238*Math.sqrt(1-r*r/.4)+.014);dummy.scale.set(.8,1,.65);dummy.updateMatrix();seeds.setMatrixAt(seedCount++,dummy.matrix);if(seedCount===420)break;}seeds.count=seedCount;head.add(seeds);
 const eyes=[],sleepEyes=[];
 for(const side of [-1,1]){
  const eye=new T.Mesh(new T.SphereGeometry(.046,16,12),dark);eye.scale.y=1.4;eye.position.set(side*.21,.09,.242);head.add(eye);eyes.push(eye);
  const glint=new T.Mesh(new T.SphereGeometry(.013,8,6),new T.MeshBasicMaterial({color:0xffffff}));glint.position.set(.012,.018,.039);eye.add(glint);
  const closed=tube([[side*.21-.067,.10,.249],[side*.21,.065,.255],[side*.21+.067,.10,.249]],.014,dark,head);sleepEyes.push(closed);
 }
 tube([[-.22,-.18,.236],[-.12,-.27,.25],[0,-.295,.26],[.12,-.27,.25],[.22,-.18,.236]],.021,dark,head);
 const cheeks=new T.MeshStandardMaterial({color:0xb76e39,roughness:1});for(const s of [-1,1]){const cheek=new T.Mesh(new T.SphereGeometry(.065,12,8),cheeks);cheek.scale.set(1,.5,.22);cheek.position.set(s*.33,-.13,.21);head.add(cheek);}
 const drops=[];const dropMat=new T.MeshPhysicalMaterial({color:0xa7dce8,roughness:.1,metalness:.1,transparent:true,opacity:.8});for(let i=0;i<14;i++){const drop=new T.Mesh(new T.SphereGeometry(.035,8,8),dropMat);drop.scale.y=1.8;drop.visible=false;scene.add(drop);drops.push(drop);}
 function theme(){night=document.body.dataset.worldMode==='moonlight';ambient.color.set(night?0xc4dcff:0xfff8dd);ambient.intensity=night?.4:.65;sun.color.set(night?0xaacfff:0xffedc5);sun.intensity=night?.65:1.15;rim.intensity=night?.5:.35;renderer.toneMappingExposure=night?.85:.95;status.textContent=night?'Resting under moonlight':'Growing gently, with you.';}
 window.addEventListener('moncy-world-mode',theme);theme();
 const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=camera.aspect<.9?10.5:9.4;camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(stage);resize();
 new IntersectionObserver(items=>visible=items[0].isIntersecting).observe(stage);
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();stage.classList.remove('plant-ready');status.textContent='3D paused by the browser. Reload to restore it.';});
 function frame(ms){requestAnimationFrame(frame);if(document.hidden||!visible){previous=ms;return;}const gap=reduced.matches?200:(small.matches?1000/30:1000/60);if(ms-previous<gap-1)return;
  const dt=Math.min((ms-previous)/1000,.05);previous=ms;elapsed+=dt;greeting=Math.max(0,greeting-dt);watering=Math.max(0,watering-dt);
  const motion=reduced.matches?0:1,look=1-Math.exp(-5*dt),happy=greeting>0;
  plant.rotation.z=T.MathUtils.lerp(plant.rotation.z,motion*(Math.sin(elapsed*.8)*.025+hoverX*.035),look);
  head.rotation.y=T.MathUtils.lerp(head.rotation.y,motion*hoverX*.20,look);head.rotation.z=T.MathUtils.lerp(head.rotation.z,(night&&!happy?-.12:0)+motion*Math.sin(elapsed*.7)*.035,look);
  head.rotation.x=T.MathUtils.lerp(head.rotation.x,(night&&!happy?.1:0)+motion*hoverY*.06,look);
  const closed=night&&!happy||elapsed%5.5<.12;eyes.forEach(eye=>eye.visible=!closed);sleepEyes.forEach(eye=>eye.visible=closed);
  leaves.forEach((item,i)=>item.group.rotation.z=item.base+motion*(Math.sin(elapsed*1.3+i)*.035+(happy&&i===1?Math.sin(elapsed*6)*.14:0)));
  drops.forEach((drop,i)=>{drop.visible=watering>0&&motion>0;if(drop.visible){const phase=(elapsed*1.2+i*.11)%1;drop.position.set(Math.sin(i*2.4)*.48,3.1-phase*2.05,Math.cos(i*2.4)*.3+.2);}});
  renderer.render(scene,camera);
 }requestAnimationFrame(frame);
})();
