"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Shuffle, Wand2 } from "lucide-react";

/* ---------------------------------------------------------------------------
   Nova Cube — an interactive, solvable Rubik's-style cube.
   Each of the six faces is a Nova Suite tool. Drag to orbit, click a sticker
   to twist that face, then Scramble / Undo / Solve. The cube state is tracked
   as 27 cubies, each with an integer position and a 3x3 orientation matrix, so
   every twist is exact and fully reversible.
--------------------------------------------------------------------------- */

type Vec = [number, number, number];
type Mat = [Vec, Vec, Vec];

const ID: Mat = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

// +90° rotations (right-handed about each axis)
const RX: Mat = [
  [1, 0, 0],
  [0, 0, -1],
  [0, 1, 0],
];
const RY: Mat = [
  [0, 0, 1],
  [0, 1, 0],
  [-1, 0, 0],
];
const RZ: Mat = [
  [0, -1, 0],
  [1, 0, 0],
  [0, 0, 1],
];

function mul(a: Mat, b: Mat): Mat {
  const r: Mat = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      r[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
  return r;
}
function apply(m: Mat, v: Vec): Vec {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ];
}
function transpose(m: Mat): Mat {
  return [
    [m[0][0], m[1][0], m[2][0]],
    [m[0][1], m[1][1], m[2][1]],
    [m[0][2], m[1][2], m[2][2]],
  ];
}

const AXIS_MAT = { x: RX, y: RY, z: RZ } as const;
type Axis = keyof typeof AXIS_MAT;

// Face identities (tool per cube face). Local normals in CSS coords (y is down).
const FACES = {
  front: { normal: [0, 0, 1] as Vec, color: "#22d3ee", emoji: "🤖", name: "Nova Agent" },
  back: { normal: [0, 0, -1] as Vec, color: "#3b82f6", emoji: "🎧", name: "Transcriber" },
  right: { normal: [1, 0, 0] as Vec, color: "#7c6cff", emoji: "📊", name: "Excel Dashboard" },
  left: { normal: [-1, 0, 0] as Vec, color: "#f59e0b", emoji: "🧾", name: "Invoice Maker" },
  top: { normal: [0, -1, 0] as Vec, color: "#ff5d8f", emoji: "🖼️", name: "Image Editor" },
  bottom: { normal: [0, 1, 0] as Vec, color: "#34d399", emoji: "📄", name: "PDF Merge" },
} as const;
type FaceKey = keyof typeof FACES;

const LOCAL_TRANSFORM: Record<FaceKey, string> = {
  front: "translateZ(var(--h))",
  back: "rotateY(180deg) translateZ(var(--h))",
  right: "rotateY(90deg) translateZ(var(--h))",
  left: "rotateY(-90deg) translateZ(var(--h))",
  top: "rotateX(90deg) translateZ(var(--h))",
  bottom: "rotateX(-90deg) translateZ(var(--h))",
};

const UNIT = 92; // px between cubie centers
const DUR = 420; // twist animation ms

type Cubie = {
  id: number;
  pos: Vec; // {-1,0,1}^3
  orient: Mat; // rotation from solved
  stickers: Partial<Record<FaceKey, boolean>>; // which local faces carry a sticker
};

function makeCubies(): Cubie[] {
  const out: Cubie[] = [];
  let id = 0;
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const stickers: Partial<Record<FaceKey, boolean>> = {};
        if (x === 1) stickers.right = true;
        if (x === -1) stickers.left = true;
        if (y === -1) stickers.top = true;
        if (y === 1) stickers.bottom = true;
        if (z === 1) stickers.front = true;
        if (z === -1) stickers.back = true;
        out.push({ id: id++, pos: [x, y, z], orient: ID, stickers });
      }
  return out;
}

// Build a CSS matrix3d (column-major) from a 3x3 rotation + translation.
function css(m: Mat, t: Vec): string {
  const [tx, ty, tz] = t;
  return `matrix3d(${m[0][0]},${m[1][0]},${m[2][0]},0, ${m[0][1]},${m[1][1]},${m[2][1]},0, ${m[0][2]},${m[1][2]},${m[2][2]},0, ${tx},${ty},${tz},1)`;
}

type Move = { axis: Axis; layer: number; dir: 1 | -1 };

export default function CubeHero() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cubies = useRef<Cubie[]>(makeCubies());

  const rot = useRef({ x: -24, y: -32 });
  const busy = useRef(false);
  const history = useRef<Move[]>([]);
  const idle = useRef(true);
  const [steps, setSteps] = useState({ rotated: false, twisted: false, scrambled: false });

  // ---- render current cubie transforms ----
  function paint(animate: boolean) {
    cubies.current.forEach((c) => {
      const node = nodeRefs.current[c.id];
      if (!node) return;
      node.style.transition = animate ? `transform ${DUR}ms cubic-bezier(.3,.9,.3,1)` : "none";
      node.style.transform = css(c.orient, [c.pos[0] * UNIT, c.pos[1] * UNIT, c.pos[2] * UNIT]);
    });
  }
  function paintCube() {
    if (cubeRef.current)
      cubeRef.current.style.transform = `rotateX(${rot.current.x}deg) rotateY(${rot.current.y}deg)`;
  }

  // ---- a single twist of one layer ----
  function twist(axis: Axis, layer: number, dir: 1 | -1, record = true): Promise<void> {
    return new Promise((resolve) => {
      if (busy.current) return resolve();
      busy.current = true;
      const R = dir === 1 ? AXIS_MAT[axis] : transpose(AXIS_MAT[axis]);
      const idx = axis === "x" ? 0 : axis === "y" ? 1 : 2;
      const moving = cubies.current.filter((c) => c.pos[idx] === layer);

      // animate: left-multiply each moving cubie by R (rotation about origin)
      moving.forEach((c) => {
        const node = nodeRefs.current[c.id];
        if (!node) return;
        const target = mul(R, c.orient);
        const tpos = apply(R, [c.pos[0] * UNIT, c.pos[1] * UNIT, c.pos[2] * UNIT]);
        node.style.transition = `transform ${DUR}ms cubic-bezier(.3,.9,.3,1)`;
        node.style.transform = css(target, tpos);
      });

      window.setTimeout(() => {
        // bake new logical state
        moving.forEach((c) => {
          c.orient = mul(R, c.orient);
          c.pos = apply(R, c.pos).map((n) => Math.round(n)) as Vec;
        });
        paint(false);
        if (record) history.current.push({ axis, layer, dir });
        busy.current = false;
        resolve();
      }, DUR + 20);
    });
  }

  // turn the face a sticker currently belongs to
  function turnFaceOfSticker(c: Cubie, localFace: FaceKey, ccw: boolean) {
    const gn = apply(c.orient, FACES[localFace].normal).map((n) => Math.round(n)) as Vec;
    const idx = gn[0] !== 0 ? 0 : gn[1] !== 0 ? 1 : 2;
    const sign = gn[idx]; // +1 / -1
    const axis: Axis = idx === 0 ? "x" : idx === 1 ? "y" : "z";
    const layer = c.pos[idx];
    // clockwise when viewed from outside the face => dir follows the outward sign
    let dir: 1 | -1 = sign > 0 ? 1 : -1;
    if (ccw) dir = (dir * -1) as 1 | -1;
    idle.current = false;
    setSteps((s) => ({ ...s, twisted: true }));
    twist(axis, layer, dir);
  }

  async function scramble() {
    if (busy.current) return;
    idle.current = false;
    const axes: Axis[] = ["x", "y", "z"];
    const seq: Move[] = [];
    for (let i = 0; i < 18; i++) {
      seq.push({
        axis: axes[Math.floor(Math.random() * 3)],
        layer: [-1, 1][Math.floor(Math.random() * 2)],
        dir: [1, -1][Math.floor(Math.random() * 2)] as 1 | -1,
      });
    }
    setSteps((s) => ({ ...s, scrambled: true, twisted: true }));
    for (const m of seq) {
      // eslint-disable-next-line no-await-in-loop
      await twist(m.axis, m.layer, m.dir);
    }
  }

  async function solve() {
    if (busy.current) return;
    idle.current = false;
    const moves = [...history.current].reverse();
    history.current = [];
    for (const m of moves) {
      // eslint-disable-next-line no-await-in-loop
      await twist(m.axis, m.layer, (m.dir * -1) as 1 | -1, false);
    }
    setSteps((s) => ({ ...s, scrambled: false }));
  }

  async function undo() {
    if (busy.current) return;
    const m = history.current.pop();
    if (!m) return;
    idle.current = false;
    await twist(m.axis, m.layer, (m.dir * -1) as 1 | -1, false);
  }

  // ---- pointer: orbit vs click-twist ----
  useEffect(() => {
    paint(false);
    paintCube();

    const scene = sceneRef.current!;
    let down = false;
    let moved = 0;
    let lx = 0,
      ly = 0;
    let startSticker: { c: Cubie; face: FaceKey } | null = null;

    const onDown = (e: PointerEvent) => {
      down = true;
      moved = 0;
      lx = e.clientX;
      ly = e.clientY;
      idle.current = false;
      const el = (e.target as HTMLElement).closest("[data-cubie]");
      if (el) {
        const cid = Number(el.getAttribute("data-cubie"));
        const face = el.getAttribute("data-face") as FaceKey;
        const c = cubies.current.find((k) => k.id === cid);
        if (c && face) startSticker = { c, face };
      }
      scene.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      moved += Math.abs(dx) + Math.abs(dy);
      lx = e.clientX;
      ly = e.clientY;
      rot.current.y += dx * 0.4;
      rot.current.x = Math.max(-80, Math.min(80, rot.current.x - dy * 0.4));
      paintCube();
      if (moved > 8) setSteps((s) => ({ ...s, rotated: true }));
    };
    const onUp = (e: PointerEvent) => {
      down = false;
      if (moved < 8 && startSticker) {
        turnFaceOfSticker(startSticker.c, startSticker.face, e.shiftKey || e.button === 2);
      }
      startSticker = null;
    };

    scene.addEventListener("pointerdown", onDown);
    scene.addEventListener("pointermove", onMove);
    scene.addEventListener("pointerup", onUp);
    scene.addEventListener("contextmenu", (e) => e.preventDefault());

    // idle auto-orbit
    let raf = 0;
    const tick = () => {
      if (idle.current && !busy.current) {
        rot.current.y += 0.18;
        paintCube();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const wake = () => (idle.current = false);
    const sleep = () => (idle.current = true);
    scene.addEventListener("pointerenter", wake);
    scene.addEventListener("pointerleave", sleep);

    return () => {
      cancelAnimationFrame(raf);
      scene.removeEventListener("pointerdown", onDown);
      scene.removeEventListener("pointermove", onMove);
      scene.removeEventListener("pointerup", onUp);
      scene.removeEventListener("pointerenter", wake);
      scene.removeEventListener("pointerleave", sleep);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stepList = [
    { key: "rotated", label: "Drag to rotate the cube" },
    { key: "twisted", label: "Click a tile to twist a face" },
    { key: "scrambled", label: "Scramble it — then Solve" },
  ] as const;

  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      {/* HUD */}
      <div className="order-2 w-full max-w-sm text-center lg:order-1 lg:text-left">
        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          <span className="gradient-text">Eight tools.</span>
          <br />
          One cube.
        </h2>
        <ol className="mx-auto mt-6 flex max-w-xs flex-col gap-3 lg:mx-0">
          {stepList.map((st, i) => {
            const done = steps[st.key];
            return (
              <li key={st.key} className="flex items-center gap-3 text-sm">
                <span
                  className={`grid h-6 w-6 flex-none place-items-center rounded-full border text-xs font-semibold transition ${
                    done
                      ? "border-cyan-300 bg-cyan-300 text-slate-950"
                      : "border-white/25 text-slate-300"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className={done ? "text-slate-500 line-through" : "text-slate-200"}>
                  {st.label}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
          <button onClick={scramble} className="btn-ghost px-4 py-2 text-sm">
            <Shuffle className="h-4 w-4" />
            Scramble
          </button>
          <button onClick={undo} className="btn-ghost px-4 py-2 text-sm">
            <RotateCcw className="h-4 w-4" />
            Undo
          </button>
          <button onClick={solve} className="btn-primary px-4 py-2 text-sm">
            <Wand2 className="h-4 w-4" />
            Solve
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-500">Shift-click (or right-click) a tile to twist the other way.</p>
      </div>

      {/* Cube stage */}
      <div className="order-1 lg:order-2">
        <div ref={sceneRef} className="cube-scene" aria-label="Interactive cube of Nova Suite tools" role="img">
          <div ref={cubeRef} className="cube">
            {cubies.current.map((c) => (
              <div
                key={c.id}
                ref={(el) => {
                  nodeRefs.current[c.id] = el;
                }}
                className="cubie"
              >
                {(Object.keys(FACES) as FaceKey[]).map((fk) => {
                  const on = c.stickers[fk];
                  const f = FACES[fk];
                  const isCenter =
                    (fk === "right" && c.pos[0] === 1 && c.pos[1] === 0 && c.pos[2] === 0) ||
                    (fk === "left" && c.pos[0] === -1 && c.pos[1] === 0 && c.pos[2] === 0) ||
                    (fk === "top" && c.pos[1] === -1 && c.pos[0] === 0 && c.pos[2] === 0) ||
                    (fk === "bottom" && c.pos[1] === 1 && c.pos[0] === 0 && c.pos[2] === 0) ||
                    (fk === "front" && c.pos[2] === 1 && c.pos[0] === 0 && c.pos[1] === 0) ||
                    (fk === "back" && c.pos[2] === -1 && c.pos[0] === 0 && c.pos[1] === 0);
                  return (
                    <div
                      key={fk}
                      className="cface"
                      data-cubie={on ? c.id : undefined}
                      data-face={on ? fk : undefined}
                      style={{
                        transform: LOCAL_TRANSFORM[fk],
                        background: on ? f.color : "#0b1020",
                        cursor: on ? "pointer" : "default",
                      }}
                    >
                      {on && (
                        <span className="sticker-inner">
                          <span className="sticker-emoji">{f.emoji}</span>
                          {isCenter && <span className="sticker-name">{f.name}</span>}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .cube-scene {
          --s: 72px;
          --h: 36px;
          width: 280px;
          height: 330px;
          perspective: 1100px;
          touch-action: none;
          cursor: grab;
          user-select: none;
          margin: 0 auto;
        }
        .cube-scene:active {
          cursor: grabbing;
        }
        .cube {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 0;
          height: 0;
          transform-style: preserve-3d;
          will-change: transform;
        }
        .cubie {
          position: absolute;
          left: calc(var(--s) / -2);
          top: calc(var(--s) / -2);
          width: var(--s);
          height: var(--s);
          transform-style: preserve-3d;
          will-change: transform;
        }
        .cface {
          position: absolute;
          width: var(--s);
          height: var(--s);
          border-radius: 14px;
          box-sizing: border-box;
          border: 2px solid rgba(2, 6, 18, 0.55);
          display: grid;
          place-items: center;
          backface-visibility: hidden;
          box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.25),
            inset 0 -8px 16px rgba(0, 0, 0, 0.25);
        }
        .sticker-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          color: #0b1020;
        }
        .sticker-emoji {
          font-size: 26px;
          line-height: 1;
          filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.25));
        }
        .sticker-name {
          font-size: 9px;
          font-weight: 800;
          letter-spacing: -0.01em;
          text-align: center;
          max-width: 78px;
          line-height: 1.05;
          color: rgba(11, 16, 32, 0.92);
        }
        @media (min-width: 640px) {
          .cube-scene {
            --s: 90px;
            --h: 45px;
            width: 340px;
            height: 340px;
          }
        }
      `}</style>
    </div>
  );
}
