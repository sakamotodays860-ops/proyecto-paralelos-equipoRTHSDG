// WGS84 / UTM zone 20S (EPSG:32720), limited to its documented area of use.
const A = 6378137;
const F = 1 / 298.257223563;
const K0 = 0.9996;
const E2 = F * (2 - F);
const EP2 = E2 / (1 - E2);
const LON0 = -63 * Math.PI / 180;
const FALSE_EASTING = 500000;
const FALSE_NORTHING = 10000000;

const finite = (...values) => values.every(Number.isFinite);
const rad = (degrees) => degrees * Math.PI / 180;
const deg = (radians) => radians * 180 / Math.PI;

function meridionalArc(phi) {
  const e4 = E2 ** 2, e6 = E2 ** 3;
  return A * ((1 - E2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * phi
    - (3 * E2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * Math.sin(2 * phi)
    + (15 * e4 / 256 + 45 * e6 / 1024) * Math.sin(4 * phi)
    - (35 * e6 / 3072) * Math.sin(6 * phi));
}

export function wgs84ToUtm20S(lon, lat) {
  if (!finite(lon, lat) || lon < -66 || lon > -60 || lat < -80 || lat >= 0) {
    throw new RangeError('Coordinate is outside the verified EPSG:32720 area of use');
  }
  const phi = rad(lat), lambda = rad(lon);
  const sinPhi = Math.sin(phi), cosPhi = Math.cos(phi), tanPhi = Math.tan(phi);
  const n = A / Math.sqrt(1 - E2 * sinPhi ** 2);
  const t = tanPhi ** 2;
  const c = EP2 * cosPhi ** 2;
  const aa = cosPhi * (lambda - LON0);
  const easting = FALSE_EASTING + K0 * n * (aa + (1 - t + c) * aa ** 3 / 6
    + (5 - 18 * t + t ** 2 + 72 * c - 58 * EP2) * aa ** 5 / 120);
  const northing = FALSE_NORTHING + K0 * (meridionalArc(phi) + n * tanPhi * (aa ** 2 / 2
    + (5 - t + 9 * c + 4 * c ** 2) * aa ** 4 / 24
    + (61 - 58 * t + t ** 2 + 600 * c - 330 * EP2) * aa ** 6 / 720));
  return { easting, northing, crs: 'EPSG:32720' };
}

export function utm20SToWgs84(easting, northing) {
  if (!finite(easting, northing) || easting < 100000 || easting > 900000 || northing < 0 || northing > FALSE_NORTHING) {
    throw new RangeError('UTM coordinate is outside the supported EPSG:32720 range');
  }
  const m = (northing - FALSE_NORTHING) / K0;
  const mu = m / (A * (1 - E2 / 4 - 3 * E2 ** 2 / 64 - 5 * E2 ** 3 / 256));
  const e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
  const phi1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu)
    + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu)
    + 151 * e1 ** 3 / 96 * Math.sin(6 * mu) + 1097 * e1 ** 4 / 512 * Math.sin(8 * mu);
  const sinPhi = Math.sin(phi1), cosPhi = Math.cos(phi1), tanPhi = Math.tan(phi1);
  const n1 = A / Math.sqrt(1 - E2 * sinPhi ** 2);
  const r1 = A * (1 - E2) / (1 - E2 * sinPhi ** 2) ** 1.5;
  const t1 = tanPhi ** 2;
  const c1 = EP2 * cosPhi ** 2;
  const d = (easting - FALSE_EASTING) / (n1 * K0);
  const latitude = phi1 - n1 * tanPhi / r1 * (d ** 2 / 2
    - (5 + 3 * t1 + 10 * c1 - 4 * c1 ** 2 - 9 * EP2) * d ** 4 / 24
    + (61 + 90 * t1 + 298 * c1 + 45 * t1 ** 2 - 252 * EP2 - 3 * c1 ** 2) * d ** 6 / 720);
  const longitude = LON0 + (d - (1 + 2 * t1 + c1) * d ** 3 / 6
    + (5 - 2 * c1 + 28 * t1 - 3 * c1 ** 2 + 8 * EP2 + 24 * t1 ** 2) * d ** 5 / 120) / cosPhi;
  return { lon: deg(longitude), lat: deg(latitude) };
}

export function toLocalXZ(lon, lat, origin) {
  const projected = wgs84ToUtm20S(lon, lat);
  return { x: projected.easting - origin.easting, z: -(projected.northing - origin.northing) };
}

export function fromLocalXZ(x, z, origin) {
  if (!finite(x, z, origin?.easting, origin?.northing)) throw new TypeError('Invalid local coordinate or origin');
  return utm20SToWgs84(origin.easting + x, origin.northing - z);
}

export function distanceMetres(a, b) {
  const p1 = wgs84ToUtm20S(a.lon, a.lat);
  const p2 = wgs84ToUtm20S(b.lon, b.lat);
  return Math.hypot(p2.easting - p1.easting, p2.northing - p1.northing);
}
