import * as THREE from 'three';

/** Shared, explicitly synthetic signs for the isolated technical exercise. */
export class TrainingRoadSignLayer {
  constructor(scene, signs = []) {
    this.scene = scene; this.root = new THREE.Group(); this.root.name = 'simulated-training-road-signs';
    this.root.userData.source = 'simulated-educational'; this.root.userData.osmVerified = false;
    this.geometries = []; this.materials = []; this.textures = [];
    for (const sign of signs) {
      if (sign.type === 'STOP') this.addStop(sign);
      if (sign.type === 'YIELD') this.addYield(sign);
      if (['SPEED_LIMIT', 'NO_TURN', 'CROSSWALK', 'INTERSECTION_WARNING'].includes(sign.type)) this.addTrainingSign(sign);
    }
    scene.add(this.root);
  }
  addStop(sign) {
    const poleGeometry = new THREE.CylinderGeometry(0.055, 0.07, 2.55, 8); this.geometries.push(poleGeometry);
    const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x777d80, roughness: 0.75 }); this.materials.push(poleMaterial);
    const pole = new THREE.Mesh(poleGeometry, poleMaterial); pole.position.set(5.7, 1.28, sign.position[1] + 2.6); this.root.add(pole);
    const shape = new THREE.Shape();
    for (let index = 0; index < 8; index += 1) {
      const angle = Math.PI / 8 + index * Math.PI / 4, x = Math.cos(angle) * 0.72, y = Math.sin(angle) * 0.72;
      if (index === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    const plateGeometry = new THREE.ShapeGeometry(shape); this.geometries.push(plateGeometry);
    const plateMaterial = new THREE.MeshStandardMaterial({ color: 0xc52e35, side: THREE.DoubleSide, roughness: 0.6 }); this.materials.push(plateMaterial);
    const plate = new THREE.Mesh(plateGeometry, plateMaterial); plate.position.set(5.7, 2.15, sign.position[1] + 2.6); this.root.add(plate);
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128;
    const context = canvas.getContext('2d'); context.clearRect(0, 0, 256, 128); context.fillStyle = '#fff'; context.font = 'bold 54px sans-serif';
    context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText('PARE', 128, 66);
    const texture = new THREE.CanvasTexture(canvas); this.textures.push(texture);
    const textGeometry = new THREE.PlaneGeometry(0.93, 0.46); this.geometries.push(textGeometry);
    const textMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide }); this.materials.push(textMaterial);
    const text = new THREE.Mesh(textGeometry, textMaterial); text.position.set(5.7, 2.15, sign.position[1] + 2.625); this.root.add(text);
    this.addLine(sign.position[1]);
    this.root.userData.signs = [...(this.root.userData.signs ?? []), { ...sign, source: 'simulated-educational', verified: false }];
  }
  addYield(sign) {
    const z = sign.position[1] + 1.4;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 2.35, 8),
      new THREE.MeshStandardMaterial({ color: 0x777d80, roughness: 0.75 }));
    this.geometries.push(pole.geometry); this.materials.push(pole.material);
    pole.position.set(5.7, 1.18, z); pole.name = `simulated-yield-pole:${sign.id}`; this.root.add(pole);
    const triangle = (radius, material, y) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, radius); shape.lineTo(-radius * 0.94, -radius * 0.72); shape.lineTo(radius * 0.94, -radius * 0.72); shape.closePath();
      const geometry = new THREE.ShapeGeometry(shape); this.geometries.push(geometry);
      const mesh = new THREE.Mesh(geometry, material); mesh.position.set(5.7, y, z); mesh.name = 'simulated CEDA triangular sign'; this.root.add(mesh); return mesh;
    };
    const border = new THREE.MeshBasicMaterial({ color: 0xc52e35, side: THREE.DoubleSide }); this.materials.push(border);
    const face = new THREE.MeshBasicMaterial({ color: 0xf8f6ef, side: THREE.DoubleSide }); this.materials.push(face);
    triangle(0.78, border, 2.08); const faceMesh = triangle(0.64, face, 2.08); faceMesh.position.z += 0.014;
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128;
    const context = canvas.getContext('2d'); context.clearRect(0, 0, 256, 128); context.fillStyle = '#171717';
    context.font = 'bold 48px sans-serif'; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText('CEDA', 128, 68);
    const texture = new THREE.CanvasTexture(canvas); this.textures.push(texture);
    const geometry = new THREE.PlaneGeometry(0.94, 0.42); this.geometries.push(geometry);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide }); this.materials.push(material);
    const label = new THREE.Mesh(geometry, material); label.position.set(5.7, 1.96, z + 0.04); label.name = `simulated-yield-label:${sign.id}`; this.root.add(label);
    const lineGeometry = new THREE.PlaneGeometry(10, 0.12); this.geometries.push(lineGeometry);
    const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xe5e0ce }); this.materials.push(lineMaterial);
    const line = new THREE.Mesh(lineGeometry, lineMaterial); line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.026, sign.position[1]); line.name = `simulated-yield-decision-line:${sign.id}`; line.userData.trainingOnly = true; this.root.add(line);
    this.root.userData.signs = [...(this.root.userData.signs ?? []), { ...sign, source: 'simulated-educational', verified: false }];
  }
  addTrainingSign(sign) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 2.3, 8),
      new THREE.MeshStandardMaterial({ color: 0x777d80, roughness: 0.75 }));
    this.geometries.push(pole.geometry); this.materials.push(pole.material);
    pole.position.set(5.7, 1.15, sign.position[1]); pole.name = `simulated-sign-pole:${sign.id}`; this.root.add(pole);
    const x = 5.7, z = sign.position[1] + 1.35, y = 2.0;
    if (sign.type === 'SPEED_LIMIT' || sign.type === 'NO_TURN') {
      const outer = new THREE.Mesh(new THREE.CircleGeometry(0.68, 32), new THREE.MeshBasicMaterial({ color: 0xc52e35, side: THREE.DoubleSide }));
      const inner = new THREE.Mesh(new THREE.CircleGeometry(0.54, 32), new THREE.MeshBasicMaterial({ color: 0xf8f6ef, side: THREE.DoubleSide }));
      this.track(outer, x, y, z, sign); this.track(inner, x, y, z + 0.012, sign);
    } else {
      const shape = new THREE.Shape(); shape.moveTo(0, 0.75); shape.lineTo(0.75, 0); shape.lineTo(0, -0.75); shape.lineTo(-0.75, 0); shape.closePath();
      const geometry = new THREE.ShapeGeometry(shape); this.geometries.push(geometry);
      const material = new THREE.MeshBasicMaterial({ color: 0xf2ca51, side: THREE.DoubleSide }); this.materials.push(material);
      const plate = new THREE.Mesh(geometry, material); plate.position.set(x, y, z); plate.name = `simulated-warning-sign:${sign.id}`; this.root.add(plate);
      plate.userData = { ...sign, source: 'simulated-educational', verified: false };
    }
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128;
    const context = canvas.getContext('2d'); context.clearRect(0, 0, 256, 128);
    context.fillStyle = sign.type === 'SPEED_LIMIT' || sign.type === 'NO_TURN' ? '#151719' : '#272411';
    context.font = sign.label.length > 5 ? 'bold 29px sans-serif' : 'bold 48px sans-serif';
    context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText(sign.label, 128, 64);
    const texture = new THREE.CanvasTexture(canvas); this.textures.push(texture);
    const textGeometry = new THREE.PlaneGeometry(1.0, 0.5); this.geometries.push(textGeometry);
    const textMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide }); this.materials.push(textMaterial);
    const text = new THREE.Mesh(textGeometry, textMaterial); text.position.set(x, y, z + 0.026); text.name = `simulated-sign-label:${sign.id}`;
    text.userData = { ...sign, source: 'simulated-educational', verified: false }; this.root.add(text);
    this.root.userData.signs = [...(this.root.userData.signs ?? []), { ...sign, source: 'simulated-educational', verified: false }];
  }
  track(mesh, x, y, z, sign) {
    this.geometries.push(mesh.geometry); this.materials.push(mesh.material); mesh.position.set(x, y, z);
    mesh.userData = { ...sign, source: 'simulated-educational', verified: false }; this.root.add(mesh);
  }
  addLine(lineZ) {
    const geometry = new THREE.PlaneGeometry(10, 0.16); this.geometries.push(geometry);
    const material = new THREE.MeshBasicMaterial({ color: 0xf2f0df }); this.materials.push(material);
    const line = new THREE.Mesh(geometry, material); line.rotation.x = -Math.PI / 2; line.position.set(0, 0.025, lineZ);
    line.name = 'simulated stop line'; line.userData.trainingOnly = true; this.root.add(line);
  }
  dispose() {
    this.root.removeFromParent(); this.scene.remove(this.root);
    for (const geometry of this.geometries) geometry.dispose();
    for (const material of this.materials) material.dispose();
    for (const texture of this.textures) texture.dispose();
    this.geometries.length = this.materials.length = this.textures.length = 0;
  }
}
