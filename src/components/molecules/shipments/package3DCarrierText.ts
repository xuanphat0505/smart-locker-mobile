import * as THREE from "three";
import { FontLoader, type FontData } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import helvetikerBoldData from "../../../../assets/fonts/helvetiker_bold.typeface.json";

const LOGO_TEXT_COLOR = "#FFFFFF";
const TEXT_DEPTH = 0.06;
const TEXT_WIDTH_RATIO = 0.9;
const TEXT_HEIGHT_RATIO = 0.8;
const SURFACE_GAP = 0.003;

// Tên các mesh tạo nên logo Shopee gốc trên hai mặt bên của hộp, mỗi mảng là một mặt
const SHOPEE_LOGO_MESH_GROUPS: readonly (readonly string[])[] = [
  [
    "Line008", "Line009", "Line010", "Line011", "Line012", "Line013", "Line014",
    "Text003", "Text004",
  ],
  [
    "Line015", "Line016", "Line017", "Line018", "Line019", "Line020", "Line021",
    "Text005", "Text006",
  ],
]; 

let cachedFont: ReturnType<FontLoader["parse"]> | null = null;

// Nạp font chữ đậm một lần duy nhất rồi dùng lại cho mọi lần dựng chữ
const getFont = () => {
  if (!cachedFont) {
    cachedFont = new FontLoader().parse(helvetikerBoldData as unknown as FontData);
  }
  return cachedFont;
};

// Kiểm tra hãng có dùng logo Shopee gốc của mô hình hay không
export const isShopeeCarrier = (carrier?: string): boolean =>
  /shopee|spx/i.test(carrier ?? "");

// Gom bounding box của các mesh logo theo từng mặt bên và ẩn các mesh đó đi
const hideLogoGroups = (scene: THREE.Object3D): THREE.Box3[] => {
  scene.updateMatrixWorld(true);

  return SHOPEE_LOGO_MESH_GROUPS.map((names) => {
    const bounds = new THREE.Box3();
    names.forEach((name) => {
      const mesh = scene.getObjectByName(name);
      if (!mesh) return;
      bounds.expandByObject(mesh);
      mesh.visible = false;
    });
    return bounds;
  }).filter((bounds) => !bounds.isEmpty());
};

// Tạo mesh chữ đã căn giữa và co vừa khung rộng cao cho trước, chữ nằm trong mặt phẳng XY
const createFittedTextMesh = (text: string, width: number, height: number) => {
  const geometry = new TextGeometry(text, {
    font: getFont(),
    size: 1,
    depth: TEXT_DEPTH,
    curveSegments: 4,
    bevelEnabled: false,
  });
  geometry.center();
  geometry.computeBoundingBox();

  const textSize = new THREE.Vector3();
  geometry.boundingBox!.getSize(textSize);
  const scale = Math.min(
    (width * TEXT_WIDTH_RATIO) / textSize.x,
    (height * TEXT_HEIGHT_RATIO) / textSize.y,
  );

  const material = new THREE.MeshStandardMaterial({
    color: LOGO_TEXT_COLOR,
    roughness: 0.35,
    metalness: 0.1,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.setScalar(scale);
  return { mesh, scaledDepth: TEXT_DEPTH * scale };
};

// Đặt chữ áp lên mặt hộp tại vị trí logo cũ, hướng chữ đọc được từ phía ngoài mặt đó
const placeTextOnFace = (text: string, faceBounds: THREE.Box3): THREE.Mesh | null => {
  const center = faceBounds.getCenter(new THREE.Vector3());
  const size = faceBounds.getSize(new THREE.Vector3());

  // Mặt logo là phẳng nên trục mỏng nhất chính là pháp tuyến của mặt, chỉ xử lý mặt hướng theo X hoặc Z
  const normalAxis = size.x < size.z ? "x" : "z";
  const normal = new THREE.Vector3();
  normal[normalAxis] = Math.sign(center[normalAxis]) || 1;

  const up = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(up, normal);
  const faceWidth = normalAxis === "x" ? size.z : size.x;

  const { mesh, scaledDepth } = createFittedTextMesh(text, faceWidth, size.y);
  mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, normal));
  mesh.position.copy(center).addScaledVector(normal, scaledDepth / 2 + SURFACE_GAP);
  return mesh;
};

// Thay logo Shopee gốc bằng chữ tên hãng thật ở cả hai mặt bên của mô hình, giữ nguyên logo nếu là hãng Shopee
export const applyCarrierText = (
  scene: THREE.Object3D,
  carrier?: string,
): THREE.Mesh[] => {
  if (isShopeeCarrier(carrier)) return [];

  const faces = hideLogoGroups(scene);
  const text = (carrier ?? "").trim();
  if (!text) return [];

  return faces
    .map((faceBounds) => placeTextOnFace(text, faceBounds))
    .filter((mesh): mesh is THREE.Mesh => mesh !== null);
};
