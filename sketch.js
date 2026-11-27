/* DM3008 Generative Art — Week 7: Cybernetics & Emergence
 * Project: "Bandhani"
 * Author: YOUR NAME, 2026
 *
 * Inspired by bandhani, the tie-dye craft from Gujarat and Rajasthan
 * where tiny points of cloth are tied off before dyeing, leaving
 * patterns of small dots on red cloth.
 * Agents wander over the "cloth" and tie dots as they go. Each agent
 * looks a little ahead and turns away when it sees a dot, and it only
 * ties a new dot where the cloth around it is empty. This negative
 * feedback keeps the dots evenly spaced, like hand-tied cloth.
 * Every dot is repeated 8 times around the centre, so the pattern grows
 * into a mandala-like motif, with rings of cream and yellow dots.
 *
 * Click to start a new cloth.
 *
 * Changes from the template:
 * - Agents tie dots instead of drawing continuous trails
 * - Agents sense a point ahead of them instead of directly underneath
 * - Brightness is the average of R, G and B instead of only red
 * - Feedback: agents turn away from existing dots and only tie a new
 *   dot where the cloth around them is empty, so spacing emerges
 *   on its own
 * - 8-way rotational symmetry around the centre
 * - Dot colour alternates between cream and yellow in rings
 * - No fade: the cloth keeps every dot
 *
 * Based on the Week 7 Steersman template by Ashley Hi (2026).
 */

let gain = 2.0;
let agents = [];
const CLOTH = [150, 20, 35]; // deep bandhani red

function setup() {
  createCanvas(600, 600);
  pixelDensity(1);
  newCloth();
}

// clear the cloth and start all agents from the centre
function newCloth() {
  background(CLOTH);
  agents = [];
  for (let i = 0; i < 24; i++) {
    agents.push({ x: width / 2, y: height / 2, a: random(TWO_PI) });
  }
}

function draw() {
  const reading = sense();
  update(reading);
  render();
}

// how bright is the canvas a few pixels in front of each agent?
function sense() {
  loadPixels();
  return agents.map((a) => {
    const x = floor((a.x + cos(a.a) * 8 + width) % width);
    const y = floor((a.y + sin(a.a) * 8 + height) % height);
    const i = 4 * (y * width + x);
    return (pixels[i] + pixels[i + 1] + pixels[i + 2]) / (3 * 255);
  });
}

// bright ahead = turn away, dark ahead = keep going (with a little wobble)
function update(reading) {
  agents.forEach((a, i) => {
    a.a += reading[i] * gain + random(-0.15, 0.15);
    a.x = (a.x + cos(a.a) * 1.5 + width) % width;
    a.y = (a.y + sin(a.a) * 1.5 + height) % height;
  });
}

// every few frames, agents tie a dot, but only if there is
// enough empty cloth around them (so dots never touch)
function render() {
  if (frameCount % 10 !== 0) return;
  agents.forEach((a) => {
    if (isEmpty(a.x, a.y)) tieDot(a.x, a.y);
  });
}

// checks the agent's spot and 4 points around it for existing dots
function isEmpty(x, y) {
  const r = 9;
  const spots = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]];
  for (const [dx, dy] of spots) {
    const px = floor(constrain(x + dx, 0, width - 1));
    const py = floor(constrain(y + dy, 0, height - 1));
    if (pixels[4 * (py * width + px) + 1] > 100) return false; // green is high on dots
  }
  return true;
}

// draws one bandhani dot, repeated 8 times around the centre
function tieDot(x, y) {
  // rings: cream and yellow dots alternate every 40px from the centre
  const d = dist(x, y, width / 2, height / 2);
  const col = floor(d / 40) % 2 === 0 ? color(255, 245, 225) : color(250, 200, 40);

  noStroke();
  push();
  translate(width / 2, height / 2);
  for (let k = 0; k < 8; k++) {
    rotate(TWO_PI / 8);
    fill(col);
    circle(x - width / 2, y - height / 2, 6);
    fill(CLOTH); // tiny red centre, like the tied knot
    circle(x - width / 2, y - height / 2, 1.5);
  }
  pop();
}

function mousePressed() {
  newCloth();
}
