/**
 * Aether - The Absolute Edition
 * Corrigido: Sistema de seleção ponderada de peças (roulette wheel selection)
 */

class Aether {
    constructor() {
        this.gridSize = 8;
        this.matrix = [];
        this.essence = 0;
        this.zenith = parseInt(localStorage.getItem('aether_zenith')) || 0;
        this.flow = 0;
        this.shards = [];
        this.totalCells = this.gridSize * this.gridSize;
        
        // Grasp state
        this.grasp = {
            active: false,
            shard: null,
            element: null,
            specter: null,
            offset: { x: 0, y: 0 },
            candidate: null
        };

        // Forms - sacred geometry com pesos corretos
        this.colors = ['0','1','2','3','4','5','6','7'];
        this.forms = [
            { shape: [[1]], weight: 4, name: 'Monad' },
            { shape: [[1,1]], weight: 3, name: 'Dyad' },
            { shape: [[1],[1]], weight: 3, name: 'Dyad-V' },
            { shape: [[1,1,1]], weight: 2, name: 'Triad' },
            { shape: [[1],[1],[1]], weight: 2, name: 'Triad-V' },
            { shape: [[1,1],[1,0]], weight: 2, name: 'Corner' },
            { shape: [[1,1],[1,1]], weight: 2, name: 'Square' },
            { shape: [[1,1,1],[0,1,0]], weight: 1.5, name: 'T' },
            { shape: [[1,0],[1,0],[1,1]], weight: 1.5, name: 'L' },
            { shape: [[1,1,1,1]], weight: 1, name: 'Tetrad' },
            { shape: [[1],[1],[1],[1]], weight: 1, name: 'Tetrad-V' },
            { shape: [[1,1,1],[1,1,0]], weight: 0.8, name: 'Penta' },
            { shape: [[1,1,1],[1,1,1],[1,1,1]], weight: 0.3, name: 'Ennead' }
        ];

        // Pre-calcular pesos acumulados para seleção eficiente [^102^]
        this.cumulativeWeights = [];
        this.totalWeight = 0;
        this.calculateCumulativeWeights();

        this.init();
    }

    // NOVO: Calcular pesos acumulados (cumulative weights) [^102^]
    calculateCumulativeWeights() {
        this.cumulativeWeights = [];
        this.totalWeight = 0;
        
        for (let i = 0; i < this.forms.length; i++) {
            this.totalWeight += this.forms[i].weight;
            this.cumulativeWeights[i] = this.totalWeight;
        }
    }

    // CORRIGIDO: Seleção ponderada usando roulette wheel algorithm [^100^][^102^]
    selectWeightedForm() {
        // Gerar número aleatório entre 0 e totalWeight
        const random = Math.random() * this.totalWeight;
        
        // Encontrar o primeiro item onde cumulativeWeight > random [^102^]
        for (let i = 0; i < this.cumulativeWeights.length; i++) {
            if (this.cumulativeWeights[i] > random) {
                return this.forms[i];
            }
        }
        
        // Fallback (não deve acontecer, mas por segurança)
        return this.forms[this.forms.length - 1];
    }

    init() {
        this.createStars();
        this.createGrid();
        this.updateZenith();
        this.bindEvents();
        this.showThreshold();
    }

    createStars() {
        const container = document.getElementById('stars');
        for (let i = 0; i < 30; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.animationDelay = Math.random() * 4 + 's';
            star.style.animationDuration = (3 + Math.random() * 3) + 's';
            container.appendChild(star);
        }
    }

    createGrid() {
        const grid = document.getElementById('grid');
        grid.innerHTML = '';
        this.matrix = [];

        for (let r = 0; r < this.gridSize; r++) {
            this.matrix[r] = [];
            for (let c = 0; c < this.gridSize; c++) {
                this.matrix[r][c] = null;
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.r = r;
                cell.dataset.c = c;
                grid.appendChild(cell);
            }
        }
    }

    countFilledCells() {
        let count = 0;
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                if (this.matrix[r][c] !== null) count++;
            }
        }
        return count;
    }

    isBoardEmpty() {
        return this.countFilledCells() === 0;
    }

    generatePieces() {
        this.manifestShards();
    }

    manifestShards() {
        this.shards = [];
        const pool = document.getElementById('pool');
        pool.innerHTML = '';

        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const shard = this.createShard();
                this.shards.push(shard);
                pool.appendChild(shard.el);
                
                // Ethereal entrance
                shard.el.style.opacity = '0';
                shard.el.style.transform = 'translateY(40px) scale(0.8)';
                shard.el.style.filter = 'blur(15px)';
                
                requestAnimationFrame(() => {
                    shard.el.style.transition = 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)';
                    shard.el.style.opacity = '1';
                    shard.el.style.transform = 'translateY(0) scale(1)';
                    shard.el.style.filter = 'blur(0)';
                });
            }, i * 150);
        }

        setTimeout(() => this.checkCulmination(), 800);
    }

    // CORRIGIDO: Usar seleção ponderada correta
    createShard() {
        const form = this.selectWeightedForm();
        const color = this.colors[Math.floor(Math.random() * this.colors.length)];
        return this.buildShard(form.shape, color);
    }

    buildShard(shape, color) {
        const rows = shape.length;
        const cols = shape[0].length;

        const el = document.createElement('div');
        el.className = 'shard';
        el.dataset.color = color;

        const grid = document.createElement('div');
        grid.className = 'shard-grid';
        grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const cell = document.createElement('div');
                cell.className = 'shard-cell';
                if (shape[r][c]) cell.classList.add('active');
                grid.appendChild(cell);
            }
        }

        el.appendChild(grid);

        el.addEventListener('mousedown', (e) => this.graspStart(e, el, shape, color), { passive: false });
        el.addEventListener('touchstart', (e) => this.graspStart(e, el, shape, color), { passive: false });

        return { el, shape, color, placed: false };
    }

    graspStart(e, el, shape, color) {
        e.preventDefault();
        e.stopPropagation();

        if (this.grasp.active) return;

        const shard = this.shards.find(s => s.el === el);
        if (!shard || shard.placed) return;

        const touch = e.touches ? e.touches[0] : e;
        const rect = el.getBoundingClientRect();

        this.grasp = {
            active: true,
            shard: shard,
            element: el,
            specter: null,
            offset: {
                x: touch.clientX - rect.left,
                y: touch.clientY - rect.top
            },
            candidate: null
        };

        const clone = el.cloneNode(true);
        clone.classList.add('grasping');
        clone.style.width = rect.width + 'px';
        clone.style.height = rect.height + 'px';
        clone.style.left = rect.left + 'px';
        clone.style.top = rect.top + 'px';
        document.body.appendChild(clone);

        this.grasp.clone = clone;

        this.manifestSpecter(shape);

        el.style.opacity = '0.15';
        el.style.transform = 'scale(0.85)';

        this.moveHandler = (e) => this.graspMove(e);
        this.endHandler = (e) => this.graspEnd(e);

        document.addEventListener('mousemove', this.moveHandler, { passive: false });
        document.addEventListener('mouseup', this.endHandler);
        document.addEventListener('touchmove', this.moveHandler, { passive: false });
        document.addEventListener('touchend', this.endHandler);

        if (navigator.vibrate) navigator.vibrate(3);
    }

    manifestSpecter(shape) {
        const specter = document.getElementById('specter');
        specter.innerHTML = '';
        specter.classList.remove('hidden');

        const cellSize = this.getCellSize();
        const gap = 3;

        specter.style.gridTemplateColumns = `repeat(${shape[0].length}, ${cellSize}px)`;
        specter.style.gridTemplateRows = `repeat(${shape.length}, ${cellSize}px)`;
        specter.style.gap = `${gap}px`;

        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[0].length; c++) {
                const cell = document.createElement('div');
                cell.className = 'specter-cell';
                if (shape[r][c]) cell.classList.add('active');
                specter.appendChild(cell);
            }
        }

        this.grasp.specter = specter;
    }

    getCellSize() {
        const grid = document.getElementById('grid');
        const rect = grid.getBoundingClientRect();
        const available = rect.width - 24 - 21;
        return available / 8;
    }

    graspMove(e) {
        if (!this.grasp.active) return;
        e.preventDefault();

        const touch = e.touches ? e.touches[0] : e;

        const x = touch.clientX - this.grasp.offset.x;
        const y = touch.clientY - this.grasp.offset.y;
        this.grasp.clone.style.left = x + 'px';
        this.grasp.clone.style.top = y + 'px';

        this.updateSpecter(touch.clientX, touch.clientY);
    }

    updateSpecter(clientX, clientY) {
        const grid = document.getElementById('grid');
        const gridRect = grid.getBoundingClientRect();
        const specter = this.grasp.specter;
        const shape = this.grasp.shard.shape;

        const margin = 50;
        if (clientX < gridRect.left - margin || 
            clientX > gridRect.right + margin ||
            clientY < gridRect.top - margin || 
            clientY > gridRect.bottom + margin) {
            specter.classList.add('hidden');
            this.grasp.candidate = null;
            return;
        }

        specter.classList.remove('hidden');

        const cellSize = this.getCellSize();
        const gap = 3;
        const totalCell = cellSize + gap;

        const relX = clientX - gridRect.left - 12;
        const relY = clientY - gridRect.top - 12;
        
        let col = Math.floor(relX / totalCell);
        let row = Math.floor(relY / totalCell);

        const maxCol = this.gridSize - shape[0].length;
        const maxRow = this.gridSize - shape.length;
        
        col = Math.max(0, Math.min(col, maxCol));
        row = Math.max(0, Math.min(row, maxRow));

        const valid = this.canPlace(row, col, shape);

        const left = 18 + 12 + col * totalCell;
        const top = 18 + 12 + row * totalCell;
        
        specter.style.left = left + 'px';
        specter.style.top = top + 'px';

        const cells = specter.querySelectorAll('.specter-cell.active');
        cells.forEach(cell => {
            cell.classList.remove('invalid');
            if (!valid) cell.classList.add('invalid');
        });

        this.grasp.candidate = { row, col, valid };
    }

    canPlace(row, col, shape) {
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[0].length; c++) {
                if (shape[r][c]) {
                    const nr = row + r;
                    const nc = col + c;
                    if (nr < 0 || nr >= this.gridSize || nc < 0 || nc >= this.gridSize) return false;
                    if (this.matrix[nr][nc] !== null) return false;
                }
            }
        }
        return true;
    }

    graspEnd(e) {
        if (!this.grasp.active) return;

        const touch = e.changedTouches ? e.changedTouches[0] : e;
        
        let placed = false;
        if (this.grasp.candidate && this.grasp.candidate.valid) {
            placed = this.place(this.grasp.candidate.row, this.grasp.candidate.col);
        }

        this.grasp.clone.remove();
        this.grasp.specter.classList.add('hidden');

        if (!placed) {
            const el = this.grasp.element;
            el.style.opacity = '1';
            el.style.transform = '';
            el.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            setTimeout(() => {
                el.style.transition = '';
            }, 400);
        }

        document.removeEventListener('mousemove', this.moveHandler);
        document.removeEventListener('mouseup', this.endHandler);
        document.removeEventListener('touchmove', this.moveHandler);
        document.removeEventListener('touchend', this.endHandler);

        this.grasp = {
            active: false,
            shard: null,
            element: null,
            specter: null,
            offset: { x: 0, y: 0 },
            candidate: null
        };
    }

    place(row, col) {
        const shard = this.grasp.shard;

        if (!this.canPlace(row, col, shard.shape)) return false;

        for (let r = 0; r < shard.shape.length; r++) {
            for (let c = 0; c < shard.shape[0].length; c++) {
                if (shard.shape[r][c]) {
                    const nr = row + r;
                    const nc = col + c;
                    this.matrix[nr][nc] = shard.color;

                    const cell = document.querySelector(`[data-r="${nr}"][data-c="${nc}"]`);
                    cell.classList.add('filled');
                    cell.dataset.color = shard.color;
                }
            }
        }

        shard.placed = true;
        shard.el.classList.add('placed');

        const cells = shard.shape.flat().reduce((a, b) => a + b, 0);
        this.addEssence(cells * 10);

        if (navigator.vibrate) navigator.vibrate([8, 16]);

        setTimeout(() => this.checkTransmutation(), 120);

        setTimeout(() => {
            this.checkNextRound();
        }, 600);

        return true;
    }

    checkNextRound() {
        const allPlaced = this.shards.every(s => s.placed);
        
        if (allPlaced) {
            console.log('Todas as peças colocadas! Avançando...');
            setTimeout(() => {
                this.manifestShards();
            }, 300);
        } else {
            this.checkCulmination();
        }
    }

    checkTransmutation() {
        const rows = [];
        const cols = [];

        for (let r = 0; r < this.gridSize; r++) {
            if (this.matrix[r].every(c => c !== null)) rows.push(r);
        }

        for (let c = 0; c < this.gridSize; c++) {
            let full = true;
            for (let r = 0; r < this.gridSize; r++) {
                if (this.matrix[r][c] === null) {
                    full = false;
                    break;
                }
            }
            if (full) cols.push(c);
        }

        const total = rows.length + cols.length;
        if (total === 0) {
            this.flow = 0;
            return;
        }

        this.flow++;
        
        if (this.flow > 1) {
            this.showFlow();
        }

        let essence = total * 100;
        if (total > 1) essence *= 1.5;
        essence *= (1 + (this.flow - 1) * 0.5);

        const hadBlocks = this.countFilledCells() > 0;

        this.animateTransmutation(rows, cols);

        setTimeout(() => {
            rows.forEach(r => {
                for (let c = 0; c < this.gridSize; c++) this.dissolve(r, c);
            });
            cols.forEach(c => {
                for (let r = 0; r < this.gridSize; r++) {
                    if (!rows.includes(r)) this.dissolve(r, c);
                }
            });

            if (hadBlocks && this.isBoardEmpty()) {
                setTimeout(() => this.awardClearBoardBonus(), 400);
            }

            this.addEssence(Math.floor(essence));
        }, 300);
    }

    awardClearBoardBonus() {
        const bonus = 360;
        this.addEssence(bonus);
        this.showClearBoardEffect();
        
        if (navigator.vibrate) navigator.vibrate([20, 50, 20, 50, 20]);
    }

    showClearBoardEffect() {
        const flow = document.getElementById('flow');
        flow.textContent = 'Perfect Clear!';
        flow.style.color = '#ffd700';
        flow.style.textShadow = '0 0 60px rgba(255,215,0,0.8)';
        flow.classList.remove('show');
        void flow.offsetWidth;
        flow.classList.add('show');
        
        this.createGoldenBurst();
        
        setTimeout(() => {
            flow.style.color = '';
            flow.style.textShadow = '';
        }, 1500);
    }

    createGoldenBurst() {
        const grid = document.getElementById('grid');
        const rect = grid.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        for (let i = 0; i < 20; i++) {
            const burst = document.createElement('div');
            burst.className = 'burst';
            burst.style.background = '#ffd700';
            burst.style.left = centerX + 'px';
            burst.style.top = centerY + 'px';
            burst.style.width = '6px';
            burst.style.height = '6px';
            burst.style.boxShadow = '0 0 15px #ffd700';
            
            const angle = (Math.PI * 2 * i) / 20 + Math.random() * 0.3;
            const dist = 80 + Math.random() * 60;
            burst.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
            burst.style.setProperty('--ty', Math.sin(angle) * dist + 'px');
            
            document.body.appendChild(burst);
            setTimeout(() => burst.remove(), 1000);
        }
    }

    animateTransmutation(rows, cols) {
        const coords = [];
        
        rows.forEach(r => {
            for (let c = 0; c < this.gridSize; c++) {
                coords.push({r, c});
                const cell = document.querySelector(`[data-r="${r}"][data-c="${c}"]`);
                cell.classList.add('dissolve');
            }
        });

        cols.forEach(c => {
            for (let r = 0; r < this.gridSize; r++) {
                if (!rows.includes(r)) {
                    coords.push({r, c});
                    const cell = document.querySelector(`[data-r="${r}"][data-c="${c}"]`);
                    cell.classList.add('dissolve');
                }
            }
        });

        coords.forEach(({r, c}) => {
            const cell = document.querySelector(`[data-r="${r}"][data-c="${c}"]`);
            this.createBurst(cell);
        });
    }

    createBurst(cell) {
        const rect = cell.getBoundingClientRect();
        const color = getComputedStyle(cell).backgroundColor;
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        for (let i = 0; i < 10; i++) {
            const burst = document.createElement('div');
            burst.className = 'burst';
            burst.style.background = color;
            burst.style.left = cx + 'px';
            burst.style.top = cy + 'px';
            
            const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
            const dist = 50 + Math.random() * 50;
            burst.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
            burst.style.setProperty('--ty', Math.sin(angle) * dist + 'px');
            burst.style.boxShadow = `0 0 8px ${color}`;
            
            document.body.appendChild(burst);
            setTimeout(() => burst.remove(), 1000);
        }
    }

    dissolve(r, c) {
        this.matrix[r][c] = null;
        const cell = document.querySelector(`[data-r="${r}"][data-c="${c}"]`);
        cell.className = 'cell';
        cell.removeAttribute('data-color');
    }

    showFlow() {
        const flow = document.getElementById('flow');
        const states = ['Flow', 'Harmony', 'Zenith', 'Transcendence', 'Ethereal'];
        const text = this.flow <= states.length ? states[this.flow - 2] : 'Ethereal';
        
        flow.textContent = `${this.flow}x ${text}`;
        flow.classList.remove('show');
        void flow.offsetWidth;
        flow.classList.add('show');
    }

    addEssence(amount) {
        this.essence += amount;
        document.getElementById('essence').textContent = this.essence.toLocaleString();
        
        if (this.essence > this.zenith) {
            this.zenith = this.essence;
            this.updateZenith();
        }
    }

    updateZenith() {
        document.getElementById('zenith').textContent = this.zenith.toLocaleString();
        localStorage.setItem('aether_zenith', this.zenith);
    }

    checkCulmination() {
        const available = this.shards.filter(s => !s.placed);
        if (available.length === 0) return;

        for (const s of available) {
            for (let r = 0; r < this.gridSize; r++) {
                for (let c = 0; c < this.gridSize; c++) {
                    if (this.canPlace(r, c, s.shape)) return;
                }
            }
        }

        setTimeout(() => this.culmination(), 600);
    }

    culmination() {
        document.getElementById('final').textContent = this.essence.toLocaleString();
        
        const milestone = document.getElementById('milestone');
        if (this.essence >= this.zenith && this.essence > 0) {
            milestone.classList.remove('hidden');
        } else {
            milestone.classList.add('hidden');
        }
        
        document.getElementById('culmination').classList.remove('hidden');
    }

    return() {
        this.essence = 0;
        this.flow = 0;
        document.getElementById('essence').textContent = '0';
        document.getElementById('culmination').classList.add('hidden');
        this.createGrid();
        this.manifestShards();
    }

    showThreshold() {
        document.getElementById('threshold').classList.remove('hidden');
    }

    commence() {
        document.getElementById('threshold').classList.add('hidden');
        this.return();
    }

    bindEvents() {
        const commenceBtn = document.getElementById('commence');
        const againBtn = document.getElementById('again');

        const handleCommence = (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.commence();
        };

        const handleAgain = (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.return();
        };

        commenceBtn.addEventListener('click', handleCommence);
        commenceBtn.addEventListener('touchstart', handleCommence, { passive: false });
        
        againBtn.addEventListener('click', handleAgain);
        againBtn.addEventListener('touchstart', handleAgain, { passive: false });

        document.addEventListener('touchmove', (e) => {
            if (this.grasp.active) e.preventDefault();
        }, { passive: false });
    }
}

// Inicialização segura
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.aether = new Aether();
    });
} else {
    window.aether = new Aether();
}