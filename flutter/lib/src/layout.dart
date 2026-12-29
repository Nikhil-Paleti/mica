import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

/// Whether the app runs on a computer, or in a computer's browser. A computer
/// has denser rows and smaller text than a phone or a tablet.
bool get onComputer => switch (defaultTargetPlatform) {
  TargetPlatform.macOS ||
  TargetPlatform.windows ||
  TargetPlatform.linux => true,
  _ => false,
};

extension MicaLayout on BuildContext {
  /// Whether the window has room for rows of one line. Otherwise it is laid
  /// out for a phone.
  bool get isWide => MediaQuery.sizeOf(this).width >= 640;
}
