type Mesh = {
    visible: boolean;
    material: any;
    layers: {
        set: (layer: number) => void;
    };
};
/** 眼下在空中的：翻着的几张、一叠一起翻的那几条边、夹在它们上面的书签。 */
export declare function airborne(stage: any): Mesh[];
export declare function drawLeafOverDesk(renderer: any, scene: any, camera: any, air: Mesh[], desk: {
    draw: (between: () => void) => void;
}): void;
export {};
//# sourceMappingURL=leaf-over-desk.d.ts.map