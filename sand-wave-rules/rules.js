// Sand & Wave: engine-free rules (water grid, wall, wave clock).
// Same maths as the C# version in the technical design doc. No three.js, no physics engine.

export class WaterGrid {
  constructor(width = 64, depth = 64, cellSize = 0.625) {
    this.width = width;
    this.depth = depth;
    this.cellSize = cellSize;
    this.floor = new Float32Array(width * depth); // sand + bricks
    this.water = new Float32Array(width * depth); // depth above floor
    this.flowX = new Float32Array((width + 1) * depth);
    this.flowZ = new Float32Array(width * (depth + 1));
    this.gravity = 9.8;
    this.friction = 0.6; // per second, never per step
  }

  step(dt = 0.04) {
    const { width: W, depth: D, cellSize: C, floor, water, flowX, flowZ } = this;
    const damping = Math.exp(-this.friction * dt);
    const accel = this.gravity * C * dt;
    const area = C * C;
    for (let z = 0; z < D; z++)
      for (let x = 1; x < W; x++) {
        const r = z * W + x, l = r - 1, f = z * (W + 1) + x;
        flowX[f] = flowX[f] * damping + (floor[l] + water[l] - floor[r] - water[r]) * accel;
      }
    for (let z = 1; z < D; z++)
      for (let x = 0; x < W; x++) {
        const u = z * W + x, d = u - W;
        flowZ[u] = flowZ[u] * damping + (floor[d] + water[d] - floor[u] - water[u]) * accel;
      }
    // A cell never gives away more water than it holds.
    for (let z = 0; z < D; z++)
      for (let x = 0; x < W; x++) {
        const i = z * W + x, l = z * (W + 1) + x, r = l + 1, u = i + W;
        const out = Math.max(0, -flowX[l]) + Math.max(0, flowX[r]) + Math.max(0, -flowZ[i]) + Math.max(0, flowZ[u]);
        const volume = water[i] * area;
        if (out * dt <= volume) continue;
        const k = volume / (out * dt);
        if (flowX[l] < 0) flowX[l] *= k;
        if (flowX[r] > 0) flowX[r] *= k;
        if (flowZ[i] < 0) flowZ[i] *= k;
        if (flowZ[u] > 0) flowZ[u] *= k;
      }
    for (let z = 0; z < D; z++)
      for (let x = 0; x < W; x++) {
        const i = z * W + x, l = z * (W + 1) + x;
        const net = flowX[l] - flowX[l + 1] + flowZ[i] - flowZ[i + W];
        water[i] = Math.max(0, water[i] + (net * dt) / area);
      }
  }

  cell(x, z) {
    const cx = Math.min(this.width - 1, Math.max(0, Math.floor(x / this.cellSize)));
    const cz = Math.min(this.depth - 1, Math.max(0, Math.floor(z / this.cellSize)));
    return cz * this.width + cx;
  }

  // Raise the floor under a brick. reach must be >= 0.6 for a ball of radius 0.5, or walls leak.
  addBrick(sand, x, z, top, reach = 0.75) {
    const C = this.cellSize, R = Math.ceil(reach / C);
    const cx = Math.floor(x / C), cz = Math.floor(z / C);
    for (let j = cz - R; j <= cz + R; j++)
      for (let i = cx - R; i <= cx + R; i++) {
        if (i < 0 || j < 0 || i >= this.width || j >= this.depth) continue;
        const dx = (i + 0.5) * C - x, dz = (j + 0.5) * C - z;
        const n = j * this.width + i;
        if (dx * dx + dz * dz <= reach * reach) this.floor[n] = Math.max(this.floor[n], sand[n] + top);
      }
  }
}

// load = water level on the sea side minus water level behind, at the brick's own height
export function press(brick, load, strength, dt) {
  brick.strain = load > strength ? brick.strain + dt : Math.max(0, brick.strain - dt);
  brick.state = brick.strain <= 0 ? 'stacked' : brick.strain < 2 ? 'creaking' : 'loose';
}

export const brickStrength = (sideNeighbours, bricksOnTop) => 1 + 0.1 * sideNeighbours + 0.15 * bricksOnTop;

const inWall = (b) => b.state === 'stacked' || b.state === 'creaking';

// Each brick stores supportA and supportB (index in bricks, or -1 for sand). Two passes cover three layers.
export function dropUnsupported(bricks) {
  let dropped = 0;
  const holds = (id) => id < 0 || inWall(bricks[id]);
  for (let pass = 0; pass < 2; pass++)
    for (const b of bricks) {
      if (!inWall(b) || (holds(b.supportA) && holds(b.supportB))) continue;
      b.state = 'loose';
      dropped++;
    }
  return dropped;
}

// 120 s calm, 30 s retreat, 30 s surge, 60 s after
export function wavePhase(seconds) {
  const wave = Math.floor(seconds / 240), t = seconds - wave * 240;
  return { wave, phase: t < 120 ? 'calm' : t < 150 ? 'retreat' : t < 180 ? 'surge' : 'after' };
}

// About 1 in 4 waves is big, never two in a row, and the first one is always medium.
export function waveSize(wave, seed) {
  let h = (Math.imul(wave, 2654435761) ^ seed) >>> 0;
  h = (h ^ (h >>> 15)) >>> 0;
  h = Math.imul(h, 2246822519) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  if (wave > 0 && wave % 2 === 0 && h % 2 === 0) return 'big';
  return wave > 0 && h % 4 === 1 ? 'small' : 'medium';
}
