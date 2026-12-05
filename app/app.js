(() => {
    const MAX_WORDS = 100;
    const MAX_PIXEL_RATIO = 2;
    const elements = {
        artwork: document.getElementById('artwork'),
        backgroundColor: document.getElementById('backgroundColor'),
        textPalette: document.getElementById('textPalette'),
        wordForm: document.getElementById('wordForm'),
        wordInput: document.getElementById('wordInput'),
        wordList: document.getElementById('wordList'),
        wordCount: document.getElementById('wordCount'),
        wordCountOutput: document.getElementById('wordCountOutput'),
        wordDirections: document.getElementById('wordDirections'),
        flipWords: document.getElementById('flipWords'),
        status: document.getElementById('status'),
        panel: document.querySelector('.panel'),
        panelToggle: document.getElementById('panelToggle'),
        hiddenControls: document.getElementById('hiddenControls'),
        showControls: document.getElementById('showControls')
    };

    const artworkContext = elements.artwork.getContext('2d');
    const words = ['repetition is revolution'];
    let wordLayout = [];
    let layoutWords = [];
    let layoutIsDirty = true;
    let frameRequest = 0;
    let viewWidth = 0;
    let viewHeight = 0;
    let pixelRatio = 1;

    function paletteColors(palette) {
        return Array.from(palette.querySelectorAll('input[type="color"]'), input => input.value);
    }

    function setBackground(color = elements.backgroundColor.value) {
        elements.backgroundColor.value = color;
        document.body.style.backgroundColor = color;
    }

    function randomizePalette(palette, minLightness, maxLightness) {
        palette.querySelectorAll('input[type="color"]').forEach((input) => {
            input.value = randomColor(minLightness, maxLightness);
        });
    }

    function randomizePaletteSize(palette) {
        const targetCount = 1 + Math.floor(Math.random() * 8);
        let rows = Array.from(palette.querySelectorAll('.palette-row'));
        while (rows.length > targetCount) {
            rows.pop().remove();
        }
        while (rows.length < targetCount) {
            const input = document.createElement('input');
            input.type = 'color';
            input.value = randomColor(55, 80);
            const row = document.createElement('div');
            row.className = 'palette-row';
            row.append(input);
            palette.append(row);
            rows.push(row);
        }
        updatePaletteControls(palette);
    }

    function randomizeColors() {
        setBackground(randomColor(25, 45));
        randomizePalette(elements.textPalette, 55, 80);
    }

    function updatePaletteControls(palette) {
        const rows = Array.from(palette.querySelectorAll('.palette-row'));
        const groupName = 'Text';

        rows.forEach((row, index) => {
            const input = row.querySelector('input[type="color"]');
            input.setAttribute('aria-label', `${groupName} color ${index + 1}`);

            let removeButton = row.querySelector('[data-remove-color]');
            if (rows.length === 1) {
                removeButton?.remove();
            } else {
                if (!removeButton) {
                    removeButton = document.createElement('button');
                    removeButton.type = 'button';
                    removeButton.dataset.removeColor = '';
                    removeButton.textContent = 'Remove';
                    row.append(removeButton);
                }
                removeButton.setAttribute('aria-label', `Remove ${groupName.toLowerCase()} color ${index + 1}`);
            }
        });
    }

    function measureWidth(word, font) {
        artworkContext.font = font;
        return artworkContext.measureText(word).width;
    }

    function createWordLayout() {
        if (words.length === 0) {
            wordLayout = [];
            layoutWords = [];
            layoutIsDirty = false;
            return;
        }

        const total = wordsOnCanvas(elements.wordCount.value, words.length);
        if (layoutIsDirty) {
            wordLayout = [];
            layoutWords = shuffledPhrases(words);
            layoutIsDirty = false;
        }
        wordLayout.length = Math.min(wordLayout.length, total);
        if (wordLayout.length < total) {
            const direction = elements.wordDirections.querySelector('input:checked').value;
            const fixedAngle = wordAngle(direction, elements.flipWords.checked);
            for (let index = wordLayout.length; index < total; index++) {
                const word = index < layoutWords.length ? layoutWords[index] : randomItem(words);
                wordLayout.push(createWordItem(word, fixedAngle, viewWidth, viewHeight, measureWidth));
            }
        }
    }

    function drawWords() {
        artworkContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        artworkContext.clearRect(0, 0, viewWidth, viewHeight);
        if (layoutIsDirty || wordLayout.length !== wordsOnCanvas(elements.wordCount.value, words.length)) {
            createWordLayout();
        }

        const colors = paletteColors(elements.textPalette);
        let baseTransformActive = true;
        for (const item of wordLayout) {
            artworkContext.font = item.font;
            artworkContext.fillStyle = paletteColor(colors, item.colorPosition);
            if (item.angle === 0) {
                if (!baseTransformActive) {
                    artworkContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
                    baseTransformActive = true;
                }
                artworkContext.fillText(item.word, item.x, item.y);
            } else {
                artworkContext.setTransform(
                    pixelRatio * item.cosine,
                    pixelRatio * item.sine,
                    -pixelRatio * item.sine,
                    pixelRatio * item.cosine,
                    pixelRatio * item.x,
                    pixelRatio * item.y
                );
                baseTransformActive = false;
                artworkContext.fillText(item.word, 0, 0);
            }
        }
        if (!baseTransformActive) {
            artworkContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        }
    }

    function render() {
        frameRequest = 0;
        drawWords();
    }

    function scheduleRender() {
        if (!frameRequest) {
            frameRequest = requestAnimationFrame(render);
        }
    }

    function resizeCanvas() {
        viewWidth = window.innerWidth;
        viewHeight = window.innerHeight;
        pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);

        elements.artwork.width = Math.round(viewWidth * pixelRatio);
        elements.artwork.height = Math.round(viewHeight * pixelRatio);
        artworkContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        layoutIsDirty = true;
        scheduleRender();
    }

    function renderWordList() {
        elements.wordList.replaceChildren();
        words.forEach((word, index) => {
            const item = document.createElement('li');
            item.className = 'word-chip';
            const text = document.createElement('span');
            text.textContent = word;
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.textContent = '×';
            remove.setAttribute('aria-label', `Remove "${word}"`);
            remove.addEventListener('click', () => {
                words.splice(index, 1);
                elements.wordCountOutput.value = Math.max(
                    Number(elements.wordCount.value),
                    words.length
                );
                layoutIsDirty = true;
                renderWordList();
                scheduleRender();
                elements.status.textContent = words.length === 0
                    ? `Removed "${word}". The background is now clear.`
                    : `Removed "${word}".`;
            });
            item.append(text, remove);
            elements.wordList.append(item);
        });
    }

    elements.backgroundColor.addEventListener('input', () => {
        setBackground();
    });

    elements.textPalette.addEventListener('input', (event) => {
        if (event.target.type === 'color') {
            scheduleRender();
        }
    });

    elements.textPalette.addEventListener('click', (event) => {
            const removeButton = event.target.closest('[data-remove-color]');
            if (!removeButton) {
                return;
            }
            const row = removeButton.closest('.palette-row');
            row.remove();
            updatePaletteControls(elements.textPalette);
            scheduleRender();
        });
    updatePaletteControls(elements.textPalette);

    document.querySelectorAll('[data-add-color]').forEach((button) => {
        button.addEventListener('click', () => {
            const palette = elements.textPalette;
            const colors = paletteColors(palette);
            const input = document.createElement('input');
            input.type = 'color';
            input.value = colors[colors.length - 1];
            const row = document.createElement('div');
            row.className = 'palette-row';
            row.append(input);
            palette.append(row);
            updatePaletteControls(palette);

            scheduleRender();
            input.focus();
        });
    });

    elements.wordForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const word = elements.wordInput.value.trim();
        if (!word) {
            elements.wordInput.focus();
            return;
        }
        if (words.length >= MAX_WORDS) {
            elements.status.textContent = `You can add up to ${MAX_WORDS} different words.`;
            return;
        }
        words.push(word);
        elements.wordInput.value = '';
        elements.wordCount.value = Math.max(Number(elements.wordCount.value), words.length);
        elements.wordCountOutput.value = elements.wordCount.value;
        layoutIsDirty = true;
        renderWordList();
        scheduleRender();
        elements.status.textContent = `Added "${word}".`;
        elements.wordInput.focus();
    });

    elements.wordCount.addEventListener('input', () => {
        elements.wordCountOutput.value = Math.max(Number(elements.wordCount.value), words.length);
        scheduleRender();
    });
    elements.wordDirections.addEventListener('change', () => {
        layoutIsDirty = true;
        scheduleRender();
    });
    elements.flipWords.addEventListener('change', () => {
        layoutIsDirty = true;
        scheduleRender();
    });
    document.getElementById('regenerate').addEventListener('click', () => {
        layoutIsDirty = true;
        scheduleRender();
    });
    document.getElementById('randomizeColors').addEventListener('click', () => {
        randomizeColors();
        scheduleRender();
        elements.status.textContent = 'Randomized the background and text colors.';
    });
    function randomizeEverything() {
        randomizePaletteSize(elements.textPalette);
        randomizeColors();

        elements.wordCount.value = randomizeWordCount(words.length);
        elements.wordCountOutput.value = elements.wordCount.value;
        elements.flipWords.checked = Math.random() < 0.5;
        const directions = Array.from(elements.wordDirections.querySelectorAll('input[type="radio"]'));
        randomItem(directions).checked = true;

        layoutIsDirty = true;
        scheduleRender();
        elements.status.textContent = 'Randomized colors and word layout.';
    }

    document.getElementById('randomizeAll').addEventListener('click', randomizeEverything);
    document.getElementById('randomizeAllHidden').addEventListener('click', randomizeEverything);
    function createExportCanvas() {
        if (frameRequest) {
            cancelAnimationFrame(frameRequest);
            render();
        }

        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = elements.artwork.width;
        exportCanvas.height = elements.artwork.height;
        const exportContext = exportCanvas.getContext('2d');
        exportContext.fillStyle = elements.backgroundColor.value;
        exportContext.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
        exportContext.drawImage(elements.artwork, 0, 0);
        return exportCanvas;
    }

    function saveArtworkAsJpeg() {
        const exportCanvas = createExportCanvas();
        exportCanvas.toBlob((blob) => {
            if (!blob) {
                elements.status.textContent = 'Could not save artwork as JPEG.';
                elements.panel.hidden = false;
                elements.hiddenControls.hidden = true;
                elements.panelToggle.focus();
                return;
            }

            const downloadUrl = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.href = downloadUrl;
            downloadLink.download = 'repetition-studio.jpg';
            downloadLink.hidden = true;
            document.body.append(downloadLink);
            downloadLink.click();
            downloadLink.remove();
            setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
        }, 'image/jpeg', 0.92);
    }

    document.getElementById('saveAsJpeg').addEventListener('click', saveArtworkAsJpeg);
    document.getElementById('saveAsJpegPanel').addEventListener('click', saveArtworkAsJpeg);

    async function copyArtwork() {
        const hiddenStatus = document.getElementById('copyStatusHidden');
        const setStatus = (message) => {
            elements.status.textContent = message;
            hiddenStatus.textContent = message;
        };

        if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
            setStatus('Image copying is not supported in this browser. Use Save as JPEG instead.');
            return;
        }

        try {
            const canvas = createExportCanvas();
            const image = new Promise((resolve, reject) => {
                canvas.toBlob((blob) => {
                    if (blob) resolve(blob);
                    else reject(new Error('Could not create image.'));
                }, 'image/png');
            });
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': image })]);
            setStatus('Image copied to clipboard.');
        } catch (error) {
            console.error('Could not copy artwork to clipboard:', error);
            setStatus('Could not copy image. Check clipboard permissions or use Save as JPEG.');
        }
    }

    document.getElementById('copyArtwork').addEventListener('click', copyArtwork);
    document.getElementById('copyArtworkPanel').addEventListener('click', copyArtwork);

    elements.panelToggle.addEventListener('click', () => {
        elements.panel.hidden = true;
        elements.hiddenControls.hidden = false;
        elements.showControls.focus();
    });
    elements.showControls.addEventListener('click', () => {
        elements.panel.hidden = false;
        elements.hiddenControls.hidden = true;
        elements.panelToggle.focus();
    });

    window.addEventListener('resize', resizeCanvas, { passive: true });
    randomizeColors();
    renderWordList();
    resizeCanvas();
})();
