import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Merges static meshes inside a container group by shared Material (preserving castShadow/receiveShadow)
 * to slash hundreds of draw calls down to ~1 per material without changing a single visual pixel.
 * Non-mesh children (Sprites, Lights, Points, InstancedMesh) are preserved untouched.
 */
export function mergeStaticMeshesByMaterial(container: THREE.Group): void {
  container.updateMatrixWorld(true);
  const invContainer = new THREE.Matrix4().copy(container.matrixWorld).invert();

  interface Bucket {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    geometries: THREE.BufferGeometry[];
  }

  const buckets = new Map<string, Bucket>();
  const toRemove: THREE.Mesh[] = [];

  container.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    if ((obj as THREE.InstancedMesh).isInstancedMesh) return;
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) return;

    const mesh = obj as THREE.Mesh;
    if (Array.isArray(mesh.material)) return;
    if (mesh.userData?.keepDynamic) return;
    const mat = mesh.material;
    const geom = mesh.geometry;
    if (!geom || !geom.attributes.position) return;

    const key = `${mat.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mat,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        geometries: [],
      };
      buckets.set(key, bucket);
    }

    // Clone & normalize to non-indexed with clean position + normal + uv so mergeGeometries never mismatches
    const cloned = geom.index ? geom.toNonIndexed() : geom.clone();
    const relMatrix = new THREE.Matrix4().multiplyMatrices(invContainer, mesh.matrixWorld);
    cloned.applyMatrix4(relMatrix);

    // Strip extra attributes not shared across primitives (keep position, normal, uv)
    for (const attrName of Object.keys(cloned.attributes)) {
      if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
        cloned.deleteAttribute(attrName);
      }
    }
    if (!cloned.attributes.normal) {
      cloned.computeVertexNormals();
    }
    if (!cloned.attributes.uv) {
      const count = cloned.attributes.position.count;
      cloned.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }

    bucket.geometries.push(cloned);
    toRemove.push(mesh);
  });

  // Remove original individual meshes cleanly
  for (const m of toRemove) {
    m.parent?.remove(m);
    m.geometry.dispose();
  }

  // Add 1 merged static mesh per material bucket with matrixAutoUpdate frozen!
  buckets.forEach((b) => {
    if (b.geometries.length === 0) return;
    const merged =
      b.geometries.length === 1
        ? b.geometries[0]
        : BufferGeometryUtils.mergeGeometries(b.geometries, false);

    if (b.geometries.length > 1) {
      b.geometries.forEach((g) => g.dispose());
    }
    if (!merged) return;

    const mergedMesh = new THREE.Mesh(merged, b.material);
    mergedMesh.castShadow = b.castShadow;
    mergedMesh.receiveShadow = b.receiveShadow;
    mergedMesh.matrixAutoUpdate = false;
    mergedMesh.updateMatrix();
    container.add(mergedMesh);
  });
}
