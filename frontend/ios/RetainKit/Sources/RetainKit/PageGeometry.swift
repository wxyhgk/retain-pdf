import CoreGraphics

/// PDF 页内坐标（原点左下、单位点、不管旋转）和接口用的比例坐标（转正后，原点左上、0–1）互换。
/// 网页按 pdf.js 的视口算比例，看的是裁剪框加页面旋转，这里一样，两边划的才落在同一处。
public struct PageGeometry: Sendable {
    let box: CGRect
    let turn: Int

    public init(cropBox: CGRect, rotation: Int) {
        box = cropBox
        turn = ((rotation / 90) % 4 + 4) % 4
    }

    public func fraction(_ point: CGPoint) -> PagePoint {
        guard box.width > 0, box.height > 0 else { return PagePoint(x: 0, y: 0) }
        let u = (point.x - box.minX) / box.width, v = (point.y - box.minY) / box.height
        return switch turn {
        case 1: PagePoint(x: v, y: u)
        case 2: PagePoint(x: 1 - u, y: v)
        case 3: PagePoint(x: 1 - v, y: 1 - u)
        default: PagePoint(x: u, y: 1 - v)
        }
    }

    public func page(_ point: PagePoint) -> CGPoint {
        let (u, v) = switch turn {
        case 1: (point.y, point.x)
        case 2: (1 - point.x, point.y)
        case 3: (1 - point.y, 1 - point.x)
        default: (point.x, 1 - point.y)
        }
        return CGPoint(x: box.minX + u * box.width, y: box.minY + v * box.height)
    }

    public func fraction(_ rect: CGRect) -> PageRect {
        let a = fraction(CGPoint(x: rect.minX, y: rect.minY)), b = fraction(CGPoint(x: rect.maxX, y: rect.maxY))
        return PageRect(x: min(a.x, b.x), y: min(a.y, b.y), w: abs(a.x - b.x), h: abs(a.y - b.y))
    }

    public func page(_ rect: PageRect) -> CGRect {
        let a = page(PagePoint(x: rect.x, y: rect.y)), b = page(PagePoint(x: rect.x + rect.w, y: rect.y + rect.h))
        return CGRect(x: min(a.x, b.x), y: min(a.y, b.y), width: abs(a.x - b.x), height: abs(a.y - b.y))
    }
}
