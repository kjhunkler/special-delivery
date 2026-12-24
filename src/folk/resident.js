import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { makePortrait } from "./portrait.js";
import { makeOutfit } from "./outfit.js";
import { makeSign } from "./signs.js";

// The modeller builds every piece in joint-local coordinates. Bind each
// vertex rigidly to that joint, with no rest-pose offset. This makes the
// entire articulated costume and hair one draw, plus one for the face.
function bindParts(hero, face) {
  const parts = [];
  hero.traverse((m) => {
    if (m.isMesh && m !== face) parts.push(m);
  });
  const joints = parts.map((m) => m.parent);
  const geometries = parts.map((part, i) => {
    const g = part.geometry;
    const n = g.attributes.position.count;
    const indices = new Uint8Array(n * 4);
    const weights = new Uint8Array(n * 4);
    for (let j = 0; j < n; j++) {
      indices[4 * j] = i;
      weights[4 * j] = 1;
    }
    g.setAttribute("skinIndex", new T.BufferAttribute(indices, 4));
    g.setAttribute("skinWeight", new T.BufferAttribute(weights, 4));
    part.removeFromParent();
    return g;
  });
  const body = new T.SkinnedMesh(
    mergeGeometries(geometries),
    parts[0].material,
  );
  const bones = new T.Skeleton(
    joints,
    joints.map(() => new T.Matrix4()),
  );
  body.bind(bones, new T.Matrix4());
  // Includes the tallest hat at the top of a jump and outstretched arms.
  body.boundingSphere = new T.Sphere(new T.Vector3(0, 1.34, 0), 1.84);
  body.castShadow = body.receiveShadow = true;
  hero.add(body);
  return body;
}

export function makeResident(parent, person) {
  const rig = makeOutfit(parent, person);
  const { head, hero } = rig;
  hero.name = person.name;
  const face = makePortrait(head, person);
  const hat = head.children.find((o) => o.isMesh && o !== face.surface);
  hat.geometry.computeBoundingBox();
  const crown = 1.614 + hat.geometry.boundingBox.max.y;
  const body = bindParts(hero, face.surface);
  const sign = makeSign(hero, rig.root, crown);
  return { ...rig, face, body, crown, sign };
}
