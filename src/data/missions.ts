export interface MissionData {
  id: string;
  name: string;
  agency: string;
  launched: string;
  status: string;
  color: string;
  /** Stylized trajectory waypoints in Explorer 3D coordinates */
  path: [number, number, number][];
  position: [number, number, number];
  summary: string;
}

export const MISSIONS_DATA: MissionData[] = [
  {
    id: 'parker',
    name: 'Parker Solar Probe',
    agency: 'NASA',
    launched: '2018',
    status: 'Active',
    color: '#fb923c',
    path: [
      [22, 0.5, 4],
      [14, 1.2, 6],
      [9.4, 0.8, 1.8],
      [10.2, -0.4, -3.6],
    ],
    position: [10.2, -0.4, -3.6],
    summary: 'Closest human-made object to the Sun, diving through the solar corona.',
  },
  {
    id: 'jwst',
    name: 'James Webb (L2)',
    agency: 'NASA / ESA / CSA',
    launched: '2021',
    status: 'Active',
    color: '#facc15',
    path: [
      [22, 0, 12],
      [23.8, 0.3, 13.8],
      [25.2, 0.1, 15.1],
    ],
    position: [25.2, 0.1, 15.1],
    summary: 'Infrared space observatory stationed at the Sun–Earth L2 point.',
  },
  {
    id: 'new-horizons',
    name: 'New Horizons',
    agency: 'NASA',
    launched: '2006',
    status: 'Active',
    color: '#38bdf8',
    path: [
      [22, 0, 0],
      [39, 1.2, -8],
      [54, 4.5, -18],
      [78, 10.5, -24],
      [96, 15.2, -26],
    ],
    position: [96, 15.2, -26],
    summary: 'Performed the first Pluto flyby in 2015 and now explores the Kuiper Belt.',
  },
  {
    id: 'voyager-1',
    name: 'Voyager 1',
    agency: 'NASA',
    launched: '1977',
    status: 'Interstellar',
    color: '#a78bfa',
    path: [
      [22, 0, 0],
      [39, 2, 16],
      [54, 9, 32],
      [76, 22, 56],
      [104, 38, 72],
    ],
    position: [104, 38, 72],
    summary: 'Farthest human-made object from Earth, cruising through interstellar space.',
  },
  {
    id: 'voyager-2',
    name: 'Voyager 2',
    agency: 'NASA',
    launched: '1977',
    status: 'Interstellar',
    color: '#34d399',
    path: [
      [22, 0, 0],
      [-32, -2, 22],
      [-48, -5, 38],
      [-62, -10, 48],
      [-86, -24, 62],
    ],
    position: [-86, -24, 62],
    summary: 'The only spacecraft to visit all four giant planets: Jupiter, Saturn, Uranus, Neptune.',
  },
];
