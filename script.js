/* ==========================================
   DRAWBOARD STUDIO - PROFESSIONAL APP
   ========================================== */

class DrawBoardStudio {
    constructor() {
        // Elementos del DOM
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Variables de estado
        this.isDrawing = false;
        this.currentTool = 'brush';
        this.startX = 0;
        this.startY = 0;
        this.savedImageData = null;
        
        // Historial para deshacer/rehacer
        this.history = [];
        this.historyStep = -1;
        
        // Configuración inicial
        this.initializeCanvas();
        this.setupEventListeners();
        this.updateToolInfo();
        this.saveState();
        
        console.log('🎨 DrawBoard Studio inicializado');
    }

    /* ==========================================
       INICIALIZACIÓN
       ========================================== */
    
    initializeCanvas() {
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.strokeStyle = '#2563eb';
        this.ctx.fillStyle = '#2563eb';
        this.ctx.lineWidth = 3;
        this.ctx.font = '24px Inter, sans-serif';
        this.ctx.globalAlpha = 1;
        
        // Actualizar display de color
        this.updateColorDisplay();
    }

    setupEventListeners() {
        // Herramientas
        this.setupToolEvents();
        
        // Controles de propiedades
        this.setupPropertyEvents();
        
        // Canvas events
        this.setupCanvasEvents();
        
        // Botones de acción
        this.setupActionEvents();
        
        // Tabs y paneles
        this.setupPanelEvents();
        
        // Keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        // Mouse tracking
        this.setupMouseTracking();
    }

    setupToolEvents() {
        const toolButtons = document.querySelectorAll('.tool-item');
        
        toolButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remover active de todos
                toolButtons.forEach(b => b.classList.remove('active'));
                
                // Activar el seleccionado
                e.currentTarget.classList.add('active');
                
                // Cambiar herramienta
                this.currentTool = e.currentTarget.dataset.tool;
                
                // Actualizar cursor
                this.updateCursor();
                
                // Actualizar info
                this.updateToolInfo();
                
                console.log('🛠️ Herramienta:', this.currentTool);
            });
        });
    }

    setupPropertyEvents() {
        // Color picker
        const colorPicker = document.getElementById('colorPicker');
        colorPicker.addEventListener('change', (e) => {
            this.ctx.strokeStyle = e.target.value;
            this.ctx.fillStyle = e.target.value;
            this.updateColorDisplay();
        });

        // Brush size
        const brushSize = document.getElementById('brushSize');
        const sizeDisplay = document.getElementById('sizeDisplay');
        
        brushSize.addEventListener('input', (e) => {
            this.ctx.lineWidth = e.target.value;
            sizeDisplay.textContent = e.target.value + 'px';
        });

        // Opacity
        const opacitySlider = document.getElementById('opacitySlider');
        const opacityDisplay = document.getElementById('opacityDisplay');
        
        opacitySlider.addEventListener('input', (e) => {
            const opacity = e.target.value / 100;
            this.ctx.globalAlpha = opacity;
            opacityDisplay.textContent = e.target.value + '%';
        });

        // Image upload
        const imageInput = document.getElementById('imageInput');
        const uploadBtn = document.getElementById('uploadBtn');
        
        uploadBtn.addEventListener('click', () => {
            imageInput.click();
        });
        
        imageInput.addEventListener('change', (e) => {
            this.loadImage(e);
        });
    }

    setupCanvasEvents() {
        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseout', () => this.stopDrawing());

        // Touch events
        this.canvas.addEventListener('touchstart', (e) => this.handleTouch(e));
        this.canvas.addEventListener('touchmove', (e) => this.handleTouch(e));
        this.canvas.addEventListener('touchend', () => this.stopDrawing());

        // Click para texto
        this.canvas.addEventListener('click', (e) => this.addText(e));
    }

    setupActionEvents() {
        // Undo/Redo
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());
        document.getElementById('redoBtn').addEventListener('click', () => this.redo());
        
        // Clear canvas
        document.getElementById('clearBtn').addEventListener('click', () => this.clearCanvas());
        
        // Save/Export
        document.getElementById('saveProjectBtn').addEventListener('click', () => this.saveProject());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportImage());
        
        // Zoom controls
        document.getElementById('zoomIn').addEventListener('click', () => this.zoomIn());
        document.getElementById('zoomOut').addEventListener('click', () => this.zoomOut());
    }

    setupPanelEvents() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        
        tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'z':
                        e.preventDefault();
                        if (e.shiftKey) {
                            this.redo();
                        } else {
                            this.undo();
                        }
                        break;
                    case 'y':
                        e.preventDefault();
                        this.redo();
                        break;
                    case 's':
                        e.preventDefault();
                        this.saveProject();
                        break;
                }
            } else {
                // Tool shortcuts
                switch(e.key.toLowerCase()) {
                    case 'b':
                        this.selectTool('brush');
                        break;
                    case 'r':
                        this.selectTool('rectangle');
                        break;
                    case 'c':
                        this.selectTool('circle');
                        break;
                    case 'l':
                        this.selectTool('line');
                        break;
                    case 't':
                        this.selectTool('text');
                        break;
                    case 'e':
                        this.selectTool('eraser');
                        break;
                }
            }
        });
    }

    setupMouseTracking() {
        this.canvas.addEventListener('mousemove', (e) => {
            const pos = this.getMousePos(e);
            document.getElementById('cursorPos').textContent = `x: ${Math.round(pos.x)}, y: ${Math.round(pos.y)}`;
        });

        this.canvas.addEventListener('mouseleave', () => {
            document.getElementById('cursorPos').textContent = 'x: -, y: -';
        });
    }

    /* ==========================================
       UTILIDADES
       ========================================== */

    updateCursor() {
        switch(this.currentTool) {
            case 'text':
                this.canvas.style.cursor = 'text';
                break;
            case 'eraser':
                this.canvas.style.cursor = 'grab';
                break;
            default:
                this.canvas.style.cursor = 'crosshair';
        }
    }

    updateToolInfo() {
        const toolNames = {
            brush: 'Pincel seleccionado',
            rectangle: 'Rectángulo seleccionado',
            circle: 'Círculo seleccionado',
            line: 'Línea seleccionada',
            text: 'Texto seleccionado',
            eraser: 'Borrador seleccionado'
        };
        
        document.getElementById('toolInfo').textContent = toolNames[this.currentTool] || 'Herramienta seleccionada';
    }

    updateColorDisplay() {
        const color = document.getElementById('colorPicker').value;
        document.querySelector('.color-display').style.background = color;
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    handleTouch(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent(
            e.type === 'touchstart' ? 'mousedown' : 
            e.type === 'touchmove' ? 'mousemove' : 'mouseup',
            {
                clientX: touch.clientX,
                clientY: touch.clientY
            }
        );
        this.canvas.dispatchEvent(mouseEvent);
    }

    selectTool(toolName) {
        // Encontrar y hacer click en el botón de la herramienta
        const toolBtn = document.querySelector(`[data-tool="${toolName}"]`);
        if (toolBtn) {
            toolBtn.click();
        }
    }

    /* ==========================================
       FUNCIONES DE DIBUJO
       ========================================== */

    startDrawing(e) {
        if (this.currentTool === 'text') return;
        
        this.isDrawing = true;
        const pos = this.getMousePos(e);
        this.startX = pos.x;
        this.startY = pos.y;

        // Guardar estado para figuras geométricas
        if (this.currentTool !== 'brush' && this.currentTool !== 'eraser') {
            this.savedImageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        }

        // Configurar para borrador
        if (this.currentTool === 'eraser') {
            this.ctx.globalCompositeOperation = 'destination-out';
        } else {
            this.ctx.globalCompositeOperation = 'source-over';
        }

        // Iniciar trazo para pincel y borrador
        if (this.currentTool === 'brush' || this.currentTool === 'eraser') {
            this.ctx.beginPath();
            this.ctx.moveTo(this.startX, this.startY);
        }
    }

    draw(e) {
        if (!this.isDrawing) return;

        const pos = this.getMousePos(e);
        const currentX = pos.x;
        const currentY = pos.y;

        // Para figuras geométricas, restaurar imagen guardada
        if (this.currentTool !== 'brush' && this.currentTool !== 'eraser') {
            this.redrawCanvas();
        }

        switch (this.currentTool) {
            case 'brush':
            case 'eraser':
                this.ctx.lineTo(currentX, currentY);
                this.ctx.stroke();
                break;

            case 'rectangle':
                this.drawRectangle(this.startX, this.startY, currentX - this.startX, currentY - this.startY);
                break;

            case 'circle':
                this.drawCircle(this.startX, this.startY, currentX, currentY);
                break;

            case 'line':
                this.drawLine(this.startX, this.startY, currentX, currentY);
                break;
        }
    }

    stopDrawing() {
        if (!this.isDrawing) return;
        
        this.isDrawing = false;
        this.ctx.beginPath();
        
        // Resetear composite operation
        this.ctx.globalCompositeOperation = 'source-over';
        
        // Guardar estado para historial
        this.saveState();
    }

    drawRectangle(x, y, width, height) {
        this.ctx.beginPath();
        this.ctx.rect(x, y, width, height);
        this.ctx.stroke();
    }

    drawCircle(startX, startY, currentX, currentY) {
        const radius = Math.sqrt(Math.pow(currentX - startX, 2) + Math.pow(currentY - startY, 2));
        this.ctx.beginPath();
        this.ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
        this.ctx.stroke();
    }

    drawLine(startX, startY, endX, endY) {
        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();
    }

    addText(e) {
        if (this.currentTool !== 'text') return;

        const pos = this.getMousePos(e);
        const text = prompt('Ingresa el texto:');
        
        if (text && text.trim() !== '') {
            this.ctx.fillText(text, pos.x, pos.y);
            this.saveState();
        }
    }

    redrawCanvas() {
        if (this.savedImageData) {
            this.ctx.putImageData(this.savedImageData, 0, 0);
        }
    }

    /* ==========================================
       HISTORIAL (UNDO/REDO)
       ========================================== */

    saveState() {
        this.historyStep++;
        
        if (this.historyStep < this.history.length) {
            this.history.length = this.historyStep;
        }
        
        this.history.push(this.canvas.toDataURL());
        
        // Limitar historial a 50 pasos
        if (this.history.length > 50) {
            this.history.shift();
            this.historyStep--;
        }
        
        this.updateUndoRedoButtons();
    }

    undo() {
        if (this.historyStep > 0) {
            this.historyStep--;
            this.restoreState();
        }
    }

    redo() {
        if (this.historyStep < this.history.length - 1) {
            this.historyStep++;
            this.restoreState();
        }
    }

    restoreState() {
        const img = new Image();
        img.onload = () => {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(img, 0, 0);
            this.updateUndoRedoButtons();
        };
        img.src = this.history[this.historyStep];
    }

    updateUndoRedoButtons() {
        const undoBtn = document.getElementById('undoBtn');
        const redoBtn = document.getElementById('redoBtn');
        
        undoBtn.disabled = this.historyStep <= 0;
        redoBtn.disabled = this.historyStep >= this.history.length - 1;
    }

    /* ==========================================
       ACCIONES DEL CANVAS
       ========================================== */

    clearCanvas() {
        const confirmed = confirm('¿Limpiar todo el canvas?\n\nEsta acción no se puede deshacer.');
        
        if (confirmed) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.saveState();
            console.log('🧹 Canvas limpiado');
        }
    }

    loadImage(e) {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Por favor, selecciona una imagen válida.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                // Calcular dimensiones manteniendo proporción
                const scale = Math.min(
                    this.canvas.width / img.width,
                    this.canvas.height / img.height
                );
                
                const newWidth = img.width * scale;
                const newHeight = img.height * scale;
                const x = (this.canvas.width - newWidth) / 2;
                const y = (this.canvas.height - newHeight) / 2;
                
                this.ctx.drawImage(img, x, y, newWidth, newHeight);
                this.saveState();
                
                console.log('🖼️ Imagen cargada');
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    saveProject() {
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        link.download = `drawboard-project-${timestamp}.png`;
        link.href = this.canvas.toDataURL('image/png');
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Feedback visual
        const btn = document.getElementById('saveProjectBtn');
        const originalText = btn.textContent;
        btn.textContent = '✓ Guardado';
        
        setTimeout(() => {
            btn.textContent = originalText;
        }, 2000);
        
        console.log('💾 Proyecto guardado');
    }

    exportImage() {
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        link.download = `drawboard-export-${timestamp}.png`;
        link.href = this.canvas.toDataURL('image/png');
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('📤 Imagen exportada');
    }

    /* ==========================================
       ZOOM Y NAVEGACIÓN
       ========================================== */

    zoomIn() {
        // Implementación básica de zoom
        console.log('🔍 Zoom in');
        document.getElementById('zoomLevel').textContent = '125%';
    }

    zoomOut() {
        // Implementación básica de zoom
        console.log('🔍 Zoom out');
        document.getElementById('zoomLevel').textContent = '75%';
    }

    /* ==========================================
       PANELS Y TABS
       ========================================== */

    switchTab(tabName) {
        // Actualizar botones
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Actualizar contenido
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-panel`).classList.add('active');
    }
}

/* ==========================================
   INICIALIZACIÓN
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Verificar compatibilidad
    if (!document.getElementById('canvas').getContext) {
        alert('Tu navegador no soporta Canvas HTML5.');
        return;
    }
    
    // Inicializar aplicación
    window.drawBoard = new DrawBoardStudio();
    
    console.log('🚀 DrawBoard Studio listo');
});

/* ==========================================
   MANEJO DE ERRORES
   ========================================== */

window.addEventListener('error', (e) => {
    console.error('❌ Error:', e.error);
});

// Prevenir pérdida de trabajo
window.addEventListener('beforeunload', (e) => {
    const canvas = document.getElementById('canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const hasContent = imageData.data.some((channel, index) => 
            index % 4 !== 3 ? channel !== 0 : channel !== 255
        );
        
        if (hasContent) {
            e.preventDefault();
            e.returnValue = '';
        }
    }
});