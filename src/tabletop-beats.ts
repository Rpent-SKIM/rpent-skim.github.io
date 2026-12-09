export const tabletopBeats = [
  { name: 'Read task', action: 'Read the three destinations', memory: 'Ring → A · Cube → B · Cylinder → C', key: true },
  { name: 'Pick ring', action: 'Grip and lift the ring', memory: 'Ring grasped', key: false },
  { name: 'Place ring', action: 'Carry the ring to A and release', memory: 'Ring in A · placement recorded', key: false },
  { name: 'Pick cube', action: 'Grip and lift the cube', memory: 'Ring in A · cube grasped', key: true },
  { name: 'Place cube', action: 'Carry the cube to B and release', memory: 'Cube in B · placement recorded', key: false },
  { name: 'Pick cylinder', action: 'Grip and lift the cylinder', memory: 'Cube in B · cylinder grasped', key: true },
  { name: 'Place cylinder', action: 'Carry the cylinder to C and release', memory: 'Cylinder in C · placement recorded', key: false },
  { name: 'Verify placements', action: 'Check all three destinations', memory: 'Ring in A · Cube in B · Cylinder in C', key: true },
  { name: 'Finish', action: 'Return the gripper to rest', memory: 'All three placements verified', key: false },
] as const;

export const placementFraction = .80;
export const tabletopWidth = 820;
export const tabletopHeight = 420;

export function placedCount(time: number) {
  return [2, 4, 6].filter(step => time >= step + placementFraction).length;
}
