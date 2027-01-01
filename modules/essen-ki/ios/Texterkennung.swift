import Foundation
import ImageIO
import Vision

/// Liest gedruckten Text vom Foto, auf dem Gerät. Jede Zeile kommt mit ihrer Lage, damit die App Tabellen zuordnen kann.
enum Texterkennung {
  static func lies(_ url: URL) throws -> [[String: Any]] {
    guard let quelle = CGImageSourceCreateWithURL(url as CFURL, nil),
      let bild = CGImageSourceCreateImageAtIndex(quelle, 0, nil)
    else { throw CocoaError(.fileReadCorruptFile) }
    let info = CGImageSourceCopyPropertiesAtIndex(quelle, 0, nil) as? [CFString: Any]
    let lage = CGImagePropertyOrientation(rawValue: (info?[kCGImagePropertyOrientation] as? UInt32) ?? 1) ?? .up
    let quer = [.left, .leftMirrored, .right, .rightMirrored].contains(lage)
    let b = Double(quer ? bild.height : bild.width)
    let h = Double(quer ? bild.width : bild.height)

    let anfrage = VNRecognizeTextRequest()
    anfrage.recognitionLevel = .accurate
    anfrage.recognitionLanguages = ["de-DE", "en-US"]
    anfrage.usesLanguageCorrection = true
    try VNImageRequestHandler(cgImage: bild, orientation: lage, options: [:]).perform([anfrage])
    return (anfrage.results ?? []).compactMap { z in
      guard let t = z.topCandidates(1).first?.string else { return nil }
      // Vision zählt von unten links und von 0 bis 1
      return [
        "t": t,
        "ax": (z.topLeft.x + z.bottomLeft.x) / 2 * b, "ay": (1 - (z.topLeft.y + z.bottomLeft.y) / 2) * h,
        "bx": (z.topRight.x + z.bottomRight.x) / 2 * b, "by": (1 - (z.topRight.y + z.bottomRight.y) / 2) * h,
        "h": hypot((z.topLeft.x - z.bottomLeft.x) * b, (z.topLeft.y - z.bottomLeft.y) * h),
      ]
    }
  }
}
