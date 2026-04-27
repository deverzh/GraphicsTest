import { _decorator, Component, Node, Prefab, instantiate, UITransform, Vec3, Color, Graphics, EventHandler } from 'cc';
import { ChessTile } from './ChessTile';
const { ccclass, property } = _decorator;

@ccclass('ChessBoard')
export class ChessBoard extends Component {
    
    @property({ type: Prefab, tooltip: '棋盘格预制体' })
    tilePrefab: Prefab | null = null;
    
    @property({ tooltip: '棋盘的列数（M）' })
    columns: number = 3;
    
    @property({ tooltip: '棋盘的行数（N）' })
    rows: number = 3;
    
    @property({ tooltip: '格子之间的间距' })
    spacing: number = 2;
    
    @property({ type: [Color], tooltip: '格子交替颜色列表（用于国际象棋风格）' })
    tileColors: Color[] = [
        new Color(240, 217, 181, 255),
        new Color(181, 136, 99, 255)
    ];
    
    @property({ tooltip: '是否显示Grid节点范围（绿色半透明矩形）' })
    showGridBounds: boolean = true;
    
    @property({ type: Color, tooltip: 'Grid范围的颜色' })
    gridBoundsColor: Color = new Color(0, 255, 0, 80);
    
    @property({ type: Graphics, tooltip: '用于绘制棋盘边框的Graphics组件（可选）' })
    boardGraphics: Graphics | null = null;
    
    private _tiles: Node[] = [];
    private _tileWidth: number = 0;
    private _tileHeight: number = 0;
    private _uiTransform: UITransform | null = null;
    
    onLoad() {
        this._uiTransform = this.node.getComponent(UITransform);
        if (!this._uiTransform) {
            console.error('ChessBoard: 请确保节点上有UITransform组件！');
            return;
        }
    }
    
    start() {
        this.generateBoard();
    }
    
    /**
     * 生成棋盘
     */
    generateBoard() {
        this.clearBoard();
        
        if (!this._uiTransform) {
            console.error('ChessBoard: UITransform not found!');
            return;
        }
        
        if (!this.tilePrefab) {
            console.error('ChessBoard: tilePrefab not set!');
            return;
        }
        
        if (this.columns <= 0 || this.rows <= 0) {
            console.error('ChessBoard: columns and rows must be greater than 0!');
            return;
        }
        
        const boardWidth = this._uiTransform.width;
        const boardHeight = this._uiTransform.height;
        
        const totalSpacingX = (this.columns - 1) * this.spacing;
        const totalSpacingY = (this.rows - 1) * this.spacing;
        
        this._tileWidth = (boardWidth - totalSpacingX) / this.columns;
        this._tileHeight = (boardHeight - totalSpacingY) / this.rows;
        
        const totalBoardWidth = this.columns * this._tileWidth + totalSpacingX;
        const totalBoardHeight = this.rows * this._tileHeight + totalSpacingY;
        
        const anchorX = this._uiTransform.anchorX;
        const anchorY = this._uiTransform.anchorY;
        
        const gridCenterX = (0.5 - anchorX) * boardWidth;
        const gridCenterY = (0.5 - anchorY) * boardHeight;
        
        const startX = gridCenterX - totalBoardWidth / 2 + this._tileWidth / 2;
        const startY = gridCenterY + totalBoardHeight / 2 - this._tileHeight / 2;
        
        let index = 0;
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.columns; col++) {
                const tileNode = instantiate(this.tilePrefab);
                this.node.addChild(tileNode);
                
                const x = startX + col * (this._tileWidth + this.spacing);
                const y = startY - row * (this._tileHeight + this.spacing);
                
                tileNode.setPosition(new Vec3(x, y, 0));
                
                const tileComponent = tileNode.getComponent(ChessTile);
                if (tileComponent) {
                    tileComponent.setSize(this._tileWidth, this._tileHeight);
                    tileComponent.setIndex(index);
                    
                    if (this.tileColors.length > 0) {
                        const colorIndex = (row + col) % this.tileColors.length;
                        tileComponent.setColor(this.tileColors[colorIndex]);
                    }
                    
                    tileComponent.setName(`Tile_${row}_${col}`);
                    tileComponent.updateTileDisplay();
                }
                
                this._tiles.push(tileNode);
                index++;
            }
        }
        
        this.drawBoardBorder(gridCenterX, gridCenterY, totalBoardWidth, totalBoardHeight);
    }
    
    /**
     * 绘制棋盘边框和Grid范围
     * @param gridCenterX Grid几何中心的本地X坐标
     * @param gridCenterY Grid几何中心的本地Y坐标
     * @param totalWidth 棋盘总宽度
     * @param totalHeight 棋盘总高度
     */
    private drawBoardBorder(gridCenterX: number, gridCenterY: number, totalWidth: number, totalHeight: number) {
        if (!this.boardGraphics) {
            this.boardGraphics = this.node.getComponent(Graphics);
            if (!this.boardGraphics) {
                return;
            }
        }
        
        this.boardGraphics.clear();
        
        if (this._uiTransform && this.showGridBounds) {
            const gridWidth = this._uiTransform.width;
            const gridHeight = this._uiTransform.height;
            const anchorX = this._uiTransform.anchorX;
            const anchorY = this._uiTransform.anchorY;
            
            this.boardGraphics.fillColor = this.gridBoundsColor;
            this.boardGraphics.strokeColor = new Color(0, 255, 0, 255);
            this.boardGraphics.lineWidth = 2;
            
            const gridRectX = -gridWidth * anchorX;
            const gridRectY = -gridHeight * anchorY;
            
            this.boardGraphics.rect(gridRectX, gridRectY, gridWidth, gridHeight);
            this.boardGraphics.fill();
            this.boardGraphics.stroke();
        }
        
        this.boardGraphics.strokeColor = new Color(0, 0, 0, 255);
        this.boardGraphics.lineWidth = 3;
        
        const boardRectX = gridCenterX - totalWidth / 2;
        const boardRectY = gridCenterY - totalHeight / 2;
        
        this.boardGraphics.rect(boardRectX, boardRectY, totalWidth, totalHeight);
        this.boardGraphics.stroke();
    }
    
    /**
     * 清空棋盘
     */
    clearBoard() {
        for (const tile of this._tiles) {
            if (tile && tile.isValid) {
                tile.destroy();
            }
        }
        this._tiles = [];
        
        if (this.boardGraphics) {
            this.boardGraphics.clear();
        }
    }
    
    /**
     * 重新生成棋盘（在属性变化后调用）
     */
    refreshBoard() {
        this.generateBoard();
    }
    
    /**
     * 获取指定位置的格子节点
     * @param row 行
     * @param col 列
     */
    getTileAt(row: number, col: number): Node | null {
        const index = row * this.columns + col;
        if (index >= 0 && index < this._tiles.length) {
            return this._tiles[index];
        }
        return null;
    }
    
    /**
     * 获取指定标号的格子节点
     * @param index 标号
     */
    getTileByIndex(index: number): Node | null {
        if (index >= 0 && index < this._tiles.length) {
            return this._tiles[index];
        }
        return null;
    }
    
    /**
     * 获取所有格子
     */
    getAllTiles(): Node[] {
        return [...this._tiles];
    }
    
    /**
     * 获取格子总数
     */
    getTileCount(): number {
        return this._tiles.length;
    }
    
    /**
     * 设置棋盘尺寸并刷新
     * @param columns 列数
     * @param rows 行数
     */
    setBoardSize(columns: number, rows: number) {
        this.columns = columns;
        this.rows = rows;
        this.refreshBoard();
    }
    
    /**
     * 设置间距并刷新
     * @param spacing 间距
     */
    setSpacing(spacing: number) {
        this.spacing = spacing;
        this.refreshBoard();
    }
}
