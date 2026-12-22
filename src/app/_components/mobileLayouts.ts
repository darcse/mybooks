// 좌표는 가로 1200 기준. beam은 매단 점(top)에서 줄로 내려와 회전축(piv)에서 균형을 잡는다.
export type Point = readonly [number, number];

export type MobileWeight =
  | { kind: 'disc'; cx: number; cy: number; r: number }
  | { kind: 'leaf'; d: string };

export interface MobileBookNode {
  k: number;
  top: Point;
  y: number;
  w: number;
}

export interface MobileBeamNode {
  top: Point;
  piv: Point;
  amp: number;
  dur: number;
  line: string;
  joints: Point[];
  weights?: MobileWeight[];
  kids: (MobileBeamNode | MobileBookNode)[];
}

export interface MobileLayout {
  h: number;
  tag: number;
  root: MobileBeamNode;
}

export function isBookNode(node: MobileBeamNode | MobileBookNode): node is MobileBookNode {
  return 'k' in node;
}

export const LAYOUT_DESKTOP: MobileLayout = {
  h: 650,
  tag: 19,
  root: {
    piv: [470, 98],
    top: [470, 0],
    amp: 0.7,
    dur: 14,
    line: 'M232 158Q346 98 470 98Q700 98 1000 122',
    joints: [
      [232, 158],
      [800, 107],
    ],
    weights: [{ kind: 'disc', cx: 1036, cy: 126, r: 38 }],
    kids: [
      { k: 0, top: [232, 158], y: 246, w: 250 },
      {
        top: [800, 107],
        piv: [800, 206],
        amp: 1.2,
        dur: 10.5,
        line: 'M560 196Q690 196 800 206Q890 214 968 240',
        joints: [
          [560, 196],
          [968, 240],
        ],
        kids: [
          { k: 1, top: [560, 196], y: 338, w: 166 },
          {
            top: [968, 240],
            piv: [968, 304],
            amp: 1.7,
            dur: 8.5,
            line: 'M838 292Q900 293 968 304Q1030 314 1082 334',
            joints: [
              [838, 292],
              [1082, 334],
            ],
            weights: [
              {
                kind: 'leaf',
                d: 'M1082 334C1108 338 1150 332 1174 302C1186 287 1190 275 1197 260C1160 262 1127 277 1107 302C1097 316 1091 327 1082 334Z',
              },
            ],
            kids: [
              { k: 2, top: [838, 292], y: 350, w: 182 },
              { k: 3, top: [1082, 334], y: 404, w: 130 },
            ],
          },
        ],
      },
    ],
  },
};

export const LAYOUT_MOBILE: MobileLayout = {
  h: 1510,
  tag: 44,
  root: {
    piv: [600, 92],
    top: [600, 0],
    amp: 0.8,
    dur: 13,
    line: 'M250 196L600 92L1050 176',
    joints: [
      [250, 196],
      [880, 144],
    ],
    weights: [{ kind: 'disc', cx: 1108, cy: 188, r: 62 }],
    kids: [
      { k: 0, top: [250, 196], y: 290, w: 330 },
      {
        top: [880, 144],
        piv: [880, 250],
        amp: 1.2,
        dur: 10,
        line: 'M690 228L980 262',
        joints: [
          [690, 228],
          [980, 262],
        ],
        kids: [
          { k: 1, top: [690, 228], y: 350, w: 246 },
          {
            top: [980, 262],
            piv: [980, 812],
            amp: 1,
            dur: 9,
            line: 'M396 866L980 812L1062 804',
            joints: [
              [560, 851],
              [1062, 804],
            ],
            weights: [
              {
                kind: 'leaf',
                d: 'M396 866C340 830 254 838 212 890C194 914 188 940 176 964C240 974 304 954 340 914C362 888 376 872 396 866Z',
              },
            ],
            kids: [
              { k: 2, top: [560, 851], y: 970, w: 344 },
              { k: 3, top: [1062, 804], y: 924, w: 232 },
            ],
          },
        ],
      },
    ],
  },
};
