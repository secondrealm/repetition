'use strict';

const MIN_FONT_SIZE = 6;
const MAX_FONT_SIZE = 190;
const WORD_ANGLES = {
    horizontal: 0,
    vertical: -Math.PI / 2,
    diagonal45: -Math.PI / 4,
    diagonal135: Math.PI / 4
};
const FONTS = [
    'Arial, Helvetica, sans-serif',
    '"Times New Roman", serif',
    'Verdana, Geneva, sans-serif',
    '"Courier New", Courier, monospace'
];
function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
}

function randomColor(minLightness, maxLightness) {
    const hue = Math.floor(Math.random() * 360);
    const saturation = 65 + Math.random() * 25;
    const lightness = minLightness + Math.random() * (maxLightness - minLightness);
    const chroma = (1 - Math.abs(2 * lightness / 100 - 1)) * saturation / 100;
    const hueSection = hue / 60;
    const secondary = chroma * (1 - Math.abs(hueSection % 2 - 1));
    const [red, green, blue] = hueSection < 1 ? [chroma, secondary, 0]
        : hueSection < 2 ? [secondary, chroma, 0]
            : hueSection < 3 ? [0, chroma, secondary]
                : hueSection < 4 ? [0, secondary, chroma]
                    : hueSection < 5 ? [secondary, 0, chroma]
                        : [chroma, 0, secondary];
    const offset = lightness / 100 - chroma / 2;
    return `#${[red, green, blue]
        .map(channel => Math.round((channel + offset) * 255).toString(16).padStart(2, '0'))
        .join('')}`;
}

function createWordItem(word, fixedAngle, viewWidth, viewHeight, measureWidth) {
    const fontSize = MIN_FONT_SIZE + Math.random() * (MAX_FONT_SIZE - MIN_FONT_SIZE);
    const font = `${fontSize}px ${randomItem(FONTS)}`;
    const textWidth = measureWidth(word, font);
    const angle = fixedAngle === null ? Math.random() * Math.PI * 2 : fixedAngle;
    return {
        word,
        font,
        x: Math.random() * (viewWidth + textWidth) - textWidth,
        y: Math.random() * (viewHeight + fontSize),
        angle,
        cosine: Math.cos(angle),
        sine: Math.sin(angle),
        colorPosition: Math.random()
    };
}

function wordAngle(direction, flipped) {
    return direction === 'random' ? null : WORD_ANGLES[direction] + (flipped ? Math.PI : 0);
}

function wordsOnCanvas(density, phraseCount) {
    return phraseCount === 0 ? 0 : Math.max(Number(density), phraseCount);
}

function shuffledPhrases(phrases) {
    const list = phrases.slice();
    for (let index = list.length - 1; index > 0; index--) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [list[index], list[swapIndex]] = [list[swapIndex], list[index]];
    }
    return list;
}

function randomizeWordCount(phraseCount) {
    const minWordCount = Math.max(50, Math.ceil(phraseCount / 50) * 50);
    const wordCountSteps = (3000 - minWordCount) / 50;
    return minWordCount + Math.floor(Math.random() * (wordCountSteps + 1)) * 50;
}

function paletteColor(colors, position) {
    return colors[Math.floor(position * colors.length)];
}
