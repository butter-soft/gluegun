import ExpoModulesCore
import UIKit
import UnityFrameworkWrapper

final class GluegunUnityView: ExpoView {
  private var unityView: UIView?

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    backgroundColor = .clear
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()

    if window != nil {
      attachUnityIfNeeded()
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    if window != nil {
      attachUnityIfNeeded()
    }
    unityView?.frame = bounds
  }

  private func attachUnityIfNeeded() {
    guard unityView == nil, let view = UnityRuntime.shared.unityView() else { return }
    view.removeFromSuperview()
    view.frame = bounds
    view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    view.isUserInteractionEnabled = true
    addSubview(view)
    unityView = view
  }
}
