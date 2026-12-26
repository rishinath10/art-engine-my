/** The film is cut to the music: 100 beats a minute, four beats to a bar. */
export const BAR = 2.4;
export const SCENE = {
  idea: 0, // a light in the dark
  gear: BAR * 2, // it passes over sleeping glass
  plan: BAR * 3.5, // and draws the whole machine
  build: BAR * 5, // which slams together
  start: BAR * 8, // and wakes
  services: BAR * 9, // six wheels, one bar each
  globe: BAR * 15, // where it has reached
  fall: BAR * 19.5, // everything rushes back to one point
  boom: BAR * 20.5, // and becomes the logo
};
export const DURATION = BAR * 24.5;

const beat = BAR / 4;
/** When each part seats: the centre, six wheels, then the ring in double time. */
export const seats = {
  sun: SCENE.build,
  planets: [1, 2, 3, 4, 5, 6].map((n) => SCENE.build + n * beat),
  ring: [0, 1, 2, 3, 4, 5].map((n) => SCENE.build + (7 + n * 0.5) * beat),
};
