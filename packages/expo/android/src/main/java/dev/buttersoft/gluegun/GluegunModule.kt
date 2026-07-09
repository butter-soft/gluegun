package dev.buttersoft.gluegun

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.launch

class GluegunModule : Module() {
  private val unityMessageListener: (Map<String, Any?>) -> Unit = { payload ->
    appContext.mainQueue.launch {
      sendEvent("unityMessage", payload)
    }
  }

  override fun definition() = ModuleDefinition {
    Name("Gluegun")

    Events("unityMessage")

    OnCreate {
      UnityToExpoBridge.setListener(unityMessageListener)
    }

    OnDestroy {
      UnityToExpoBridge.clearListener(unityMessageListener)
    }

    AsyncFunction("sendUnityMessage") { message: Map<String, Any?> ->
      val objectName = (message["objectName"] as? String).orEmpty().trim()
      val methodName = (message["methodName"] as? String).orEmpty().trim()
      val body = (message["message"] as? String).orEmpty()

      require(objectName.isNotEmpty()) { "objectName is required" }
      require(methodName.isNotEmpty()) { "methodName is required" }

      if (!UnityManager.isInitialized()) {
        return@AsyncFunction
      }

      UnityManager.sendMessage(objectName, methodName, body)
    }

    View(GluegunUnityView::class) {}
  }
}
