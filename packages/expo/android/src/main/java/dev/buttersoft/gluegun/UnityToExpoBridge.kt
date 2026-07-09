package dev.buttersoft.gluegun

object UnityToExpoBridge {
  @Volatile
  private var listener: ((Map<String, Any?>) -> Unit)? = null

  fun setListener(newListener: (Map<String, Any?>) -> Unit) {
    listener = newListener
  }

  fun clearListener(current: (Map<String, Any?>) -> Unit) {
    if (listener === current) {
      listener = null
    }
  }

  @JvmStatic
  fun emitMessage(message: String?) {
    listener?.invoke(mapOf("message" to message.orEmpty()))
  }
}
