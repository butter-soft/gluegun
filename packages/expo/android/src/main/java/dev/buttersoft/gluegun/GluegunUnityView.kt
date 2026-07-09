package dev.buttersoft.gluegun

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.ViewGroup.LayoutParams
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView

class GluegunUnityView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private var unityView: View? = null

  init {
    isClickable = true
    isFocusable = true
    isFocusableInTouchMode = true
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    val activity = appContext.currentActivity ?: context.findActivity() ?: return
    UnityManager.ensureInitialized(activity)
    attachUnityView()
    UnityManager.onStart()
    UnityManager.onResume()
    post {
      UnityManager.windowFocusChanged(true)
      unityView?.requestFocus()
    }
  }

  override fun onDetachedFromWindow() {
    UnityManager.onPause()
    UnityManager.onStop()
    UnityManager.windowFocusChanged(false)
    detachUnityView()
    super.onDetachedFromWindow()
  }

  override fun onWindowFocusChanged(hasWindowFocus: Boolean) {
    super.onWindowFocusChanged(hasWindowFocus)
    UnityManager.windowFocusChanged(hasWindowFocus)
  }

  override fun onTouchEvent(event: MotionEvent): Boolean {
    return UnityManager.injectEvent(event) || super.onTouchEvent(event)
  }

  private fun attachUnityView() {
    val activity = appContext.currentActivity ?: context.findActivity() ?: return
    val playerView = UnityManager.obtainView(activity)
    if (playerView.parent === this) {
      unityView = playerView
      return
    }

    removeAllViews()
    unityView = playerView
    playerView.layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
    addView(playerView)
  }

  private fun detachUnityView() {
    unityView?.let { view ->
      if (view.parent === this) {
        removeView(view)
      }
    }
    unityView = null
  }
}

private fun Context.findActivity(): Activity? = when (this) {
  is Activity -> this
  is ContextWrapper -> baseContext.findActivity()
  else -> null
}
