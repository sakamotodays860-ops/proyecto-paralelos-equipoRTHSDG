import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GeographicPedestrianLayer } from '../src/components/GeographicPedestrianLayer.js';
import { IntersectionController } from '../src/simulator/traffic/IntersectionController.js';
import { PedestrianSystem } from '../src/simulator/pedestrians/PedestrianSystem.js';
import { SignalController } from '../src/simulator/traffic/SignalController.js';
import { TrafficSystem } from '../src/simulator/traffic/TrafficSystem.js';
import { isWithinRoadNetwork } from '../src/simulator/driving/RoadSurface.js';

const fixtures = [['ruta9','ruta-9'],['mercado-petrolero','mercado-petrolero'],['centro-yacuiba','centro-yacuiba']].map(([file,routeId])=>{
  const world=JSON.parse(readFileSync(new URL(`../public/maps/yacuiba/${file}-drive.json`,import.meta.url),'utf8'));
  const traffic=new TrafficSystem({roads:world.roads,buildings:world.buildings,graphNodes:world.graph.nodes,routePath:world.drivingPath.coordinatesLocalXZ,routeId});
  const intersections=new IntersectionController({routeId,graphNodes:world.graph.nodes,roads:world.roads,trafficSystem:traffic});
  const signals=new SignalController(intersections.getSignalIntersections());
  return {world,routeId,traffic,intersections,signals};
});
function inside([x,z],polygon){let value=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const [xi,zi]=polygon[i],[xj,zj]=polygon[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/((zj-zi)||Number.EPSILON)+xi)value=!value;}return value;}

for(const f of fixtures)test(`${f.routeId} spawns varied people on clear mapped or simulated foot routes`,()=>{
  const p=new PedestrianSystem({routeId:f.routeId,roads:f.world.roads,sidewalks:f.world.sidewalks,buildings:f.world.buildings,routePath:f.world.drivingPath.coordinatesLocalXZ,intersections:f.intersections.getSignalIntersections(),signalController:f.signals});
  const stats=p.getStats();assert.ok(stats.pedestrianCount>=3&&stats.pedestrianCount<=7);assert.ok(stats.walkRouteCount>0);assert.equal(stats.crossingCount,1);
  assert.ok(p.agents.every(a=>a.heightM>=1.5&&(a.role==='sidewalk-walker'||a.role==='crossing-pedestrian')));
  for(const route of p.walkRoutes){assert.ok(route.lengthM>5);for(const point of route.coordinates)assert.equal(f.world.buildings.some(b=>inside(point,b.footprint)),false);}
  for(let i=0;i<90;i++)p.update(1/30);
  assert.ok(p.getStats().movedMeters>1);
  const walkers=p.getSnapshots().filter(a=>a.role==='sidewalk-walker');assert.ok(walkers.length>=2);
  for(const a of walkers){assert.equal(isWithinRoadNetwork(a,f.world.roads,0),false);assert.equal(f.world.buildings.some(b=>inside([a.x,a.z],b.footprint)),false);}
  const all=p.getSnapshots();for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert.ok(Math.hypot(all[i].x-all[j].x,all[i].z-all[j].z)>.35,'people keep their body clearance');
  const walker=p.agents.find(a=>a.role==='sidewalk-walker');
  const obstacle={x:walker.x+Math.sin(walker.heading)*.9,z:walker.z-Math.cos(walker.heading)*.9,radius:.3};
  p.setObstacles([obstacle]);p.update(.1);assert.ok(Math.hypot(walker.x-obstacle.x,walker.z-obstacle.z)>.65,'walker detours around a static curb obstacle');
  walker.distanceM=walker.route.lengthM-.01;walker.direction=1;walker.state='walking';p.setObstacles([]);p.update(.1);
  assert.equal(walker.state,'waiting','walkers pause and turn around at route endpoints');assert.equal(walker.direction,-1);
  p.dispose();assert.equal(p.agents.length,0);
});

test('all three zones permit crossing only in the simulated all-red pedestrian window',()=>{
  for(const f of fixtures){
    const p=new PedestrianSystem({routeId:f.routeId,roads:f.world.roads,sidewalks:f.world.sidewalks,buildings:f.world.buildings,routePath:f.world.drivingPath.coordinatesLocalXZ,intersections:f.intersections.getSignalIntersections(),signalController:f.signals});
    const agent=p.agents.find(a=>a.role==='crossing-pedestrian');agent.waitRemaining=0;
    f.signals.intersections[0].phaseIndex=f.signals.intersections[0].phases.findIndex(phase=>phase.pedestrianWalk);
    p.update(.1);assert.equal(agent.state,'crossing',`${f.routeId} walk window permits entry on a clear crossing`);
    for(let step=0;step<10;step++)p.update(.1);assert.ok(p.getStats().movedMeters>0);p.dispose();
  }
});

test('crossers wait for moving vehicles before entering during an all-red walk phase',()=>{
  const f=fixtures[1],p=new PedestrianSystem({routeId:f.routeId,roads:f.world.roads,sidewalks:f.world.sidewalks,buildings:f.world.buildings,routePath:f.world.drivingPath.coordinatesLocalXZ,intersections:f.intersections.getSignalIntersections(),signalController:f.signals});
  const agent=p.agents.find(a=>a.role==='crossing-pedestrian'), crossing=p.crossings[0];agent.waitRemaining=0;f.signals.intersections[0].phaseIndex=0;p.update(.1);assert.equal(agent.state,'waiting');
  f.signals.intersections[0].phaseIndex=f.signals.intersections[0].phases.findIndex(phase=>phase.pedestrianWalk);
  p.update(.1,{traffic:[{x:crossing.center[0],z:crossing.center[1],speedMps:4}]});assert.equal(agent.state,'waiting');assert.ok(p.getStats().crossingWaits>0);
  p.update(.1,{traffic:[{x:crossing.center[0],z:crossing.center[1],speedMps:0}]});assert.equal(agent.state,'crossing');
  for(let i=0;i<50;i++)p.update(.1);assert.ok(p.getSnapshots().some(a=>a.role==='crossing-pedestrian'&&a.state==='crossing'));p.dispose();
});

test('autonomous traffic yields to an occupied crossing before the intersection',()=>{
  const f=fixtures[0],t=f.traffic,node=f.intersections.getSignalIntersections()[0];
  const way=[...node.groups.major,...node.groups.minor].find(id=>t.cycles.some(c=>c.edges.some(e=>e.toKey===node.nodeKey&&String(e.roadId)===id)));
  const car=t.vehicles.find(a=>a.cycle.edges.some(e=>e.toKey===node.nodeKey&&String(e.roadId)===way));assert.ok(car);
  const index=car.cycle.edges.findIndex(e=>e.toKey===node.nodeKey&&String(e.roadId)===way),edge=car.cycle.edges[index];
  car.distanceM=car.cycle.cumulative[index]+edge.lengthM-18;car.speedMps=4.5;
  t.pedestrianProvider=()=>[{state:'crossing',nodeKey:node.nodeKey,x:node.position[0],z:node.position[1]}];
  for(let i=0;i<240;i++)t.update(1/60);assert.ok(t.stats.pedestrianYields>0);assert.ok(car.speedMps<.4);
  const remaining=edge.lengthM-(car.distanceM-car.cycle.cumulative[index]);assert.ok(remaining>=4);t.pedestrianProvider=null;
});

test('player receives a throttled risk event near an active simulated crosswalk',()=>{
  const f=fixtures[2],p=new PedestrianSystem({routeId:f.routeId,roads:f.world.roads,sidewalks:f.world.sidewalks,buildings:f.world.buildings,routePath:f.world.drivingPath.coordinatesLocalXZ,intersections:f.intersections.getSignalIntersections(),signalController:f.signals});
  const agent=p.agents.find(a=>a.role==='crossing-pedestrian');agent.state='crossing';agent.x=0;agent.z=0;
  const prev={x:-5,z:0,speedMps:4},cur={x:-1,z:0,speedMps:4};const first=p.checkPlayerRisk(prev,cur),second=p.checkPlayerRisk(prev,cur);
  assert.equal(first[0]?.type,'pedestrian-risk');assert.equal(first[0]?.source,'simulated-educational');assert.equal(second.length,0);assert.equal(p.getStats().playerRiskEvents,1);p.dispose();
});

test('render layer uses instanced organic humanoids and releases scene objects',()=>{
  const f=fixtures[2],scene=new THREE.Scene(),layer=new GeographicPedestrianLayer({scene,routeId:f.routeId,roads:f.world.roads,sidewalks:f.world.sidewalks,buildings:f.world.buildings,routePath:f.world.drivingPath.coordinatesLocalXZ,intersections:f.intersections.getSignalIntersections(),signalController:f.signals,quality:'low'});
  assert.ok(Object.values(layer.meshes).every(m=>m.isInstancedMesh&&m.count>0));assert.ok(layer.group.getObjectByName('simulated educational crosswalk markings'));assert.equal(layer.meshes.torso.geometry.type,'SphereGeometry');
  const pose=new THREE.Matrix4();layer.meshes.upperLeg.getMatrixAt(0,pose);const before=pose.elements.join(',');
  const pedestrianModel=new THREE.Group();const modelMesh=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.2),new THREE.MeshStandardMaterial({name:'luz_verde',color:0x338844}));pedestrianModel.add(modelMesh);layer.setSignalModel(pedestrianModel);
  layer.update(1/30);layer.meshes.upperLeg.getMatrixAt(0,pose);assert.notEqual(pose.elements.join(','),before,'leg transforms animate while walking');
  layer.dispose();assert.equal(scene.children.includes(layer.group),false);assert.equal(layer.system.agents.length,0);
});
