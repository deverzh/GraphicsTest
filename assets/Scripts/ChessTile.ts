import { _decorator, Component, Node, Label, Color, Graphics, UITransform, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('ChessTile')
export class ChessTile extends Component {
    
    @property({ type: Color, tooltip: '格子背景颜色' })
    backgroundColor: Color = new Color(255, 255, 255, 255);
    
    @property({ tooltip: '格子名称' })
    tileName: string = '';
    
    @property({ tooltip: '格子标号（从0开始）' })
    tileIndex: number = 0;
    
    @property({ type: Graphics, tooltip: '用于绘制背景的Graphics组件' })
    bgGraphics: Graphics | null = null;
    
    @property({ type: Label, tooltip: '显示名称和标号的Label组件' })
    infoLabel: Label | null = null;
    
    @property({ type: UITransform, tooltip: '格子的UITransform组件' })
    tileTransform: UITransform | null = null;
    
    private _tileWidth: number = 100;
    private _tileHeight: number = 100;
    
    start() {
        this.updateTileDisplay();
    }
    
    /**
     * 设置格子的尺寸
     * @param width 宽度
     * @param height 高度
     */
    setSize(width: number, height: number) {
        this._tileWidth = width;
        this._tileHeight = height;
        
        if (this.tileTransform) {
            this.tileTransform.setContentSize(width, height);
        }
        
        this.updateTileDisplay();
    }
    
    /**
     * 设置格子的颜色
     * @param color 颜色
     */
    setColor(color: Color) {
        this.backgroundColor = color;
        this.updateTileDisplay();
    }
    
    /**
     * 设置格子的名称
     * @param name 名称
     */
    setName(name: string) {
        this.tileName = name;
        this.updateTileDisplay();
    }
    
    /**
     * 设置格子的标号
     * @param index 标号
     */
    setIndex(index: number) {
        this.tileIndex = index;
        this.updateTileDisplay();
    }
    
    /**
     * 更新格子显示
     */
    updateTileDisplay() {
        this.drawBackground();
        this.updateLabel();
    }
    
    /**
     * 绘制背景
     */
    private drawBackground() {
        if (!this.bgGraphics) {
            console.warn('ChessTile: bgGraphics not set!');
            return;
        }
        
        this.bgGraphics.clear();
        
        const uiTransform = this.node.getComponent(UITransform);
        if (!uiTransform) {
            return;
        }
        
        const width = uiTransform.width;
        const height = uiTransform.height;
        
        this.bgGraphics.strokeColor = new Color(0, 0, 0, 255);
        this.bgGraphics.lineWidth = 2;
        this.bgGraphics.fillColor = this.backgroundColor;
        
        this.bgGraphics.rect(-width / 2, -height / 2, width, height);
        this.bgGraphics.fill();
        this.bgGraphics.stroke();
    }
    
    /**
     * 更新标签文本
     */
    private updateLabel() {
        if (!this.infoLabel) {
            console.warn('ChessTile: infoLabel not set!');
            return;
        }
        
        if (this.tileName && this.tileName.length > 0) {
            this.infoLabel.string = `${this.tileName} [${this.tileIndex}]`;
        } else {
            this.infoLabel.string = `[${this.tileIndex}]`;
        }
    }
    
    /**
     * 获取格子在世界坐标中的中心位置（相对于父节点）
     */
    getLocalCenter(): Vec3 {
        return new Vec3(0, 0, 0);
    }
}
