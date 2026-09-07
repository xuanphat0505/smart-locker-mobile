/* eslint-disable react/no-unknown-property */
import React, { Suspense, useRef, useMemo } from "react";
import { View, Text } from "react-native";
import { Canvas, useFrame } from "@react-three/fiber/native";
import { useGLTF } from "@react-three/drei/native";
import * as THREE from "three";
import defaultPackageModel from "../../../../assets/models/package-2.glb";

// Nạp trước mô hình 3D vào bộ nhớ đệm RAM ngay khi ứng dụng nạp module
useGLTF.preload(defaultPackageModel as unknown as string);

interface Package3DBoxProps {
  carrier?: string;
  trackingCode?: string;
  modelSource?: any;
}

interface ModelErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ModelErrorBoundaryState {
  hasError: boolean;
}

const CARDBOARD_COLOR = "#C68B59";
const TAPE_COLOR = "#D9A066";
const LABEL_BG_COLOR = "#F4EBD9";
const BRAND_AMBER_COLOR = "#FF6A00";
const SHOPEE_BOX_COLOR = "#B34D0F";
const SHOPEE_TAPE_COLOR = "#FFFFFF";

// Lớp bắt lỗi khi nạp mô hình 3D để tự động chuyển sang mô hình dự phòng
class ModelErrorBoundary extends React.Component<
  ModelErrorBoundaryProps,
  ModelErrorBoundaryState
> {
  constructor(props: ModelErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  // Ghi nhận cảnh báo khi có lỗi nạp tài nguyên 3D
  componentDidCatch(error: unknown) {
    console.warn(
      "Lỗi khi nạp mô hình 3D .glb, tự động dùng mô hình dự phòng:",
      error,
    );
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Component thiết lập hệ thống ánh sáng studio cho vật thể 3D
function StudioLighting() {
  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} castShadow />
      <directionalLight position={[-4, 3, -3]} intensity={0.8} />
      <pointLight
        position={[0, -2, 2]}
        intensity={1.5}
        color={BRAND_AMBER_COLOR}
      />
    </>
  );
}

// Component hiển thị mô hình 3D thực tế từ file .glb được tải về
function ModelPackage({ modelSource }: { modelSource: any }) {
  const gltf = useGLTF(modelSource) as unknown as { scene: THREE.Group };
  const groupRef = useRef<THREE.Group>(null);

  // Chuẩn hóa tâm và tỷ lệ mô hình để luôn vừa vặn trong khung camera
  const normalizedScene = useMemo(() => {
    if (!gltf?.scene) return null;
    const cloned = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    // Kích thước chuẩn hiển thị trong khung camera
    const scale = maxDim > 0 ? 1.95 / maxDim : 1;
    cloned.position.set(
      -center.x * scale,
      -center.y * scale,
      -center.z * scale,
    );
    cloned.scale.set(scale, scale, scale);

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const name = (mesh.name || "").toLowerCase();

        const isTapeOrDetail =
          name.includes("keo") ||
          name.includes("text") ||
          name.includes("line") ||
          name.includes("tape");

        // Đẩy thứ tự render các chi tiết nổi lên sau thân hộp
        mesh.renderOrder = isTapeOrDetail ? 1 : 0;

        // Kiểm tra xem vật liệu hiện tại có bị mất màu thành đen do lỗi fallback không
        const currentMat = (
          Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
        ) as THREE.MeshStandardMaterial;

        const isBlackOrMissing =
          !currentMat ||
          (currentMat.color &&
            currentMat.color.r === 0 &&
            currentMat.color.g === 0 &&
            currentMat.color.b === 0 &&
            !currentMat.map);

        if (isBlackOrMissing) {
          // Gán lại màu sắc từ file mtl gốc đồng thời xử lý offset tránh chớp giật bề mặt
          mesh.material = new THREE.MeshStandardMaterial({
            color: isTapeOrDetail ? SHOPEE_TAPE_COLOR : SHOPEE_BOX_COLOR,
            roughness: isTapeOrDetail ? 0.35 : 0.65,
            metalness: isTapeOrDetail ? 0.1 : 0.05,
            side: THREE.DoubleSide,
            polygonOffset: isTapeOrDetail,
            polygonOffsetFactor: isTapeOrDetail ? -2 : 0,
            polygonOffsetUnits: isTapeOrDetail ? -2 : 0,
          });
        } else if (mesh.material) {
          const materials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          materials.forEach((mat) => {
            mat.side = THREE.DoubleSide;
            if (isTapeOrDetail) {
              mat.polygonOffset = true;
              mat.polygonOffsetFactor = -2;
              mat.polygonOffsetUnits = -2;
            }
          });
        }
      }
    });

    return cloned;
  }, [gltf?.scene]);

  // Cập nhật góc xoay và độ lơ lửng của hộp theo từng khung hình
  useFrame((state) => {
    if (!groupRef.current) return;
    const elapsedTime = state.clock.getElapsedTime();
    groupRef.current.rotation.y = elapsedTime * 0.7;
    // Đẩy cao tâm hộp lên trên để tránh bị che bởi badge ở góc dưới khi xoay
    groupRef.current.position.y = 0.28 + Math.sin(elapsedTime * 2) * 0.05;
    groupRef.current.rotation.x = 0.25 + Math.sin(elapsedTime * 1.2) * 0.04;
  });

  if (!normalizedScene) return null;

  return (
    <group ref={groupRef}>
      <primitive object={normalizedScene} />
    </group>
  );
}

// Component mô phỏng khối bưu phẩm dạng hộp carton 3D dự phòng khi file glb chưa sẵn sàng
function ProceduralPackage({
  carrier = "SHOPEE EXPRESS",
}: {
  carrier?: string;
}) {
  const groupRef = useRef<THREE.Group>(null);

  // Cập nhật góc xoay và độ lơ lửng của hộp theo từng khung hình
  useFrame((state) => {
    if (!groupRef.current) return;
    const elapsedTime = state.clock.getElapsedTime();
    groupRef.current.rotation.y = elapsedTime * 0.7;
    // Đẩy cao tâm hộp lên trên tương tự mô hình chính
    groupRef.current.position.y = 0.28 + Math.sin(elapsedTime * 2) * 0.05;
    groupRef.current.rotation.x = 0.25 + Math.sin(elapsedTime * 1.2) * 0.05;
    groupRef.current.rotation.z = Math.cos(elapsedTime * 1.2) * 0.03;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Khối thân hộp carton chính */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.8, 1.2, 1.3]} />
        <meshStandardMaterial
          color={CARDBOARD_COLOR}
          roughness={0.7}
          metalness={0.05}
        />
      </mesh>

      {/* Dải băng dính niêm phong chạy dọc thân trên và cạnh hộp */}
      <mesh position={[0, 0.605, 0]}>
        <boxGeometry args={[0.35, 0.01, 1.31]} />
        <meshStandardMaterial color={TAPE_COLOR} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.655]}>
        <boxGeometry args={[0.35, 1.21, 0.01]} />
        <meshStandardMaterial color={TAPE_COLOR} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, -0.655]}>
        <boxGeometry args={[0.35, 1.21, 0.01]} />
        <meshStandardMaterial color={TAPE_COLOR} roughness={0.4} />
      </mesh>

      {/* Nhãn dán vận chuyển dán trên mặt trước của hộp */}
      <mesh position={[0.45, 0.15, 0.658]}>
        <boxGeometry args={[0.55, 0.4, 0.01]} />
        <meshStandardMaterial color={LABEL_BG_COLOR} roughness={0.9} />
      </mesh>

      {/* Vạch mã barcode tượng trưng trên nhãn dán */}
      <mesh position={[0.45, 0.05, 0.665]}>
        <boxGeometry args={[0.4, 0.08, 0.005]} />
        <meshStandardMaterial color="#222222" roughness={0.9} />
      </mesh>
      <mesh position={[0.45, 0.22, 0.665]}>
        <boxGeometry args={[0.35, 0.04, 0.005]} />
        <meshStandardMaterial color={BRAND_AMBER_COLOR} roughness={0.5} />
      </mesh>
    </group>
  );
}

// Component giao diện chính hiển thị bưu kiện 3D tương tác trong thẻ chi tiết
export function Package3DBox({
  carrier = "Shopee Express",
  trackingCode,
  modelSource = defaultPackageModel,
}: Package3DBoxProps) {
  return (
    <View className="my-4 rounded-3xl bg-surface-elevated/40 border border-outline/50 overflow-hidden relative">
      {/* Vùng vẽ đồ họa 3D React Three Fiber hiển thị tức thời không có độ trễ */}
      <View className="h-[225px] w-full items-center justify-center">
        <Canvas
          camera={{ position: [0, 0.7, 3.8], fov: 40, near: 0.1, far: 50 }}
          style={{ width: "100%", height: "100%" }}
        >
          <StudioLighting />
          <Suspense fallback={<ProceduralPackage carrier={carrier} />}>
            <ModelErrorBoundary
              fallback={<ProceduralPackage carrier={carrier} />}
            >
              <ModelPackage modelSource={modelSource} />
            </ModelErrorBoundary>
          </Suspense>
        </Canvas>
      </View>

      {/* Nhãn đơn vị vận chuyển đính kèm ở góc dưới thẻ */}
      <View className="absolute bottom-3 left-4 right-4 flex-row items-center justify-between pointer-events-none">
        <View className="flex-row items-center bg-surface/80 border border-outline/40 px-2.5 py-1 rounded-full backdrop-blur-sm">
          <View className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5" />
          <Text className="text-[11px] font-hanken-bold text-white uppercase tracking-wider">
            {carrier}
          </Text>
        </View>
      </View>
    </View>
  );
}
