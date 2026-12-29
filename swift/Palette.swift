// Written by ./dev.sh theme from tokens.css and accents.css; don't edit it by hand.

/// mica's eight accents.
public enum MicaAccent: String, CaseIterable, Sendable {
  case blue, violet, magenta, red, orange, yellow, green, cyan

  /// `MicaColor.accent` with Increase Contrast on.
  var strong: (light: UInt32, dark: UInt32) {
    switch self {
    case .blue: (0x304578, 0xdae2ff)
    case .violet: (0x4f3d74, 0xebddff)
    case .magenta: (0x613766, 0xffd6fe)
    case .red: (0x73342c, 0xffdad5)
    case .orange: (0x693c00, 0xffdcbe)
    case .yellow: (0x4f4800, 0xf1e48a)
    case .green: (0x235024, 0xbcf0b4)
    case .cyan: (0x004e59, 0xa1efff)
    }
  }
}

extension MicaColor {
  static let rowOpacity: Float = 0.06

  func hex(_ accent: MicaAccent) -> (light: UInt32, dark: UInt32) {
    switch self {
    case .page:
      switch accent {
      case .blue: (0xfbfcff, 0x0f1116)
      case .violet: (0xfcfcff, 0x111015)
      case .magenta: (0xfefbfe, 0x130f14)
      case .red: (0xfffbfa, 0x160f0e)
      case .orange: (0xfffcf8, 0x15100c)
      case .yellow: (0xfdfcf8, 0x12110b)
      case .green: (0xfafdfa, 0x0e120e)
      case .cyan: (0xf8fdfe, 0x0b1214)
      }
    case .sheet:
      switch accent {
      case .blue: (0xfbfcff, 0x17191f)
      case .violet: (0xfcfcff, 0x1a181e)
      case .magenta: (0xfefbfe, 0x1c181d)
      case .red: (0xfffbfa, 0x1f1817)
      case .orange: (0xfffcf8, 0x1d1914)
      case .yellow: (0xfdfcf8, 0x1a1a14)
      case .green: (0xfafdfa, 0x171b16)
      case .cyan: (0xf8fdfe, 0x141b1d)
      }
    case .text, .row:
      switch accent {
      case .blue: (0x16181a, 0xf2f4f7)
      case .violet: (0x18171a, 0xf4f3f7)
      case .magenta: (0x191719, 0xf5f2f6)
      case .red: (0x1a1716, 0xf7f2f1)
      case .orange: (0x191715, 0xf6f3f0)
      case .yellow: (0x181815, 0xf4f4f0)
      case .green: (0x161816, 0xf1f5f1)
      case .cyan: (0x151819, 0xf0f5f6)
      }
    case .secondText:
      switch accent {
      case .blue: (0x414245, 0xd5d7db)
      case .violet: (0x424245, 0xd7d6da)
      case .magenta: (0x444144, 0xd9d6d9)
      case .red: (0x454140, 0xdbd6d5)
      case .orange: (0x44423f, 0xdad6d3)
      case .yellow: (0x43423f, 0xd8d7d3)
      case .green: (0x404340, 0xd5d8d5)
      case .cyan: (0x3f4344, 0xd3d8d9)
      }
    case .line:
      switch accent {
      case .blue: (0xc5c6ca, 0x45474a)
      case .violet: (0xc7c6ca, 0x474649)
      case .magenta: (0xc8c5c8, 0x484648)
      case .red: (0xcac5c4, 0x4a4645)
      case .orange: (0xc9c6c3, 0x494644)
      case .yellow: (0xc7c7c3, 0x474744)
      case .green: (0xc4c7c4, 0x454845)
      case .cyan: (0xc3c7c8, 0x444848)
      }
    case .accent:
      switch accent {
      case .blue: (0x495d92, 0xb2c5ff)
      case .violet: (0x68548e, 0xd3bcfd)
      case .magenta: (0x7b4e7f, 0xebb5ed)
      case .red: (0x904a42, 0xffb4a9)
      case .orange: (0x855318, 0xfdb975)
      case .yellow: (0x685f12, 0xd4c871)
      case .green: (0x3b6939, 0xa1d39a)
      case .cyan: (0x006876, 0x83d3e3)
      }
    case .onAccent:
      switch accent {
      case .blue: (0xffffff, 0x172e60)
      case .violet: (0xffffff, 0x38265c)
      case .magenta: (0xffffff, 0x49204e)
      case .red: (0xffffff, 0x561e18)
      case .orange: (0xffffff, 0x4a2800)
      case .yellow: (0xffffff, 0x363100)
      case .green: (0xffffff, 0x0a390f)
      case .cyan: (0xffffff, 0x00363e)
      }
    case .selection:
      switch accent {
      case .blue: (0xdce2f9, 0x404659)
      case .violet: (0xe9def8, 0x4b4358)
      case .magenta: (0xf4dbf1, 0x534153)
      case .red: (0xffdad5, 0x5d3f3b)
      case .orange: (0xffdcbe, 0x59422c)
      case .yellow: (0xebe3bd, 0x4b472b)
      case .green: (0xd5e8cf, 0x3b4b38)
      case .cyan: (0xcde7ed, 0x334a50)
      }
    case .onSelection:
      switch accent {
      case .blue: (0x404659, 0xdce2f9)
      case .violet: (0x4b4358, 0xe9def8)
      case .magenta: (0x534153, 0xf4dbf1)
      case .red: (0x5d3f3b, 0xffdad5)
      case .orange: (0x59422c, 0xffdcbe)
      case .yellow: (0x4b472b, 0xebe3bd)
      case .green: (0x3b4b38, 0xd5e8cf)
      case .cyan: (0x334a50, 0xcde7ed)
      }
    case .switchOn:
      switch accent {
      case .blue: (0x495d92, 0x495d92)
      case .violet: (0x68548e, 0x68548e)
      case .magenta: (0x7b4e7f, 0x7b4e7f)
      case .red: (0x904a42, 0x904a42)
      case .orange: (0x855318, 0x855318)
      case .yellow: (0x685f12, 0x685f12)
      case .green: (0x3b6939, 0x3b6939)
      case .cyan: (0x006876, 0x006876)
      }
    case .control:
      switch accent {
      case .blue: (0x707275, 0x8f9194)
      case .violet: (0x727175, 0x919094)
      case .magenta: (0x747174, 0x929093)
      case .red: (0x757170, 0x948f8f)
      case .orange: (0x74716f, 0x93908d)
      case .yellow: (0x72726f, 0x91918d)
      case .green: (0x707370, 0x8f928e)
      case .cyan: (0x6f7374, 0x8d9293)
      }
    case .problem: (0xba1a1a, 0xffb4ab)
    case .red: (0xb41d55, 0xffb1c1)
    case .onRed: (0xffffff, 0x66002b)
    case .orange: (0xb12d1a, 0xffb4a6)
    case .onOrange: (0xffffff, 0x670600)
    case .amber: (0x855300, 0xffb95f)
    case .onAmber: (0xffffff, 0x472a00)
    case .green: (0x006b56, 0x5ddbb9)
    case .onGreen: (0xffffff, 0x00382c)
    case .teal: (0x00696b, 0x4cdadd)
    case .onTeal: (0xffffff, 0x003738)
    case .blue: (0x005cbb, 0xabc7ff)
    case .onBlue: (0xffffff, 0x002f66)
    case .purple: (0x6646c4, 0xcdbdff)
    case .onPurple: (0xffffff, 0x370095)
    case .pink: (0xa31ca3, 0xffaaf5)
    case .onPink: (0xffffff, 0x5b005c)
    }
  }
}
