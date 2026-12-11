/**
 * Plate specifications. Each entry renders public/plates/<id>.webp.
 * kind: downtown | marina | villa | island | view
 * time: dawn | morning | noon | bluehour
 * camera.pos / target in metres; shift moves the frame vertically (fraction of height).
 */
export const plates = [
  // Hero stills
  { id: "hero-downtown", label: "LVP-0101", kind: "downtown", time: "dawn", seed: 11, width: 2400, height: 1500, camera: { fov: 34, pos: [-620, 18, 980], target: [60, 210, -420] } },
  { id: "hero-marina", label: "LVP-0103", kind: "marina", time: "bluehour", seed: 23, width: 2400, height: 1500, camera: { fov: 38, pos: [420, 14, 620], target: [-80, 150, -260] } },
  { id: "hero-saadiyat", label: "LVP-0201", kind: "villa", time: "morning", seed: 5, width: 2400, height: 1500, camera: { fov: 40, pos: [70, 5, 70], target: [-4, 9, -50] } },
  { id: "hero-marjan", label: "LVP-0301", kind: "island", time: "dawn", seed: 41, width: 2400, height: 1500, camera: { fov: 36, pos: [-260, 16, 520], target: [130, 120, -560] } },
];
