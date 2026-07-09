import ExpoModulesCore
import UnityFrameworkWrapper

public class GluegunModule: Module {
  public func definition() -> ModuleDefinition {
    Name("Gluegun")

    Events("unityMessage")

    OnCreate {
      UnityRuntime.shared.setDelegate(self)
    }

    OnDestroy {
      UnityRuntime.shared.setDelegate(nil)
    }

    AsyncFunction("sendUnityMessage") { (message: [String: Any?]) in
      let objectName = (message["objectName"] as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
      let methodName = (message["methodName"] as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
      let body = message["message"] as? String ?? ""

      if objectName.isEmpty {
        throw NSError(domain: "Gluegun", code: 1, userInfo: [NSLocalizedDescriptionKey: "objectName is required"])
      }
      if methodName.isEmpty {
        throw NSError(domain: "Gluegun", code: 2, userInfo: [NSLocalizedDescriptionKey: "methodName is required"])
      }

      if !UnityRuntime.shared.isInitialized() {
        throw NSError(domain: "Gluegun", code: 3, userInfo: [NSLocalizedDescriptionKey: "Unity is not initialized"])
      }

      if !UnityRuntime.shared.sendMessage(objectName: objectName, methodName: methodName, message: body) {
        throw NSError(domain: "Gluegun", code: 4, userInfo: [NSLocalizedDescriptionKey: "Failed to send message to Unity"])
      }
    }

    View(GluegunUnityView.self) {}
  }
}

extension GluegunModule: UnityRuntimeDelegate {
  public func unityRuntime(_ runtime: UnityRuntime, didReceiveMessage message: String) {
    sendEvent("unityMessage", ["message": message])
  }
}
