package dev.buttersoft.gluegun

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import com.unity3d.player.IUnityPlayerLifecycleEvents
import com.unity3d.player.UnityPlayer
import com.unity3d.player.UnityPlayerForActivityOrService

object UnityManager : IUnityPlayerLifecycleEvents {
  @Volatile
  private var unityPlayer: UnityPlayerForActivityOrService? = null
  private val lock = Any()

  fun isInitialized() = unityPlayer != null

  private fun obtainPlayer(activity: Activity): UnityPlayerForActivityOrService {
    synchronized(lock) {
      if (unityPlayer == null) {
        unityPlayer = UnityPlayerForActivityOrService(activity, this)
      }
      return requireNotNull(unityPlayer)
    }
  }

  fun ensureInitialized(activity: Activity) {
    val mainLooper = Looper.getMainLooper()
    if (Looper.myLooper() != mainLooper) {
      Handler(mainLooper).post { ensureInitialized(activity) }
      return
    }

    obtainPlayer(activity)
  }

  fun obtainView(activity: Activity): View {
    check(Looper.myLooper() == Looper.getMainLooper()) { "Unity view must be obtained on main thread" }
    val playerView = obtainPlayer(activity).view
    (playerView.parent as? ViewGroup)?.removeView(playerView)
    return playerView
  }

  fun sendMessage(objectName: String, methodName: String, message: String) {
    UnityPlayer.UnitySendMessage(objectName, methodName, message)
  }

  fun onStart() {
    unityPlayer?.onStart()
  }

  fun onResume() {
    unityPlayer?.onResume()
  }

  fun onPause() {
    unityPlayer?.onPause()
  }

  fun onStop() {
    unityPlayer?.onStop()
  }

  fun windowFocusChanged(hasFocus: Boolean) {
    unityPlayer?.windowFocusChanged(hasFocus)
  }

  fun injectEvent(event: MotionEvent): Boolean {
    return unityPlayer?.injectEvent(event) == true
  }

  fun destroy() {
    synchronized(lock) {
      unityPlayer?.destroy()
      unityPlayer = null
    }
  }

  override fun onUnityPlayerUnloaded() = Unit

  override fun onUnityPlayerQuitted() = Unit
}
