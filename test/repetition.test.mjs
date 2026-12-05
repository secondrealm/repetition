import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const app = new URL('../app/', import.meta.url);
const source = await readFile(new URL('composition.js', app), 'utf8');

function helpers(...samples) {
    const math = Object.create(Math);
    math.random = () => {
        if (samples.length === 0) throw new Error('Unexpected random draw');
        return samples.shift();
    };
    return runInNewContext(`${source}
        ({ randomColor, wordAngle, wordsOnCanvas, shuffledPhrases, createWordItem,
           randomizeWordCount, paletteColor })`, { Math: math });
}

test('stylesheet and scripts resolve from a subdirectory without site dependencies', async () => {
    const html = await readFile(new URL('index.html', app), 'utf8');
    const urls = [...html.matchAll(/<(?:link|script)[^>]+(?:href|src)="([^"]+)"/g)]
        .map((match) => match[1]).filter((url) => url !== 'data:,');
    const base = new URL('https://example.test/tools/repetition/');
    assert.deepEqual(urls, ['./style.css', './composition.js', './app.js']);
    for (const url of urls) {
        assert.ok(new URL(url, base).href.startsWith(base.href));
        assert.ok((await readFile(new URL(url, app))).length > 0);
    }
    const css = await readFile(new URL('style.css', app), 'utf8');
    assert.doesNotMatch(css, /url\s*\(|@import/);
});

test('random colors produce six-digit RGB and obey lightness bounds', () => {
    for (const hue of [0, 0.19, 0.37, 0.53, 0.69, 0.9]) {
        for (const sample of [0, 0.9999]) {
            const color = helpers(hue, sample, sample).randomColor(25, 45);
            assert.match(color, /^#[0-9a-f]{6}$/);
            const channels = color.slice(1).match(/../g).map((value) => parseInt(value, 16));
            const lightness = (Math.max(...channels) + Math.min(...channels)) / 510 * 100;
            assert.ok(lightness >= 24.8 && lightness <= 45.2, color);
        }
    }
    assert.equal(helpers(0, 0, 0).randomColor(40, 40), '#a82424');
});

test('normal density includes each supplied phrase and allows an empty composition', () => {
    const { wordsOnCanvas } = helpers();
    assert.equal(wordsOnCanvas(50, 0), 0);
    assert.equal(wordsOnCanvas('50', 65), 65);
    assert.equal(wordsOnCanvas('50', 2), 50);
    assert.equal(wordsOnCanvas('3000', 100), 3000);
});

test('full randomization respects the density boundaries and 50-word steps', () => {
    assert.equal(helpers(0).randomizeWordCount(1), 50);
    assert.equal(helpers(0).randomizeWordCount(51), 100);
    assert.equal(helpers(0.9999).randomizeWordCount(100), 3000);
    assert.equal(helpers(0.5).randomizeWordCount(1) % 50, 0);
});

test('fixed orientations and flips keep their original angles', () => {
    const { wordAngle } = helpers();
    const angles = { horizontal: 0, vertical: -Math.PI / 2, diagonal45: -Math.PI / 4, diagonal135: Math.PI / 4 };
    for (const [name, angle] of Object.entries(angles)) {
        assert.equal(wordAngle(name, false), angle, name);
        assert.equal(wordAngle(name, true), angle + Math.PI, name);
    }
    assert.equal(wordAngle('random', false), null);
    assert.equal(wordAngle('random', true), null);
});

test('the shuffled first pass keeps each phrase without changing the editor list', () => {
    const phrases = ['form', 'repeat', 'variation'];
    const order = helpers(0, 0).shuffledPhrases(phrases);
    assert.deepEqual(Array.from(order), ['repeat', 'variation', 'form']);
    assert.deepEqual(phrases, ['form', 'repeat', 'variation']);
});

test('generates word, font, measured placement, angle, and palette position', () => {
    const measure = (word, font) => {
        assert.equal(word, 'repeat');
        assert.equal(font, '98px Verdana, Geneva, sans-serif');
        return 20;
    };
    const item = helpers(0.5, 0.6, 0.25, 0.25, 0.5, 0.75)
        .createWordItem('repeat', null, 100, 80, measure);
    assert.equal(item.word, 'repeat');
    assert.equal(item.x, 10);
    assert.equal(item.y, 89);
    assert.equal(item.angle, Math.PI / 2);
    assert.ok(Math.abs(item.cosine) < 1e-12);
    assert.equal(item.sine, 1);
    assert.equal(item.colorPosition, 0.75);

    const fixed = helpers(0, 0.99, 0.999, 0, 0.25).createWordItem('fixed', Math.PI, 100, 80, () => 20);
    assert.equal(fixed.angle, Math.PI);
    assert.equal(fixed.colorPosition, 0.25);
    assert.ok(fixed.x < 100);
    assert.match(fixed.font, /Courier New/);
});

test('palette positions resolve against the current palette, including a single color', () => {
    const { paletteColor } = helpers();
    assert.equal(paletteColor(['#111111'], 0.9999), '#111111');
    assert.equal(paletteColor(['#111111', '#222222'], 0.4999), '#111111');
    assert.equal(paletteColor(['#111111', '#222222'], 0.5), '#222222');
    assert.equal(paletteColor(['#eeeeee', '#ffffff'], 0.5), '#ffffff');
});
