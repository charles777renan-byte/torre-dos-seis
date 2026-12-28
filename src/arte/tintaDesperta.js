// O que os desenhos das formas despertas têm em comum: tons e ruído.
const { sin, floor, PI } = Math;
export const TAU = PI * 2;
export const mod = (a, n) => ((a % n) + n) % n;
export const grao = (x, y, s = 0) => mod(sin(floor(x) * 12.9898 + floor(y) * 78.233 + s) * 43758.5453, 1);
export const xadrez = (x, y) => (floor(x) + floor(y)) % 2 === 0;
export const AZUL = ['#16226a', '#2450c8', '#4a9cf8', '#a8e4ff', '#ffffff'];
export const OURO = ['#7a4a14', '#c88a24', '#ffd35c', '#fff2b0', '#ffffff'];
export const VAZIO = ['#0a0616', '#2a1458', '#6a34b8', '#b890ff', '#f0e4ff'];
