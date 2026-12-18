import * as THREE from 'three';
// Repeated key rings, stems and typebars share GPU draws. Their original groups
// remain the mechanism's transform hierarchy; instances follow those matrices.
export function batch(root,scene){
  const groups=new Map(),sets=[];
  root.traverse(m=>{if(!m.isMesh||Array.isArray(m.material)||!m.geometry.parameters||m.geometry.type==='ExtrudeGeometry')return;
    const key=m.geometry.type+JSON.stringify(m.geometry.parameters)+'|'+m.material.uuid+'|'+m.castShadow+'|'+m.receiveShadow;
    if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m);
  });
  for(const meshes of groups.values()){
    if(meshes.length<2)continue;
    const first=meshes[0],instances=new THREE.InstancedMesh(first.geometry,first.material,meshes.length);
    instances.castShadow=first.castShadow;instances.receiveShadow=first.receiveShadow;instances.frustumCulled=false;
    instances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(instances);
    for(const m of meshes)m.visible=false;sets.push({meshes,instances});
  }
  return()=>{root.updateMatrixWorld(true);for(const {meshes,instances}of sets){meshes.forEach((m,i)=>instances.setMatrixAt(i,m.matrixWorld));instances.instanceMatrix.needsUpdate=true}};
}
