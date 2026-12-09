import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import { site } from "../content/site";
import { Box3, Vector3 } from "three";

const TURN = 0; // change if the model faces the wrong way, e.g. Math.PI
export default function CabinetModel() {
  const { scene } = useGLTF(site.cabinetModel);
  const [scale, position] = useMemo(() => {
    const box = new Box3().setFromObject(scene), c = box.getCenter(new Vector3());
    const s = 4.3 / (box.max.y - box.min.y);
    return [s, [-c.x * s, -box.min.y * s, -c.z * s] as [number, number, number]];
  }, [scene]);
  return <group rotation={[0, TURN, 0]}><primitive object={scene} scale={scale} position={position} /></group>;
}
