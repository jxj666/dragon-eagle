import * as THREE from 'three';
import type { Team } from '../config';
import { dragonTownLandmarks } from './DragonTownLandmarks';
import { eagleTownLandmarks } from './EagleTownLandmarks';
import { LandmarkParts } from './LandmarkParts';

const landmarkBuilders = { ...dragonTownLandmarks, ...eagleTownLandmarks };
export type TownLandmark = keyof typeof landmarkBuilders;

export const TOWN_LANDMARK_NAMES = {
  tiananmen: '天安门',
  potalaPalace: '布达拉宫',
  templeOfHeaven: '天坛',
  orientalPearl: '东方明珠',
  taipei101: '101 大厦',
  giantWildGoosePagoda: '大雁塔',
  bankOfChinaTower: '中银大厦',
  yanjiaoPhoenixInternational: '凤凰国际',
  empireStateBuilding: '帝国大厦',
  statueOfLiberty: '自由女神像',
  capitol: '国会大厦',
  whiteHouse: '白宫',
  pentagon: '五角大楼',
  washingtonMonument: '华盛顿纪念碑',
  lincolnMemorial: '林肯纪念堂',
  metropolisSuperman: '超人雕像',
} as const satisfies Record<TownLandmark, string>;

export const TOWN_LANDMARK_NAMES_EN: Record<TownLandmark, string> = {
  tiananmen: 'Tiananmen',
  potalaPalace: 'Potala Palace',
  templeOfHeaven: 'Temple of Heaven',
  orientalPearl: 'Oriental Pearl Tower',
  taipei101: 'Taipei 101',
  giantWildGoosePagoda: 'Giant Wild Goose Pagoda',
  bankOfChinaTower: 'Bank of China Tower',
  yanjiaoPhoenixInternational: 'Phoenix International',
  empireStateBuilding: 'Empire State Building',
  statueOfLiberty: 'Statue of Liberty',
  capitol: 'U.S. Capitol',
  whiteHouse: 'White House',
  pentagon: 'Pentagon',
  washingtonMonument: 'Washington Monument',
  lincolnMemorial: 'Lincoln Memorial',
  metropolisSuperman: 'Superman Statue',
};

const landmarksByTeam: Record<Team, readonly TownLandmark[]> = {
  ally: Object.keys(dragonTownLandmarks) as TownLandmark[],
  enemy: Object.keys(eagleTownLandmarks) as TownLandmark[],
};

export function townLandmarks(team: Team, count: number): (TownLandmark | undefined)[] {
  const landmarks: (TownLandmark | undefined)[] = [...landmarksByTeam[team]];
  // 空位和地标一起洗牌，让地标在地图上随机分布。
  while (landmarks.length < count) landmarks.push(undefined);
  for (let index = landmarks.length - 1; index > 0; index--) {
    const other = THREE.MathUtils.randInt(0, index);
    [landmarks[index], landmarks[other]] = [landmarks[other], landmarks[index]];
  }
  return landmarks.slice(0, count);
}

const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
const geometries = new Map<TownLandmark, THREE.BufferGeometry>();

export function createTownLandmark(landmark: TownLandmark): THREE.Mesh {
  let geometry = geometries.get(landmark);
  if (!geometry) {
    const parts = new LandmarkParts();
    landmarkBuilders[landmark](parts);
    geometry = parts.merge();
    geometry.computeBoundingBox();
    geometry.translate(0, -geometry.boundingBox!.min.y, 0);
    geometries.set(landmark, geometry);
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = landmark;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
