import {
  BoxGeometry, CapsuleGeometry, CylinderGeometry, DirectionalLight, Group,
  HemisphereLight, Mesh, MeshStandardMaterial, SphereGeometry, Vector3
} from "three"

export function galleryBiplane(scene) {
  const aircraft = new Group()
  aircraft.visible = false
  scene.add(aircraft)

  const blue = 0x173da2
  const ivory = 0xffe9b9
  const metal = 0x293449
  const wood = 0x96502a

  function part(geometry, color, x, y, z, parent = aircraft) {
    const mesh = new Mesh(geometry, new MeshStandardMaterial({ color, roughness: .48, fog: false }))
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }

  function strut(from, to, radius, color) {
    const start = new Vector3(...from)
    const end = new Vector3(...to)
    const axis = end.clone().sub(start)
    const center = start.addScaledVector(axis, .5)
    const mesh = part(new CylinderGeometry(radius, radius, axis.length(), 8), color, ...center)
    mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), axis.normalize())
  }

  const fuselage = part(new SphereGeometry(1, 24, 16), blue, 0, 0, 0)
  fuselage.scale.set(15, 17, 76)
  const engine = part(new CylinderGeometry(15, 16, 23, 24), ivory, 0, 0, -61)
  engine.rotation.x = Math.PI / 2
  const cockpit = part(new SphereGeometry(1, 16, 10), metal, 0, 14, 14)
  cockpit.scale.set(10, 5, 16)
  const headrest = part(new SphereGeometry(1, 16, 10), blue, 0, 16, 29)
  headrest.scale.set(9, 9, 13)

  function wing(span, chord, y, z, color) {
    const foil = part(new CapsuleGeometry(chord / 2, span - chord, 6, 20), color, 0, y, z)
    foil.rotation.z = Math.PI / 2
    foil.scale.x = .22
  }
  wing(220, 43, 32, -20, ivory)
  wing(188, 38, -13, -9, blue)
  wing(68, 24, 0, 63, ivory)
  const fin = part(new SphereGeometry(1, 16, 10), blue, 0, 11, 67)
  fin.scale.set(3, 20, 16)

  for (const side of [-1, 1]) {
    const outer = 64 * side
    strut([outer, -13, -20], [outer, 32, -31], 1.7, wood)
    strut([outer, -13, 4], [outer, 32, -10], 1.7, wood)
    strut([outer, -13, 4], [outer, 32, -31], .5, metal)
    strut([12 * side, 8, -8], [26 * side, 32, -17], 1.5, metal)
    strut([10 * side, -7, -32], [26 * side, -33, -34], 2, metal)
    const tire = part(new CylinderGeometry(9, 9, 5, 20), metal, 26 * side, -33, -34)
    tire.rotation.z = Math.PI / 2
  }
  const propeller = new Group()
  propeller.position.z = -75
  aircraft.add(propeller)
  const blade = part(new BoxGeometry(4, 52, 2), wood, 0, 0, -2, propeller)
  blade.rotation.z = .17
  part(new SphereGeometry(4.5, 14, 10), ivory, 0, 0, -4, propeller)

  scene.add(new HemisphereLight(0xfff0d7, 0x949dbd, 2))
  const sunlight = new DirectionalLight(0xffeedc, 2.4)
  sunlight.position.set(1, 3, 2)
  scene.add(sunlight)
  return { aircraft, propeller }
}
