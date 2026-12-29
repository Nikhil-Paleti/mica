// swift-tools-version: 5.9
// mica's colors and font for native Apple apps: docs/apple.md. The web package is package.json.
import PackageDescription

let package = Package(
  name: "mica",
  platforms: [.iOS(.v17), .macOS(.v14), .watchOS(.v10)],
  products: [.library(name: "Mica", targets: ["Mica"])],
  targets: [.target(name: "Mica", path: "swift", resources: [.copy("fonts")])]
)
