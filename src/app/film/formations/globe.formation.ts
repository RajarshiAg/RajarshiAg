// Coverage. A solid globe turning with scroll. The first markets are lit from the
// start, then the light spreads out from them over all three regions.

import type { Formation } from '../../types/formation';
import { TAU, clamp, fract, gauss, mix, smoothstep } from '../math.film';
import { MAP_COLUMNS, MAP_ROWS, globeCells } from './globe-map';

// Map kinds. Kinds above LAND belong to a region, kinds above APAC are the first markets.
const SEA = 0;
const LAND = 1;
const EMEA = 3;
const APAC = 4;
const UK_AND_DACH = 6;

const GLOBE_TILT = 0.34;
const GLOBE_ROLL = 0.2;
const GLOBE_RADIUS = 0.9;
/** Used until a grain other than the first says how many grains there are. */
const DEFAULT_GRAIN_COUNT = 13500;
/** The graticule has a line every 30 degrees. */
const GRID_STEP = Math.PI / 6;

/** Where a region's light starts, how far it has to reach, and when it spreads. */
function regionLight(
  latitudeDegrees: number,
  longitudeDegrees: number,
  reach: number,
  from: number,
  to: number,
) {
  const latitude = (latitudeDegrees * Math.PI) / 180;
  const longitude = (longitudeDegrees * Math.PI) / 180;
  return {
    x: Math.cos(latitude) * Math.cos(longitude),
    y: Math.cos(latitude) * Math.sin(longitude),
    z: Math.sin(latitude),
    reach,
    from,
    to,
  };
}

type RegionLight = ReturnType<typeof regionLight>;

const AMERICAS_LIGHT = regionLight(39, -96, 1.15, 0.31, 0.42);
const EMEA_LIGHT = regionLight(50, 9, 1.6, 0.39, 0.55);
const APAC_LIGHT = regionLight(28, 66, 1.95, 0.51, 0.68);

// Rows of latitude, each holding only the stretch that can face the viewer, so
// every grain is on the near side at one even spacing whatever the grain count.
// Each array is indexed by grain.
const rows = {
  total: 0,
  latitude: new Float32Array(0),
  /** The grain's place along its row, 0..1. */
  place: new Float32Array(0),
  /** Half the width of the row, in radians of longitude. */
  halfWidth: new Float32Array(0),
};

const rowLatitude = (row: number, rowCount: number): number =>
  Math.PI / 2 - ((row + 0.5) / rowCount) * Math.PI;

function layRows(total: number): void {
  const rowCount = Math.round(Math.PI / Math.sqrt(TAU / total));
  const halfWidths: number[] = [];
  const lengthBefore = [0];
  for (let row = 0; row < rowCount; row++) {
    const latitude = rowLatitude(row, rowCount);
    halfWidths.push(Math.acos(clamp(-Math.tan(latitude) * Math.tan(GLOBE_TILT), -1, 1)));
    lengthBefore.push(lengthBefore[row] + halfWidths[row] * Math.cos(latitude));
  }

  rows.total = total;
  rows.latitude = new Float32Array(total);
  rows.place = new Float32Array(total);
  rows.halfWidth = new Float32Array(total);
  // Each row gets grains in proportion to its length.
  for (let row = 0; row < rowCount; row++) {
    const first = Math.round((lengthBefore[row] / lengthBefore[rowCount]) * total);
    const end = Math.round((lengthBefore[row + 1] / lengthBefore[rowCount]) * total);
    for (let index = first; index < end; index++) {
      rows.latitude[index] = rowLatitude(row, rowCount);
      rows.place[index] = (index - first + 0.5) / (end - first);
      rows.halfWidth[index] = halfWidths[row];
    }
  }
}

function mapKind(latitude: number, longitude: number): number {
  const row = clamp(Math.floor((0.5 - latitude / Math.PI) * MAP_ROWS), 0, MAP_ROWS - 1);
  const column = Math.floor(fract(longitude / TAU + 0.5) * MAP_COLUMNS) % MAP_COLUMNS;
  return globeCells[row * MAP_COLUMNS + column];
}

function lightFor(kind: number): RegionLight {
  if (kind === APAC) return APAC_LIGHT;
  return kind === EMEA || kind === UK_AND_DACH ? EMEA_LIGHT : AMERICAS_LIGHT;
}

/** The angle from where a region's light starts to a point on the globe. */
function distanceFromLight(
  light: RegionLight,
  cosLatitude: number,
  sinLatitude: number,
  longitude: number,
): number {
  const dot =
    cosLatitude * Math.cos(longitude) * light.x +
    cosLatitude * Math.sin(longitude) * light.y +
    sinLatitude * light.z;
  return Math.acos(clamp(dot, -1, 1));
}

/** The extra brightness on a graticule line. */
function gridGlow(latitude: number, longitude: number, cosLatitude: number): number {
  const meridian = Math.abs(fract(longitude / GRID_STEP + 0.5) - 0.5) * cosLatitude;
  const parallel = Math.abs(fract(latitude / GRID_STEP + 0.5) - 0.5);
  return Math.min(meridian, parallel) < 0.025 ? 0.09 : 0;
}

export const globe: Formation = (index, share, seed, progress, grain) => {
  const total = share ? Math.round(index / share) : rows.total || DEFAULT_GRAIN_COUNT;
  if (rows.total !== total) layRows(total);

  const latitude = rows.latitude[index];
  const halfWidth = rows.halfWidth[index];
  // The longitude at the centre of the view.
  const facing = -1.2 + 0.7 * progress + 2.5 * smoothstep(0.25, 0.8, progress);
  // A grain that turns out of sight on the left comes back in on the right.
  const fromCentre = (fract(rows.place[index] - facing / (2 * halfWidth)) * 2 - 1) * halfWidth;
  const cosLatitude = Math.cos(latitude);
  const sinLatitude = Math.sin(latitude);
  const longitude = facing + fromCentre;
  const kind = mapKind(latitude, longitude);

  // The point on the unit ball, then tipped towards the viewer.
  const x = cosLatitude * Math.sin(fromCentre);
  const flatZ = cosLatitude * Math.cos(fromCentre);
  const y = sinLatitude * Math.cos(GLOBE_TILT) - flatZ * Math.sin(GLOBE_TILT);
  const z = Math.max(0, flatZ * Math.cos(GLOBE_TILT) + sinLatitude * Math.sin(GLOBE_TILT));

  let lit = 0;
  let edge = 0;
  if (kind > LAND) {
    const light = lightFor(kind);
    const distance = distanceFromLight(light, cosLatitude, sinLatitude, longitude) / light.reach;
    const front = smoothstep(light.from, light.to, progress) * 1.15;
    lit = kind > APAC ? 1 : smoothstep(distance - 0.02, distance + 0.1, front);
    // The bright rim of the spreading light.
    edge = front > 0 && front < 1.15 ? gauss(distance, front - 0.05, 0.07) : 0;
  }

  // Light from the upper left gives the ball its roundness.
  const sun = clamp(z * 0.72 - x * 0.42 + y * 0.42);
  const grid = gridGlow(latitude, longitude, cosLatitude);
  if (kind !== SEA) {
    grain.brightness =
      mix(0.33 + sun * 0.35, 0.93 + sun * 0.27, lit) + edge * 0.25 + (seed.d - 0.5) * 0.08;
  } else {
    grain.brightness = 0.09 + sun * 0.1 + grid + 0.2 * smoothstep(0.3, 0.05, z);
  }

  // Land stands a little proud of the sea, and lit land a little more.
  const radius = GLOBE_RADIUS * (kind !== SEA ? 1.012 + lit * 0.02 : 1);
  grain.x = (x * Math.cos(GLOBE_ROLL) - y * Math.sin(GLOBE_ROLL)) * radius;
  grain.y = -(y * Math.cos(GLOBE_ROLL) + x * Math.sin(GLOBE_ROLL)) * radius;
  grain.size = (kind !== SEA ? 1.12 : 0.98) * mix(0.75, 1, smoothstep(0, 0.5, z));
};
