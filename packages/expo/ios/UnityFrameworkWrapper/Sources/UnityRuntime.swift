import Foundation
import UIKit

#if canImport(UnityFramework)
import MachO
import UnityFramework
#endif

@objc protocol NativeCallsProtocol {
  func sendMessageToReactNative(_ message: String)
}

public protocol UnityRuntimeDelegate: AnyObject {
  func unityRuntime(_ runtime: UnityRuntime, didReceiveMessage message: String)
  func unityRuntimeDidStart(_ runtime: UnityRuntime)
  func unityRuntimeDidQuit(_ runtime: UnityRuntime)
}

public extension UnityRuntimeDelegate {
  func unityRuntimeDidStart(_ runtime: UnityRuntime) {}
  func unityRuntimeDidQuit(_ runtime: UnityRuntime) {}
}

public final class UnityRuntime: NSObject {
  public static let shared = UnityRuntime()

#if canImport(UnityFramework)
  private var ufw: UnityFramework?
  private var unityBundle: Bundle?
#endif
  private var hasRun = false
  private var hasQuit = false
  private weak var delegate: UnityRuntimeDelegate?

  private override init() {}

  @discardableResult
  public func startIfNeeded() -> Bool {
    runOnMain { startUnityIfNeeded() }
  }

  public func unityView() -> UIView? {
    runOnMain {
#if canImport(UnityFramework)
      guard startUnityIfNeeded(), let view = ufw?.appController()?.rootView else { return nil }
      return view
#else
      return nil
#endif
    }
  }

  public func isInitialized() -> Bool {
    runOnMain { hasRun }
  }

  public func setDelegate(_ delegate: UnityRuntimeDelegate?) {
    self.delegate = delegate
  }

  @discardableResult
  public func sendMessage(objectName: String, methodName: String, message: String) -> Bool {
    runOnMain {
#if canImport(UnityFramework)
      guard hasRun, let ufw else { return false }
      ufw.sendMessageToGO(withName: objectName, functionName: methodName, message: message)
      return true
#else
      return false
#endif
    }
  }

  private func unload() {
#if canImport(UnityFramework)
    ufw?.unloadApplication()
    ufw = nil
    unityBundle = nil
#endif
    hasRun = false
  }

  private func runOnMain<T>(_ work: () -> T) -> T {
    if Thread.isMainThread {
      return work()
    }
    return DispatchQueue.main.sync { work() }
  }

  private func startUnityIfNeeded() -> Bool {
#if canImport(UnityFramework)
    if hasQuit {
      NSLog("[UnityRuntime] Unity has quit and cannot restart in the same app session")
      return false
    }

    if ufw == nil {
      ufw = loadUnityFramework()
    }
    guard let ufw else {
      NSLog("[UnityRuntime] UnityFramework not loaded")
      return false
    }

    if !hasRun {
      ufw.register(self)
      registerNativeCallsProxy()
      let previousKeyWindow = currentKeyWindow()

      if let dataBundleId = resolveDataBundleId() {
        dataBundleId.withCString { ufw.setDataBundleId($0) }
      } else {
        NSLog("[UnityRuntime] Data bundle not found; Unity may fail to locate assets")
      }

      ufw.runEmbedded(
        withArgc: CommandLine.argc,
        argv: CommandLine.unsafeArgv,
        appLaunchOpts: nil
      )
      hasRun = true
      delegate?.unityRuntimeDidStart(self)

      let unityWindow = ufw.appController()?.window
      unityWindow?.isHidden = true
      if let previousKeyWindow, previousKeyWindow !== unityWindow {
        previousKeyWindow.makeKeyAndVisible()
      }
    }

    return true
#else
    return false
#endif
  }

  private func currentKeyWindow() -> UIWindow? {
    UIApplication.shared.connectedScenes
      .compactMap { $0 as? UIWindowScene }
      .flatMap(\.windows)
      .first { $0.isKeyWindow }
  }
}

#if canImport(UnityFramework)
extension UnityRuntime: UnityFrameworkListener, NativeCallsProtocol {
  public func sendMessageToReactNative(_ message: String) {
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      self.delegate?.unityRuntime(self, didReceiveMessage: message)
    }
  }

  public func unityDidUnload(_ notification: Notification) {
    hasRun = false
    ufw = nil
    unityBundle = nil
    delegate?.unityRuntimeDidQuit(self)
  }

  public func unityDidQuit(_ notification: Notification) {
    hasRun = false
    hasQuit = true
    ufw = nil
    unityBundle = nil
    delegate?.unityRuntimeDidQuit(self)
  }

  private func loadUnityFramework() -> UnityFramework? {
    let bundlePath = Bundle.main.bundlePath + "/Frameworks/UnityFramework.framework"
    guard let bundle = Bundle(path: bundlePath) else {
      NSLog("[UnityRuntime] Missing UnityFramework at %@", bundlePath)
      return nil
    }
    unityBundle = bundle

    if !bundle.isLoaded {
      bundle.load()
    }

    guard let frameworkClass = bundle.principalClass as? UnityFramework.Type,
          let framework = frameworkClass.getInstance() else {
      NSLog("[UnityRuntime] Could not get UnityFramework instance")
      return nil
    }

    if framework.appController() == nil, let headerPointer = _dyld_get_image_header(0) {
      let machHeader = UnsafeRawPointer(headerPointer).assumingMemoryBound(to: MachHeader.self)
      framework.setExecuteHeader(machHeader)
    }

    return framework
  }

  private func resolveDataBundleId() -> String? {
    let fileManager = FileManager.default

    if let mainBundleId = Bundle.main.bundleIdentifier,
       fileManager.fileExists(atPath: Bundle.main.bundlePath + "/Data") {
      return mainBundleId
    }

    if let unityBundle,
       fileManager.fileExists(atPath: unityBundle.bundlePath + "/Data") {
      return unityBundle.bundleIdentifier ?? "com.unity3d.framework"
    }

    return nil
  }

  private func registerNativeCallsProxy() {
    guard let cls = NSClassFromString("FrameworkLibAPI") else {
      NSLog("[UnityRuntime] FrameworkLibAPI not found; Unity-to-iOS callbacks unavailable")
      return
    }

    let selector = NSSelectorFromString("registerAPIforNativeCalls:")
    let apiClass = cls as AnyObject
    guard apiClass.responds(to: selector) else {
      NSLog("[UnityRuntime] FrameworkLibAPI does not respond to registerAPIforNativeCalls:")
      return
    }

    _ = apiClass.perform(selector, with: self)
  }
}
#endif
