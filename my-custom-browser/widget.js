const { ipcRenderer } = require('electron');

let isDragging = false;
let startMouseX = 0;
let startMouseY = 0;
let didMove = false;

document.addEventListener('DOMContentLoaded', () => {
    const widget = document.getElementById('robot-widget');
    
    widget.addEventListener('mousedown', (e) => {
        isDragging = true;
        didMove = false;
        startMouseX = e.screenX;
        startMouseY = e.screenY;
        ipcRenderer.send('widget-drag-start');
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const dx = Math.abs(e.screenX - startMouseX);
            const dy = Math.abs(e.screenY - startMouseY);
            if (dx > 5 || dy > 5) {
                didMove = true;
            }
            ipcRenderer.send('widget-drag', { x: e.screenX, y: e.screenY });
        }
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        ipcRenderer.send('widget-drag-end');
    });

    widget.addEventListener('click', () => {
        if (!didMove) {
            ipcRenderer.send('toggle-main-window');
        }
    });
});
