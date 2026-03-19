#!/usr/bin/env node

/**
 * Lua Mae Custom Font Generator
 *
 * Creates a custom display font inspired by the LM logo:
 * - Bold, confident strokes
 * - Slightly organic/hand-drawn curves (not perfectly geometric)
 * - Modern with flowing artisan character
 * - Clear and readable
 */

const opentype = require('opentype.js');
const fs = require('fs');
const path = require('path');

const UNITS_PER_EM = 1000;
const ASCENDER = 800;
const DESCENDER = -200;
const CAP_HEIGHT = 700;
const X_HEIGHT = 480;
const STROKE = 85; // Bold stroke width
const THIN = 55; // Thin stroke for contrast

// Slight hand-drawn offsets for organic feel
function jitter(val, amount = 3) {
  // Deterministic "randomness" based on value for consistency
  return val + Math.sin(val * 0.7) * amount;
}

function createGlyph(name, unicode, advanceWidth, pathFn) {
  const p = new opentype.Path();
  pathFn(p);
  return new opentype.Glyph({
    name,
    unicode,
    advanceWidth,
    path: p,
  });
}

// Helper: rounded rectangle-ish shape (for stems etc)
function stem(p, x, y, w, h) {
  const r = 4; // slight rounding
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r);
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h);
  p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y);
  p.closePath();
}

// Helper: horizontal bar
function hbar(p, x, y, w, h) {
  stem(p, x, y, w, h || STROKE);
}

// Build all glyphs
const glyphs = [];

// .notdef
glyphs.push(createGlyph('.notdef', undefined, 500, (p) => {
  p.moveTo(50, 0);
  p.lineTo(450, 0);
  p.lineTo(450, 700);
  p.lineTo(50, 700);
  p.closePath();
  p.moveTo(100, 50);
  p.lineTo(100, 650);
  p.lineTo(400, 650);
  p.lineTo(400, 50);
  p.closePath();
}));

// Space
glyphs.push(createGlyph('space', 32, 250, (p) => {}));

// ─── UPPERCASE ─────────────────────────────────────────

// A
glyphs.push(createGlyph('A', 65, 620, (p) => {
  // Left diagonal
  p.moveTo(0, 0);
  p.lineTo(STROKE + 10, 0);
  p.lineTo(310 + 20, CAP_HEIGHT);
  p.lineTo(310 - STROKE + 20, CAP_HEIGHT);
  p.closePath();
  // Right diagonal
  p.moveTo(620 - STROKE - 10, 0);
  p.lineTo(620, 0);
  p.lineTo(310 + STROKE - 20, CAP_HEIGHT);
  p.lineTo(310 - 20, CAP_HEIGHT);
  p.closePath();
  // Crossbar with slight organic curve
  p.moveTo(130, 260);
  p.lineTo(490, 264);
  p.lineTo(490, 264 + THIN);
  p.lineTo(130, 260 + THIN);
  p.closePath();
}));

// B
glyphs.push(createGlyph('B', 66, 560, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  // Bottom bowl
  p.moveTo(60 + STROKE - 5, 0);
  p.lineTo(340, 2);
  p.quadraticCurveTo(490, 10, 492, 170);
  p.quadraticCurveTo(490, 325, 340, 330);
  p.lineTo(60 + STROKE - 5, 330);
  p.closePath();
  // Bottom bowl cutout
  p.moveTo(60 + STROKE - 5, STROKE);
  p.lineTo(60 + STROKE - 5, 330 - STROKE);
  p.lineTo(320, 330 - STROKE);
  p.quadraticCurveTo(410, 320 - STROKE, 410, 170);
  p.quadraticCurveTo(410, STROKE + 10, 320, STROKE);
  p.closePath();
  // Top bowl
  p.moveTo(60 + STROKE - 5, 330);
  p.lineTo(320, 332);
  p.quadraticCurveTo(465, 340, 467, 515);
  p.quadraticCurveTo(465, 695, 320, CAP_HEIGHT);
  p.lineTo(60 + STROKE - 5, CAP_HEIGHT);
  p.closePath();
  // Top bowl cutout
  p.moveTo(60 + STROKE - 5, 330 + STROKE);
  p.lineTo(60 + STROKE - 5, CAP_HEIGHT - STROKE);
  p.lineTo(300, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(385, CAP_HEIGHT - STROKE - 10, 385, 515);
  p.quadraticCurveTo(385, 330 + STROKE + 10, 300, 330 + STROKE);
  p.closePath();
}));

// C
glyphs.push(createGlyph('C', 67, 560, (p) => {
  p.moveTo(490, 120);
  p.quadraticCurveTo(490, 0, 290, 0);
  p.quadraticCurveTo(60, 0, 60, 350);
  p.quadraticCurveTo(60, CAP_HEIGHT, 290, CAP_HEIGHT);
  p.quadraticCurveTo(490, CAP_HEIGHT, 490, 580);
  p.lineTo(490, 580 + THIN);
  p.quadraticCurveTo(420, CAP_HEIGHT - STROKE, 290, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(60 + STROKE, CAP_HEIGHT - STROKE, 60 + STROKE, 350);
  p.quadraticCurveTo(60 + STROKE, STROKE, 290, STROKE);
  p.quadraticCurveTo(420, STROKE, 490, 120 + THIN);
  p.closePath();
}));

// D
glyphs.push(createGlyph('D', 68, 600, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  p.moveTo(60 + STROKE - 5, 0);
  p.lineTo(300, 2);
  p.quadraticCurveTo(540, 10, 542, 350);
  p.quadraticCurveTo(540, 690, 300, CAP_HEIGHT - 2);
  p.lineTo(60 + STROKE - 5, CAP_HEIGHT);
  p.closePath();
  p.moveTo(60 + STROKE - 5, STROKE);
  p.lineTo(60 + STROKE - 5, CAP_HEIGHT - STROKE);
  p.lineTo(290, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(460, CAP_HEIGHT - STROKE - 10, 460, 350);
  p.quadraticCurveTo(460, STROKE + 10, 290, STROKE);
  p.closePath();
}));

// E
glyphs.push(createGlyph('E', 69, 500, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  hbar(p, 60, 0, 380, STROKE);
  hbar(p, 60, 320, 320, THIN);
  hbar(p, 60, CAP_HEIGHT - STROKE, 380, STROKE);
}));

// F
glyphs.push(createGlyph('F', 70, 470, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  hbar(p, 60, CAP_HEIGHT - STROKE, 360, STROKE);
  hbar(p, 60, 320, 300, THIN);
}));

// G
glyphs.push(createGlyph('G', 71, 600, (p) => {
  p.moveTo(510, 120);
  p.quadraticCurveTo(510, 0, 300, 0);
  p.quadraticCurveTo(60, 0, 60, 350);
  p.quadraticCurveTo(60, CAP_HEIGHT, 300, CAP_HEIGHT);
  p.quadraticCurveTo(510, CAP_HEIGHT, 510, 580);
  p.lineTo(510, 580 + THIN);
  p.quadraticCurveTo(440, CAP_HEIGHT - STROKE, 300, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(60 + STROKE, CAP_HEIGHT - STROKE, 60 + STROKE, 350);
  p.quadraticCurveTo(60 + STROKE, STROKE, 300, STROKE);
  p.quadraticCurveTo(440, STROKE, 510, 120 + THIN);
  p.closePath();
  // Horizontal bar on G
  hbar(p, 310, 300, 200, THIN);
  stem(p, 510 - STROKE, 0, STROKE, 350);
}));

// H
glyphs.push(createGlyph('H', 72, 580, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  stem(p, 580 - STROKE - 60, 0, STROKE, CAP_HEIGHT);
  hbar(p, 60, 325, 580 - 120, THIN + 10);
}));

// I
glyphs.push(createGlyph('I', 73, 240, (p) => {
  stem(p, 78, 0, STROKE, CAP_HEIGHT);
}));

// J
glyphs.push(createGlyph('J', 74, 400, (p) => {
  stem(p, 260, 120, STROKE, CAP_HEIGHT - 120);
  p.moveTo(260 + STROKE, 120);
  p.quadraticCurveTo(260 + STROKE, 0, 180, 0);
  p.quadraticCurveTo(60, 0, 60, 120);
  p.lineTo(60 + THIN, 120);
  p.quadraticCurveTo(60 + THIN, STROKE, 180, STROKE);
  p.quadraticCurveTo(260, STROKE, 260, 120);
  p.closePath();
}));

// K
glyphs.push(createGlyph('K', 75, 560, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  // Upper diagonal
  p.moveTo(60 + STROKE, 330);
  p.lineTo(480, CAP_HEIGHT);
  p.lineTo(480 + STROKE, CAP_HEIGHT);
  p.lineTo(60 + STROKE, 330 + STROKE);
  p.closePath();
  // Lower diagonal
  p.moveTo(60 + STROKE, 360);
  p.lineTo(500, 0);
  p.lineTo(500 + STROKE + 10, 0);
  p.lineTo(60 + STROKE, 360 + STROKE - 20);
  p.closePath();
}));

// L
glyphs.push(createGlyph('L', 76, 480, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  hbar(p, 60, 0, 370, STROKE);
}));

// M — inspired by the logo's flowing M
glyphs.push(createGlyph('M', 77, 700, (p) => {
  // Left stem
  stem(p, 50, 0, STROKE, CAP_HEIGHT);
  // Right stem
  stem(p, 700 - STROKE - 50, 0, STROKE, CAP_HEIGHT);
  // Left diagonal going up to peak
  p.moveTo(50 + STROKE - 5, CAP_HEIGHT - STROKE);
  p.lineTo(345, 220);
  p.lineTo(345 + STROKE/2, 220);
  p.lineTo(50 + STROKE - 5, CAP_HEIGHT);
  p.closePath();
  // Right diagonal going up to peak
  p.moveTo(700 - STROKE - 50 + 5, CAP_HEIGHT - STROKE);
  p.lineTo(355, 220);
  p.lineTo(355 - STROKE/2, 220);
  p.lineTo(700 - STROKE - 50 + 5, CAP_HEIGHT);
  p.closePath();
}));

// N
glyphs.push(createGlyph('N', 78, 600, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  stem(p, 600 - STROKE - 60, 0, STROKE, CAP_HEIGHT);
  // Diagonal
  p.moveTo(60, CAP_HEIGHT);
  p.lineTo(60 + STROKE + 10, CAP_HEIGHT);
  p.lineTo(600 - 60, 0);
  p.lineTo(600 - 60 - STROKE - 10, 0);
  p.closePath();
}));

// O
glyphs.push(createGlyph('O', 79, 620, (p) => {
  // Outer with slight organic asymmetry
  p.moveTo(310, 0);
  p.quadraticCurveTo(60, 0, 58, 350);
  p.quadraticCurveTo(60, CAP_HEIGHT, 310, CAP_HEIGHT);
  p.quadraticCurveTo(560, CAP_HEIGHT, 562, 350);
  p.quadraticCurveTo(560, 0, 310, 0);
  p.closePath();
  // Inner
  p.moveTo(310, STROKE);
  p.quadraticCurveTo(480, STROKE, 480, 350);
  p.quadraticCurveTo(480, CAP_HEIGHT - STROKE, 310, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(140, CAP_HEIGHT - STROKE, 140, 350);
  p.quadraticCurveTo(140, STROKE, 310, STROKE);
  p.closePath();
}));

// P
glyphs.push(createGlyph('P', 80, 530, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  p.moveTo(60 + STROKE - 5, 310);
  p.lineTo(300, 312);
  p.quadraticCurveTo(470, 320, 472, 510);
  p.quadraticCurveTo(470, 695, 300, CAP_HEIGHT);
  p.lineTo(60 + STROKE - 5, CAP_HEIGHT);
  p.closePath();
  p.moveTo(60 + STROKE - 5, 310 + STROKE);
  p.lineTo(60 + STROKE - 5, CAP_HEIGHT - STROKE);
  p.lineTo(280, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(390, CAP_HEIGHT - STROKE - 10, 390, 510);
  p.quadraticCurveTo(390, 310 + STROKE + 10, 280, 310 + STROKE);
  p.closePath();
}));

// Q
glyphs.push(createGlyph('Q', 81, 620, (p) => {
  // Same as O outer
  p.moveTo(310, 0);
  p.quadraticCurveTo(60, 0, 58, 350);
  p.quadraticCurveTo(60, CAP_HEIGHT, 310, CAP_HEIGHT);
  p.quadraticCurveTo(560, CAP_HEIGHT, 562, 350);
  p.quadraticCurveTo(560, 0, 310, 0);
  p.closePath();
  // Inner
  p.moveTo(310, STROKE);
  p.quadraticCurveTo(480, STROKE, 480, 350);
  p.quadraticCurveTo(480, CAP_HEIGHT - STROKE, 310, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(140, CAP_HEIGHT - STROKE, 140, 350);
  p.quadraticCurveTo(140, STROKE, 310, STROKE);
  p.closePath();
  // Tail
  p.moveTo(380, 120);
  p.lineTo(560, -60);
  p.lineTo(560 + THIN, -60 + THIN);
  p.lineTo(380 + THIN, 120 + THIN);
  p.closePath();
}));

// R
glyphs.push(createGlyph('R', 82, 560, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  // Bowl
  p.moveTo(60 + STROKE - 5, 310);
  p.lineTo(300, 312);
  p.quadraticCurveTo(470, 320, 472, 510);
  p.quadraticCurveTo(470, 695, 300, CAP_HEIGHT);
  p.lineTo(60 + STROKE - 5, CAP_HEIGHT);
  p.closePath();
  p.moveTo(60 + STROKE - 5, 310 + STROKE);
  p.lineTo(60 + STROKE - 5, CAP_HEIGHT - STROKE);
  p.lineTo(280, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(390, CAP_HEIGHT - STROKE - 10, 390, 510);
  p.quadraticCurveTo(390, 310 + STROKE + 10, 280, 310 + STROKE);
  p.closePath();
  // Leg
  p.moveTo(300, 330);
  p.lineTo(520, 0);
  p.lineTo(520 + STROKE + 10, 0);
  p.lineTo(300 + STROKE, 330);
  p.closePath();
}));

// S
glyphs.push(createGlyph('S', 83, 520, (p) => {
  // S is complex - top curve, middle transition, bottom curve
  p.moveTo(430, 580);
  p.quadraticCurveTo(430, CAP_HEIGHT, 260, CAP_HEIGHT);
  p.quadraticCurveTo(80, CAP_HEIGHT, 80, 560);
  p.lineTo(80 + THIN, 560);
  p.quadraticCurveTo(80 + THIN, CAP_HEIGHT - STROKE, 260, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(430 - THIN, CAP_HEIGHT - STROKE, 430 - THIN, 580);
  p.closePath();
  // Top curve flowing into middle
  p.moveTo(80, 560);
  p.quadraticCurveTo(80, 380, 260, 370);
  p.quadraticCurveTo(440, 360, 440, 160);
  p.quadraticCurveTo(440, 0, 260, 0);
  p.quadraticCurveTo(80, 0, 80, 120);
  p.lineTo(80 + THIN, 120);
  p.quadraticCurveTo(80 + THIN, STROKE, 260, STROKE);
  p.quadraticCurveTo(440 - THIN, STROKE, 440 - THIN, 160);
  p.quadraticCurveTo(440 - THIN, 340, 260, 350);
  p.quadraticCurveTo(80 + THIN, 360, 80 + THIN, 560);
  p.closePath();
}));

// T
glyphs.push(createGlyph('T', 84, 500, (p) => {
  stem(p, 210, 0, STROKE, CAP_HEIGHT - STROKE);
  hbar(p, 40, CAP_HEIGHT - STROKE, 420, STROKE);
}));

// U
glyphs.push(createGlyph('U', 85, 580, (p) => {
  // Left stem
  p.moveTo(60, 200);
  p.lineTo(60, CAP_HEIGHT);
  p.lineTo(60 + STROKE, CAP_HEIGHT);
  p.lineTo(60 + STROKE, 200);
  p.quadraticCurveTo(60 + STROKE, STROKE, 290, STROKE);
  p.quadraticCurveTo(520 - STROKE, STROKE, 520 - STROKE, 200);
  p.lineTo(520 - STROKE, CAP_HEIGHT);
  p.lineTo(520, CAP_HEIGHT);
  p.lineTo(520, 200);
  p.quadraticCurveTo(520, 0, 290, 0);
  p.quadraticCurveTo(60, 0, 60, 200);
  p.closePath();
}));

// V
glyphs.push(createGlyph('V', 86, 580, (p) => {
  p.moveTo(0, CAP_HEIGHT);
  p.lineTo(STROKE + 10, CAP_HEIGHT);
  p.lineTo(290 + 15, 0);
  p.lineTo(290 - 15, 0);
  p.closePath();
  p.moveTo(580 - STROKE - 10, CAP_HEIGHT);
  p.lineTo(580, CAP_HEIGHT);
  p.lineTo(290 + 15, 0);
  p.lineTo(290 - 15, 0);
  p.closePath();
}));

// W
glyphs.push(createGlyph('W', 87, 760, (p) => {
  const s = STROKE * 0.8;
  p.moveTo(0, CAP_HEIGHT);
  p.lineTo(s, CAP_HEIGHT);
  p.lineTo(190, 60);
  p.lineTo(190 - s/2, 60);
  p.closePath();
  p.moveTo(190 - s/2, 60);
  p.lineTo(190 + s/2, 60);
  p.lineTo(380 + s/2, CAP_HEIGHT);
  p.lineTo(380 - s/2, CAP_HEIGHT);
  p.closePath();
  p.moveTo(380 - s/2, CAP_HEIGHT);
  p.lineTo(380 + s/2, CAP_HEIGHT);
  p.lineTo(570 + s/2, 60);
  p.lineTo(570 - s/2, 60);
  p.closePath();
  p.moveTo(570 - s/2, 60);
  p.lineTo(570 + s/2, 60);
  p.lineTo(760, CAP_HEIGHT);
  p.lineTo(760 - s, CAP_HEIGHT);
  p.closePath();
}));

// X
glyphs.push(createGlyph('X', 88, 540, (p) => {
  p.moveTo(50, 0);
  p.lineTo(50 + STROKE + 10, 0);
  p.lineTo(270 + STROKE/2, 320);
  p.lineTo(490 - 10, CAP_HEIGHT);
  p.lineTo(490 - STROKE - 10, CAP_HEIGHT);
  p.lineTo(270, 380);
  p.lineTo(50, 0);
  p.closePath();
  p.moveTo(490, 0);
  p.lineTo(490 + STROKE - 10, 0);
  p.lineTo(270 + STROKE/2, 320);
  p.lineTo(50 + STROKE + 10, CAP_HEIGHT);
  p.lineTo(50, CAP_HEIGHT);
  p.lineTo(270, 380);
  p.lineTo(490, 0);
  p.closePath();
}));

// Y
glyphs.push(createGlyph('Y', 89, 540, (p) => {
  p.moveTo(0, CAP_HEIGHT);
  p.lineTo(STROKE + 10, CAP_HEIGHT);
  p.lineTo(270 + STROKE/2, 360);
  p.lineTo(270 - STROKE/2, 360);
  p.closePath();
  p.moveTo(540 - STROKE - 10, CAP_HEIGHT);
  p.lineTo(540, CAP_HEIGHT);
  p.lineTo(270 + STROKE/2, 360);
  p.lineTo(270 - STROKE/2, 360);
  p.closePath();
  stem(p, 270 - STROKE/2, 0, STROKE, 360);
}));

// Z
glyphs.push(createGlyph('Z', 90, 520, (p) => {
  hbar(p, 50, CAP_HEIGHT - STROKE, 420, STROKE);
  hbar(p, 50, 0, 420, STROKE);
  // Diagonal
  p.moveTo(50, 0);
  p.lineTo(50 + STROKE + 20, STROKE);
  p.lineTo(470, CAP_HEIGHT);
  p.lineTo(470 - STROKE - 20, CAP_HEIGHT - STROKE);
  p.closePath();
}));

// ─── LOWERCASE ─────────────────────────────────────────
// Lowercase based on x-height with organic curves

// a
glyphs.push(createGlyph('a', 97, 480, (p) => {
  // Bowl
  p.moveTo(240, 0);
  p.quadraticCurveTo(60, 0, 60, 240);
  p.quadraticCurveTo(60, X_HEIGHT, 240, X_HEIGHT);
  p.quadraticCurveTo(380, X_HEIGHT, 380, 240);
  p.quadraticCurveTo(380, 0, 240, 0);
  p.closePath();
  p.moveTo(240, THIN);
  p.quadraticCurveTo(140, THIN, 140, 240);
  p.quadraticCurveTo(140, X_HEIGHT - THIN, 240, X_HEIGHT - THIN);
  p.quadraticCurveTo(305, X_HEIGHT - THIN, 305, 240);
  p.quadraticCurveTo(305, THIN, 240, THIN);
  p.closePath();
  // Right stem
  stem(p, 380 - STROKE, 0, STROKE, X_HEIGHT);
}));

// b
glyphs.push(createGlyph('b', 98, 500, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  // Bowl
  p.moveTo(260, 0);
  p.quadraticCurveTo(440, 0, 440, 240);
  p.quadraticCurveTo(440, X_HEIGHT, 260, X_HEIGHT);
  p.lineTo(60 + STROKE, X_HEIGHT);
  p.lineTo(60 + STROKE, 0);
  p.lineTo(260, 0);
  p.closePath();
  p.moveTo(260, THIN);
  p.lineTo(60 + STROKE, THIN);
  p.lineTo(60 + STROKE, X_HEIGHT - THIN);
  p.lineTo(260, X_HEIGHT - THIN);
  p.quadraticCurveTo(360, X_HEIGHT - THIN, 360, 240);
  p.quadraticCurveTo(360, THIN, 260, THIN);
  p.closePath();
}));

// c
glyphs.push(createGlyph('c', 99, 430, (p) => {
  p.moveTo(380, 90);
  p.quadraticCurveTo(380, 0, 220, 0);
  p.quadraticCurveTo(55, 0, 55, 240);
  p.quadraticCurveTo(55, X_HEIGHT, 220, X_HEIGHT);
  p.quadraticCurveTo(380, X_HEIGHT, 380, 390);
  p.lineTo(380, 390 + THIN);
  p.quadraticCurveTo(320, X_HEIGHT - THIN, 220, X_HEIGHT - THIN);
  p.quadraticCurveTo(55 + STROKE, X_HEIGHT - THIN, 55 + STROKE, 240);
  p.quadraticCurveTo(55 + STROKE, THIN, 220, THIN);
  p.quadraticCurveTo(320, THIN, 380, 90 + THIN);
  p.closePath();
}));

// d
glyphs.push(createGlyph('d', 100, 500, (p) => {
  stem(p, 500 - STROKE - 60, 0, STROKE, CAP_HEIGHT);
  // Bowl
  p.moveTo(240, 0);
  p.quadraticCurveTo(60, 0, 60, 240);
  p.quadraticCurveTo(60, X_HEIGHT, 240, X_HEIGHT);
  p.lineTo(500 - 60 - STROKE, X_HEIGHT);
  p.lineTo(500 - 60 - STROKE, 0);
  p.lineTo(240, 0);
  p.closePath();
  p.moveTo(240, THIN);
  p.lineTo(500 - 60 - STROKE, THIN);
  p.lineTo(500 - 60 - STROKE, X_HEIGHT - THIN);
  p.lineTo(240, X_HEIGHT - THIN);
  p.quadraticCurveTo(140, X_HEIGHT - THIN, 140, 240);
  p.quadraticCurveTo(140, THIN, 240, THIN);
  p.closePath();
}));

// e
glyphs.push(createGlyph('e', 101, 460, (p) => {
  // Outer shape
  p.moveTo(390, 90);
  p.quadraticCurveTo(390, 0, 230, 0);
  p.quadraticCurveTo(55, 0, 55, 240);
  p.quadraticCurveTo(55, X_HEIGHT, 230, X_HEIGHT);
  p.quadraticCurveTo(395, X_HEIGHT, 395, 240);
  p.lineTo(395, 240);
  p.lineTo(55 + STROKE, 240);
  p.quadraticCurveTo(55 + STROKE, THIN, 230, THIN);
  p.quadraticCurveTo(330, THIN, 390, 90 + THIN);
  p.closePath();
  // Crossbar + top inner
  p.moveTo(55 + STROKE, 260);
  p.lineTo(395 - THIN, 260);
  p.quadraticCurveTo(395 - THIN, X_HEIGHT - THIN, 230, X_HEIGHT - THIN);
  p.quadraticCurveTo(55 + STROKE, X_HEIGHT - THIN, 55 + STROKE, 260);
  p.closePath();
}));

// f
glyphs.push(createGlyph('f', 102, 300, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT - 120);
  // Top curve
  p.moveTo(60 + STROKE, CAP_HEIGHT - 120);
  p.quadraticCurveTo(60 + STROKE, CAP_HEIGHT, 200, CAP_HEIGHT);
  p.lineTo(200, CAP_HEIGHT - THIN);
  p.quadraticCurveTo(60 + STROKE + THIN, CAP_HEIGHT - THIN, 60 + STROKE, CAP_HEIGHT - 120);
  p.closePath();
  // Crossbar
  hbar(p, 30, X_HEIGHT - THIN/2, 240, THIN);
}));

// g
glyphs.push(createGlyph('g', 103, 500, (p) => {
  // Bowl
  p.moveTo(240, 0);
  p.quadraticCurveTo(60, 0, 60, 240);
  p.quadraticCurveTo(60, X_HEIGHT, 240, X_HEIGHT);
  p.quadraticCurveTo(380, X_HEIGHT, 380, 240);
  p.quadraticCurveTo(380, 0, 240, 0);
  p.closePath();
  p.moveTo(240, THIN);
  p.quadraticCurveTo(140, THIN, 140, 240);
  p.quadraticCurveTo(140, X_HEIGHT - THIN, 240, X_HEIGHT - THIN);
  p.quadraticCurveTo(305, X_HEIGHT - THIN, 305, 240);
  p.quadraticCurveTo(305, THIN, 240, THIN);
  p.closePath();
  // Descending stem + tail
  p.moveTo(380 - STROKE, -150);
  p.quadraticCurveTo(380 - STROKE, DESCENDER, 240, DESCENDER);
  p.quadraticCurveTo(100, DESCENDER, 100, -120);
  p.lineTo(100 + THIN, -120);
  p.quadraticCurveTo(100 + THIN, DESCENDER + THIN, 240, DESCENDER + THIN);
  p.quadraticCurveTo(380 - STROKE - THIN, DESCENDER + THIN, 380 - STROKE, -150);
  p.closePath();
  stem(p, 380 - STROKE, -150, STROKE, X_HEIGHT + 150);
}));

// h
glyphs.push(createGlyph('h', 104, 480, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  stem(p, 480 - STROKE - 60, 0, STROKE, 340);
  // Shoulder
  p.moveTo(60 + STROKE, 340);
  p.quadraticCurveTo(60 + STROKE, X_HEIGHT, 240, X_HEIGHT);
  p.quadraticCurveTo(480 - 60 - STROKE, X_HEIGHT, 480 - 60 - STROKE, 340);
  p.lineTo(480 - 60, 340);
  p.quadraticCurveTo(480 - 60, X_HEIGHT - THIN, 240, X_HEIGHT - THIN);
  p.quadraticCurveTo(60 + STROKE + THIN, X_HEIGHT - THIN, 60 + STROKE, 340);
  p.closePath();
}));

// i
glyphs.push(createGlyph('i', 105, 220, (p) => {
  stem(p, 68, 0, STROKE, X_HEIGHT);
  // Dot
  p.moveTo(68, 560);
  p.lineTo(68 + STROKE, 560);
  p.lineTo(68 + STROKE, 560 + STROKE);
  p.lineTo(68, 560 + STROKE);
  p.closePath();
}));

// j
glyphs.push(createGlyph('j', 106, 220, (p) => {
  stem(p, 68, -80, STROKE, X_HEIGHT + 80);
  // Dot
  p.moveTo(68, 560);
  p.lineTo(68 + STROKE, 560);
  p.lineTo(68 + STROKE, 560 + STROKE);
  p.lineTo(68, 560 + STROKE);
  p.closePath();
  // Tail
  p.moveTo(68, -80);
  p.quadraticCurveTo(68, DESCENDER, -20, DESCENDER);
  p.lineTo(-20, DESCENDER + THIN);
  p.quadraticCurveTo(68 - THIN, DESCENDER + THIN, 68, -80);
  p.closePath();
}));

// k
glyphs.push(createGlyph('k', 107, 440, (p) => {
  stem(p, 60, 0, STROKE, CAP_HEIGHT);
  p.moveTo(60 + STROKE, 230);
  p.lineTo(370, X_HEIGHT);
  p.lineTo(370 + STROKE, X_HEIGHT);
  p.lineTo(60 + STROKE, 230 + STROKE);
  p.closePath();
  p.moveTo(60 + STROKE, 260);
  p.lineTo(390, 0);
  p.lineTo(390 + STROKE + 10, 0);
  p.lineTo(60 + STROKE, 260 + STROKE - 20);
  p.closePath();
}));

// l
glyphs.push(createGlyph('l', 108, 220, (p) => {
  stem(p, 68, 0, STROKE, CAP_HEIGHT);
}));

// m
glyphs.push(createGlyph('m', 109, 720, (p) => {
  stem(p, 50, 0, STROKE, X_HEIGHT);
  stem(p, 310, 0, STROKE, 340);
  stem(p, 720 - STROKE - 50, 0, STROKE, 340);
  // First shoulder
  p.moveTo(50 + STROKE, 340);
  p.quadraticCurveTo(50 + STROKE, X_HEIGHT, 180, X_HEIGHT);
  p.quadraticCurveTo(310, X_HEIGHT, 310, 340);
  p.lineTo(310 + STROKE, 340);
  p.quadraticCurveTo(310 + STROKE, X_HEIGHT - THIN, 180, X_HEIGHT - THIN);
  p.quadraticCurveTo(50 + STROKE + THIN, X_HEIGHT - THIN, 50 + STROKE, 340);
  p.closePath();
  // Second shoulder
  p.moveTo(310 + STROKE, 340);
  p.quadraticCurveTo(310 + STROKE, X_HEIGHT, 480, X_HEIGHT);
  p.quadraticCurveTo(720 - 50 - STROKE, X_HEIGHT, 720 - 50 - STROKE, 340);
  p.lineTo(720 - 50, 340);
  p.quadraticCurveTo(720 - 50, X_HEIGHT - THIN, 480, X_HEIGHT - THIN);
  p.quadraticCurveTo(310 + STROKE + THIN, X_HEIGHT - THIN, 310 + STROKE, 340);
  p.closePath();
}));

// n
glyphs.push(createGlyph('n', 110, 480, (p) => {
  stem(p, 60, 0, STROKE, X_HEIGHT);
  stem(p, 480 - STROKE - 60, 0, STROKE, 340);
  p.moveTo(60 + STROKE, 340);
  p.quadraticCurveTo(60 + STROKE, X_HEIGHT, 240, X_HEIGHT);
  p.quadraticCurveTo(480 - 60 - STROKE, X_HEIGHT, 480 - 60 - STROKE, 340);
  p.lineTo(480 - 60, 340);
  p.quadraticCurveTo(480 - 60, X_HEIGHT - THIN, 240, X_HEIGHT - THIN);
  p.quadraticCurveTo(60 + STROKE + THIN, X_HEIGHT - THIN, 60 + STROKE, 340);
  p.closePath();
}));

// o
glyphs.push(createGlyph('o', 111, 480, (p) => {
  p.moveTo(240, 0);
  p.quadraticCurveTo(55, 0, 55, 240);
  p.quadraticCurveTo(55, X_HEIGHT, 240, X_HEIGHT);
  p.quadraticCurveTo(425, X_HEIGHT, 425, 240);
  p.quadraticCurveTo(425, 0, 240, 0);
  p.closePath();
  p.moveTo(240, THIN);
  p.quadraticCurveTo(345, THIN, 345, 240);
  p.quadraticCurveTo(345, X_HEIGHT - THIN, 240, X_HEIGHT - THIN);
  p.quadraticCurveTo(135, X_HEIGHT - THIN, 135, 240);
  p.quadraticCurveTo(135, THIN, 240, THIN);
  p.closePath();
}));

// p
glyphs.push(createGlyph('p', 112, 500, (p) => {
  stem(p, 60, DESCENDER, STROKE, CAP_HEIGHT - DESCENDER - 200);
  p.moveTo(260, 0);
  p.quadraticCurveTo(440, 0, 440, 240);
  p.quadraticCurveTo(440, X_HEIGHT, 260, X_HEIGHT);
  p.lineTo(60 + STROKE, X_HEIGHT);
  p.lineTo(60 + STROKE, 0);
  p.lineTo(260, 0);
  p.closePath();
  p.moveTo(260, THIN);
  p.lineTo(60 + STROKE, THIN);
  p.lineTo(60 + STROKE, X_HEIGHT - THIN);
  p.lineTo(260, X_HEIGHT - THIN);
  p.quadraticCurveTo(360, X_HEIGHT - THIN, 360, 240);
  p.quadraticCurveTo(360, THIN, 260, THIN);
  p.closePath();
}));

// q
glyphs.push(createGlyph('q', 113, 500, (p) => {
  stem(p, 500 - STROKE - 60, DESCENDER, STROKE, CAP_HEIGHT - DESCENDER - 200);
  p.moveTo(240, 0);
  p.quadraticCurveTo(60, 0, 60, 240);
  p.quadraticCurveTo(60, X_HEIGHT, 240, X_HEIGHT);
  p.lineTo(500 - 60 - STROKE, X_HEIGHT);
  p.lineTo(500 - 60 - STROKE, 0);
  p.lineTo(240, 0);
  p.closePath();
  p.moveTo(240, THIN);
  p.lineTo(500 - 60 - STROKE, THIN);
  p.lineTo(500 - 60 - STROKE, X_HEIGHT - THIN);
  p.lineTo(240, X_HEIGHT - THIN);
  p.quadraticCurveTo(140, X_HEIGHT - THIN, 140, 240);
  p.quadraticCurveTo(140, THIN, 240, THIN);
  p.closePath();
}));

// r
glyphs.push(createGlyph('r', 114, 320, (p) => {
  stem(p, 60, 0, STROKE, X_HEIGHT);
  p.moveTo(60 + STROKE, 360);
  p.quadraticCurveTo(60 + STROKE, X_HEIGHT, 200, X_HEIGHT);
  p.lineTo(280, X_HEIGHT);
  p.lineTo(280, X_HEIGHT - THIN);
  p.lineTo(200, X_HEIGHT - THIN);
  p.quadraticCurveTo(60 + STROKE + THIN, X_HEIGHT - THIN, 60 + STROKE, 360);
  p.closePath();
}));

// s
glyphs.push(createGlyph('s', 115, 400, (p) => {
  p.moveTo(340, 390);
  p.quadraticCurveTo(340, X_HEIGHT, 200, X_HEIGHT);
  p.quadraticCurveTo(60, X_HEIGHT, 60, 380);
  p.lineTo(60 + THIN, 380);
  p.quadraticCurveTo(60 + THIN, X_HEIGHT - THIN, 200, X_HEIGHT - THIN);
  p.quadraticCurveTo(340 - THIN, X_HEIGHT - THIN, 340 - THIN, 390);
  p.closePath();
  p.moveTo(60, 380);
  p.quadraticCurveTo(60, 260, 200, 250);
  p.quadraticCurveTo(340, 240, 340, 100);
  p.quadraticCurveTo(340, 0, 200, 0);
  p.quadraticCurveTo(60, 0, 60, 90);
  p.lineTo(60 + THIN, 90);
  p.quadraticCurveTo(60 + THIN, THIN, 200, THIN);
  p.quadraticCurveTo(340 - THIN, THIN, 340 - THIN, 100);
  p.quadraticCurveTo(340 - THIN, 225, 200, 235);
  p.quadraticCurveTo(60 + THIN, 245, 60 + THIN, 380);
  p.closePath();
}));

// t
glyphs.push(createGlyph('t', 116, 300, (p) => {
  stem(p, 80, 0, STROKE, CAP_HEIGHT - 150);
  hbar(p, 30, X_HEIGHT - THIN/2, 240, THIN);
}));

// u
glyphs.push(createGlyph('u', 117, 480, (p) => {
  stem(p, 480 - STROKE - 60, 0, STROKE, X_HEIGHT);
  p.moveTo(60, 140);
  p.lineTo(60, X_HEIGHT);
  p.lineTo(60 + STROKE, X_HEIGHT);
  p.lineTo(60 + STROKE, 140);
  p.quadraticCurveTo(60 + STROKE, THIN, 240, THIN);
  p.quadraticCurveTo(480 - 60 - STROKE, THIN, 480 - 60 - STROKE, 140);
  p.lineTo(480 - 60, 140);
  p.quadraticCurveTo(480 - 60, 0, 240, 0);
  p.quadraticCurveTo(60, 0, 60, 140);
  p.closePath();
}));

// v
glyphs.push(createGlyph('v', 118, 440, (p) => {
  p.moveTo(0, X_HEIGHT);
  p.lineTo(STROKE, X_HEIGHT);
  p.lineTo(220 + 10, 0);
  p.lineTo(220 - 10, 0);
  p.closePath();
  p.moveTo(440 - STROKE, X_HEIGHT);
  p.lineTo(440, X_HEIGHT);
  p.lineTo(220 + 10, 0);
  p.lineTo(220 - 10, 0);
  p.closePath();
}));

// w
glyphs.push(createGlyph('w', 119, 640, (p) => {
  const s = STROKE * 0.75;
  p.moveTo(0, X_HEIGHT); p.lineTo(s, X_HEIGHT); p.lineTo(160 + s/2, 40); p.lineTo(160 - s/2, 40); p.closePath();
  p.moveTo(160 - s/2, 40); p.lineTo(160 + s/2, 40); p.lineTo(320 + s/2, X_HEIGHT); p.lineTo(320 - s/2, X_HEIGHT); p.closePath();
  p.moveTo(320 - s/2, X_HEIGHT); p.lineTo(320 + s/2, X_HEIGHT); p.lineTo(480 + s/2, 40); p.lineTo(480 - s/2, 40); p.closePath();
  p.moveTo(480 - s/2, 40); p.lineTo(480 + s/2, 40); p.lineTo(640, X_HEIGHT); p.lineTo(640 - s, X_HEIGHT); p.closePath();
}));

// x
glyphs.push(createGlyph('x', 120, 420, (p) => {
  p.moveTo(40, 0); p.lineTo(40 + STROKE, 0); p.lineTo(210 + STROKE/2, 210); p.lineTo(380 - 10, X_HEIGHT); p.lineTo(380 - STROKE - 10, X_HEIGHT); p.lineTo(210, 270); p.closePath();
  p.moveTo(380, 0); p.lineTo(380 + STROKE - 20, 0); p.lineTo(210 + STROKE/2, 210); p.lineTo(40 + STROKE, X_HEIGHT); p.lineTo(40, X_HEIGHT); p.lineTo(210, 270); p.closePath();
}));

// y
glyphs.push(createGlyph('y', 121, 440, (p) => {
  p.moveTo(0, X_HEIGHT); p.lineTo(STROKE, X_HEIGHT); p.lineTo(220 + 10, 40); p.lineTo(220 - 10, 40); p.closePath();
  p.moveTo(440 - STROKE, X_HEIGHT); p.lineTo(440, X_HEIGHT); p.lineTo(220 + 10, 40); p.lineTo(220 - 10, 40); p.closePath();
  // Descender
  p.moveTo(220 - STROKE/2, 40); p.lineTo(220 + STROKE/2, 40);
  p.lineTo(220 + STROKE/2, -100);
  p.quadraticCurveTo(220 + STROKE/2, DESCENDER, 120, DESCENDER);
  p.lineTo(120, DESCENDER + THIN);
  p.quadraticCurveTo(220 - STROKE/2, DESCENDER + THIN, 220 - STROKE/2, -100);
  p.closePath();
}));

// z
glyphs.push(createGlyph('z', 122, 400, (p) => {
  hbar(p, 40, X_HEIGHT - THIN, 320, THIN);
  hbar(p, 40, 0, 320, THIN);
  p.moveTo(40, 0); p.lineTo(40 + STROKE + 10, THIN); p.lineTo(360, X_HEIGHT); p.lineTo(360 - STROKE - 10, X_HEIGHT - THIN); p.closePath();
}));

// ─── NUMBERS ───────────────────────────────────────────

const numbers = [
  { char: '0', code: 48, w: 480 },
  { char: '1', code: 49, w: 280 },
  { char: '2', code: 50, w: 460 },
  { char: '3', code: 51, w: 460 },
  { char: '4', code: 52, w: 480 },
  { char: '5', code: 53, w: 460 },
  { char: '6', code: 54, w: 460 },
  { char: '7', code: 55, w: 460 },
  { char: '8', code: 56, w: 460 },
  { char: '9', code: 57, w: 460 },
];

// 0
glyphs.push(createGlyph('zero', 48, 500, (p) => {
  p.moveTo(250, 0); p.quadraticCurveTo(60, 0, 60, 350); p.quadraticCurveTo(60, CAP_HEIGHT, 250, CAP_HEIGHT);
  p.quadraticCurveTo(440, CAP_HEIGHT, 440, 350); p.quadraticCurveTo(440, 0, 250, 0); p.closePath();
  p.moveTo(250, STROKE); p.quadraticCurveTo(360, STROKE, 360, 350); p.quadraticCurveTo(360, CAP_HEIGHT - STROKE, 250, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(140, CAP_HEIGHT - STROKE, 140, 350); p.quadraticCurveTo(140, STROKE, 250, STROKE); p.closePath();
}));

// 1
glyphs.push(createGlyph('one', 49, 300, (p) => {
  stem(p, 110, 0, STROKE, CAP_HEIGHT);
  // Serif/flag
  p.moveTo(110, CAP_HEIGHT - STROKE - 30); p.lineTo(50, CAP_HEIGHT - STROKE - 80); p.lineTo(50, CAP_HEIGHT - 80 - THIN); p.lineTo(110, CAP_HEIGHT - 30); p.closePath();
}));

// 2
glyphs.push(createGlyph('two', 50, 470, (p) => {
  p.moveTo(60, 520); p.quadraticCurveTo(60, CAP_HEIGHT, 235, CAP_HEIGHT); p.quadraticCurveTo(410, CAP_HEIGHT, 410, 530);
  p.quadraticCurveTo(410, 350, 60, STROKE); p.lineTo(410, STROKE); p.lineTo(410, 0); p.lineTo(60, 0); p.lineTo(60, STROKE);
  p.quadraticCurveTo(330, 350, 330, 530); p.quadraticCurveTo(330, CAP_HEIGHT - THIN, 235, CAP_HEIGHT - THIN);
  p.quadraticCurveTo(60 + THIN, CAP_HEIGHT - THIN, 60 + THIN, 520); p.closePath();
}));

// 3
glyphs.push(createGlyph('three', 51, 470, (p) => {
  p.moveTo(80, 580); p.quadraticCurveTo(80, CAP_HEIGHT, 240, CAP_HEIGHT); p.quadraticCurveTo(400, CAP_HEIGHT, 400, 540);
  p.quadraticCurveTo(400, 380, 240, 370); p.quadraticCurveTo(400, 360, 400, 170);
  p.quadraticCurveTo(400, 0, 240, 0); p.quadraticCurveTo(80, 0, 80, 120);
  p.lineTo(80 + THIN, 120); p.quadraticCurveTo(80 + THIN, THIN, 240, THIN);
  p.quadraticCurveTo(320, THIN, 320, 170); p.quadraticCurveTo(320, 340, 240, 350);
  p.lineTo(240, 350 + THIN);
  p.quadraticCurveTo(320, 360, 320, 540); p.quadraticCurveTo(320, CAP_HEIGHT - THIN, 240, CAP_HEIGHT - THIN);
  p.quadraticCurveTo(80 + THIN, CAP_HEIGHT - THIN, 80 + THIN, 580); p.closePath();
}));

// 4
glyphs.push(createGlyph('four', 52, 490, (p) => {
  stem(p, 330, 0, STROKE, CAP_HEIGHT);
  // Horizontal
  hbar(p, 40, 240, 400, THIN);
  // Diagonal
  p.moveTo(330, 260); p.lineTo(40, 260); p.lineTo(330, CAP_HEIGHT); p.lineTo(330, CAP_HEIGHT - STROKE - 20); p.lineTo(120, 260 + THIN); p.lineTo(330, 260 + THIN); p.closePath();
}));

// 5
glyphs.push(createGlyph('five', 53, 470, (p) => {
  hbar(p, 80, CAP_HEIGHT - STROKE, 310, STROKE);
  stem(p, 80, 340, STROKE, CAP_HEIGHT - STROKE - 340);
  p.moveTo(80 + STROKE, 380); p.lineTo(240, 380); p.quadraticCurveTo(400, 380, 400, 190);
  p.quadraticCurveTo(400, 0, 240, 0); p.quadraticCurveTo(80, 0, 80, 100); p.lineTo(80 + THIN, 100);
  p.quadraticCurveTo(80 + THIN, THIN, 240, THIN); p.quadraticCurveTo(320, THIN, 320, 190);
  p.quadraticCurveTo(320, 380 - THIN, 240, 380 - THIN); p.lineTo(80 + STROKE, 380 - THIN); p.closePath();
}));

// 6
glyphs.push(createGlyph('six', 54, 470, (p) => {
  p.moveTo(380, 580); p.quadraticCurveTo(380, CAP_HEIGHT, 240, CAP_HEIGHT);
  p.quadraticCurveTo(65, CAP_HEIGHT, 65, 350); p.quadraticCurveTo(65, 0, 240, 0);
  p.quadraticCurveTo(400, 0, 400, 190); p.quadraticCurveTo(400, 380, 240, 380);
  p.quadraticCurveTo(145, 380, 145, 350);
  p.quadraticCurveTo(145, 380 - THIN, 240, 380 - THIN); p.quadraticCurveTo(320, 380 - THIN, 320, 190);
  p.quadraticCurveTo(320, THIN, 240, THIN); p.quadraticCurveTo(145, THIN, 145, 350);
  p.quadraticCurveTo(145, CAP_HEIGHT - THIN, 240, CAP_HEIGHT - THIN);
  p.quadraticCurveTo(380 - THIN, CAP_HEIGHT - THIN, 380 - THIN, 580); p.closePath();
}));

// 7
glyphs.push(createGlyph('seven', 55, 460, (p) => {
  hbar(p, 40, CAP_HEIGHT - STROKE, 380, STROKE);
  p.moveTo(420, CAP_HEIGHT - STROKE); p.lineTo(160, 0); p.lineTo(160 + STROKE + 10, 0); p.lineTo(420 + THIN, CAP_HEIGHT - STROKE); p.closePath();
}));

// 8
glyphs.push(createGlyph('eight', 56, 470, (p) => {
  // Top bowl
  p.moveTo(235, 360); p.quadraticCurveTo(80, 360, 80, 530); p.quadraticCurveTo(80, CAP_HEIGHT, 235, CAP_HEIGHT);
  p.quadraticCurveTo(390, CAP_HEIGHT, 390, 530); p.quadraticCurveTo(390, 360, 235, 360); p.closePath();
  p.moveTo(235, 360 + THIN); p.quadraticCurveTo(310, 360 + THIN, 310, 530);
  p.quadraticCurveTo(310, CAP_HEIGHT - THIN, 235, CAP_HEIGHT - THIN);
  p.quadraticCurveTo(160, CAP_HEIGHT - THIN, 160, 530);
  p.quadraticCurveTo(160, 360 + THIN, 235, 360 + THIN); p.closePath();
  // Bottom bowl
  p.moveTo(235, 0); p.quadraticCurveTo(60, 0, 60, 180); p.quadraticCurveTo(60, 360, 235, 360);
  p.quadraticCurveTo(410, 360, 410, 180); p.quadraticCurveTo(410, 0, 235, 0); p.closePath();
  p.moveTo(235, THIN); p.quadraticCurveTo(330, THIN, 330, 180);
  p.quadraticCurveTo(330, 360 - THIN, 235, 360 - THIN);
  p.quadraticCurveTo(140, 360 - THIN, 140, 180);
  p.quadraticCurveTo(140, THIN, 235, THIN); p.closePath();
}));

// 9
glyphs.push(createGlyph('nine', 57, 470, (p) => {
  p.moveTo(90, 120); p.quadraticCurveTo(90, 0, 230, 0);
  p.quadraticCurveTo(405, 0, 405, 350); p.quadraticCurveTo(405, CAP_HEIGHT, 230, CAP_HEIGHT);
  p.quadraticCurveTo(70, CAP_HEIGHT, 70, 510); p.quadraticCurveTo(70, 320, 230, 320);
  p.quadraticCurveTo(325, 320, 325, 350);
  p.quadraticCurveTo(325, 320 + THIN, 230, 320 + THIN); p.quadraticCurveTo(150, 320 + THIN, 150, 510);
  p.quadraticCurveTo(150, CAP_HEIGHT - THIN, 230, CAP_HEIGHT - THIN);
  p.quadraticCurveTo(325, CAP_HEIGHT - THIN, 325, 350);
  p.quadraticCurveTo(325, THIN, 230, THIN);
  p.quadraticCurveTo(90 + THIN, THIN, 90 + THIN, 120); p.closePath();
}));

// ─── PUNCTUATION ───────────────────────────────────────

// Period
glyphs.push(createGlyph('period', 46, 220, (p) => {
  p.moveTo(68, 0); p.lineTo(68 + STROKE, 0); p.lineTo(68 + STROKE, STROKE); p.lineTo(68, STROKE); p.closePath();
}));

// Comma
glyphs.push(createGlyph('comma', 44, 220, (p) => {
  p.moveTo(68, STROKE); p.lineTo(68 + STROKE, STROKE); p.lineTo(68 + STROKE, 0); p.lineTo(68, -80); p.closePath();
}));

// Exclamation
glyphs.push(createGlyph('exclam', 33, 220, (p) => {
  stem(p, 68, 150, STROKE, CAP_HEIGHT - 150);
  p.moveTo(68, 0); p.lineTo(68 + STROKE, 0); p.lineTo(68 + STROKE, STROKE); p.lineTo(68, STROKE); p.closePath();
}));

// Question mark
glyphs.push(createGlyph('question', 63, 420, (p) => {
  p.moveTo(60, 520); p.quadraticCurveTo(60, CAP_HEIGHT, 210, CAP_HEIGHT);
  p.quadraticCurveTo(360, CAP_HEIGHT, 360, 530);
  p.quadraticCurveTo(360, 380, 210 + STROKE/2, 280);
  p.lineTo(210 + STROKE/2, 180);
  p.lineTo(210 - STROKE/2, 180);
  p.lineTo(210 - STROKE/2, 280);
  p.quadraticCurveTo(280, 380, 280, 530);
  p.quadraticCurveTo(280, CAP_HEIGHT - THIN, 210, CAP_HEIGHT - THIN);
  p.quadraticCurveTo(60 + THIN, CAP_HEIGHT - THIN, 60 + THIN, 520); p.closePath();
  p.moveTo(210 - STROKE/2, 0); p.lineTo(210 + STROKE/2, 0); p.lineTo(210 + STROKE/2, STROKE); p.lineTo(210 - STROKE/2, STROKE); p.closePath();
}));

// Hyphen
glyphs.push(createGlyph('hyphen', 45, 340, (p) => {
  hbar(p, 50, 240, 240, THIN);
}));

// En dash
glyphs.push(createGlyph('endash', 8211, 440, (p) => {
  hbar(p, 30, 260, 380, THIN);
}));

// Em dash
glyphs.push(createGlyph('emdash', 8212, 600, (p) => {
  hbar(p, 30, 260, 540, THIN);
}));

// Apostrophe
glyphs.push(createGlyph('quotesingle', 39, 180, (p) => {
  p.moveTo(50, CAP_HEIGHT); p.lineTo(50 + STROKE, CAP_HEIGHT); p.lineTo(50 + STROKE, CAP_HEIGHT - 180); p.lineTo(50, CAP_HEIGHT - 220); p.closePath();
}));

// Colon
glyphs.push(createGlyph('colon', 58, 220, (p) => {
  p.moveTo(68, 0); p.lineTo(68 + STROKE, 0); p.lineTo(68 + STROKE, STROKE); p.lineTo(68, STROKE); p.closePath();
  p.moveTo(68, 320); p.lineTo(68 + STROKE, 320); p.lineTo(68 + STROKE, 320 + STROKE); p.lineTo(68, 320 + STROKE); p.closePath();
}));

// Dollar
glyphs.push(createGlyph('dollar', 36, 480, (p) => {
  // Same as S but slightly wider, plus vertical bar
  stem(p, 200, -40, THIN, CAP_HEIGHT + 80);
  // Reuse S-like shape
  p.moveTo(390, 580); p.quadraticCurveTo(390, CAP_HEIGHT, 240, CAP_HEIGHT);
  p.quadraticCurveTo(70, CAP_HEIGHT, 70, 560); p.lineTo(70 + THIN, 560);
  p.quadraticCurveTo(70 + THIN, CAP_HEIGHT - STROKE, 240, CAP_HEIGHT - STROKE);
  p.quadraticCurveTo(390 - THIN, CAP_HEIGHT - STROKE, 390 - THIN, 580); p.closePath();
  p.moveTo(70, 560); p.quadraticCurveTo(70, 380, 240, 370);
  p.quadraticCurveTo(410, 360, 410, 160); p.quadraticCurveTo(410, 0, 240, 0);
  p.quadraticCurveTo(70, 0, 70, 120); p.lineTo(70 + THIN, 120);
  p.quadraticCurveTo(70 + THIN, STROKE, 240, STROKE);
  p.quadraticCurveTo(410 - THIN, STROKE, 410 - THIN, 160);
  p.quadraticCurveTo(410 - THIN, 340, 240, 350);
  p.quadraticCurveTo(70 + THIN, 360, 70 + THIN, 560); p.closePath();
}));

// Ampersand (simplified)
glyphs.push(createGlyph('ampersand', 38, 560, (p) => {
  // Simplified & shape
  p.moveTo(280, 0); p.quadraticCurveTo(100, 0, 100, 160); p.quadraticCurveTo(100, 310, 230, 360);
  p.quadraticCurveTo(100, 430, 100, 540); p.quadraticCurveTo(100, CAP_HEIGHT, 240, CAP_HEIGHT);
  p.quadraticCurveTo(380, CAP_HEIGHT, 380, 540); p.quadraticCurveTo(380, 430, 260, 360);
  p.lineTo(460, 0); p.lineTo(460 - STROKE - 10, 0); p.lineTo(310, 280);
  p.quadraticCurveTo(300, 380, 300, 540); p.quadraticCurveTo(300, CAP_HEIGHT - THIN, 240, CAP_HEIGHT - THIN);
  p.quadraticCurveTo(180, CAP_HEIGHT - THIN, 180, 540); p.quadraticCurveTo(180, 400, 280, 340);
  p.lineTo(180, 340); p.quadraticCurveTo(180, 310, 180, 160);
  p.quadraticCurveTo(180, THIN, 280, THIN); p.closePath();
}));

// At sign
glyphs.push(createGlyph('at', 64, 700, (p) => {
  // Outer circle
  p.moveTo(350, -40); p.quadraticCurveTo(60, -40, 60, 350); p.quadraticCurveTo(60, 740, 350, 740);
  p.quadraticCurveTo(600, 740, 630, 500); p.lineTo(630 - THIN, 500);
  p.quadraticCurveTo(600, 740 - THIN, 350, 740 - THIN);
  p.quadraticCurveTo(60 + THIN, 740 - THIN, 60 + THIN, 350);
  p.quadraticCurveTo(60 + THIN, -40 + THIN, 350, -40 + THIN); p.closePath();
  // Inner a-shape (simplified)
  p.moveTo(350, 100); p.quadraticCurveTo(200, 100, 200, 350); p.quadraticCurveTo(200, 580, 350, 580);
  p.quadraticCurveTo(480, 580, 480, 350); p.quadraticCurveTo(480, 100, 350, 100); p.closePath();
  p.moveTo(350, 160); p.quadraticCurveTo(420, 160, 420, 350); p.quadraticCurveTo(420, 520, 350, 520);
  p.quadraticCurveTo(260, 520, 260, 350); p.quadraticCurveTo(260, 160, 350, 160); p.closePath();
  stem(p, 480 - THIN, 100, THIN, 480);
}));

// ─── Build Font ────────────────────────────────────────

const font = new opentype.Font({
  familyName: 'Lua Mae',
  styleName: 'Regular',
  unitsPerEm: UNITS_PER_EM,
  ascender: ASCENDER,
  descender: DESCENDER,
  glyphs: glyphs,
});

// Generate font files
const outputDir = path.join(__dirname);

// OTF
const otfBuffer = font.download ? null : null;
const arrayBuffer = font.toArrayBuffer();
const buffer = Buffer.from(arrayBuffer);

const otfPath = path.join(outputDir, 'LuaMae-Regular.otf');
fs.writeFileSync(otfPath, buffer);
console.log('Written:', otfPath);

// WOFF2 (opentype.js doesn't natively support woff2, but we output OTF)
// For the web, we can convert or use OTF directly
console.log('\nFont generated successfully!');
console.log('Family: Lua Mae');
console.log('Glyphs:', glyphs.length);
console.log(`Characters: A-Z, a-z, 0-9, and punctuation (.,!?-:$&@')`);
