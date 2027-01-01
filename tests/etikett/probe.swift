// Nur auf dem Mac in GitHub Actions: swiftc modules/essen-ki/ios/Texterkennung.swift tests/etikett/probe.swift
import Foundation

@main struct Probe {
  static func main() throws {
    let zeilen = try Texterkennung.lies(URL(fileURLWithPath: CommandLine.arguments[1]))
    print(String(decoding: try JSONSerialization.data(withJSONObject: zeilen), as: UTF8.self))
  }
}
