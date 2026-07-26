package com.eksconnect.app

import android.annotation.SuppressLint
import android.content.Intent
import android.os.Bundle
import android.view.WindowManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import org.json.JSONObject

/**
 * MainActivity hosts the Eks Connect PWA in a WebView and exposes a native
 * bridge for the web app to start/stop screen-broadcast streaming.
 *
 * The web app calls:
 *   AndroidBridge.startScreenBroadcast(title, category, audience)
 *   AndroidBridge.stopScreenBroadcast()
 *   AndroidBridge.isScreenBroadcasting()
 *
 * These bridge to ScreenCaptureService (MediaProjection → foreground service).
 */
class MainActivity : ComponentActivity() {

    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Keep screen on while streaming (optional)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        webView = findViewById(R.id.webview)
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
            allowFileAccess = false
            allowContentAccess = false
        }
        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                return false // load all URLs in-app
            }
        }
        webView.webChromeClient = WebChromeClient()
        // Expose the native bridge to the web app
        webView.addJavascriptInterface(AndroidBridge(this), "AndroidBridge")

        // Load the PWA. 10.0.2.2 is the host machine's localhost from the Android emulator.
        // On a real device, use your machine's LAN IP or the deployed URL.
        webView.loadUrl("http://10.0.2.2:3000/")
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }

    // --- Screen capture permission result ---
    private val screenCaptureLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == RESULT_OK && result.data != null) {
            // Start the foreground service with the projection intent
            val serviceIntent = Intent(this, ScreenCaptureService::class.java).apply {
                putExtra("resultCode", result.resultCode)
                putExtra("data", result.data)
                putExtra("title", pendingStreamTitle)
                putExtra("category", pendingStreamCategory)
                putExtra("audience", pendingStreamAudience)
            }
            startForegroundService(serviceIntent)
            // Notify the web app
            webView.post {
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('screen-broadcast-started', { detail: { ok: true } }))",
                    null
                )
            }
        } else {
            webView.post {
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('screen-broadcast-started', { detail: { ok: false } }))",
                    null
                )
            }
        }
    }

    private var pendingStreamTitle = "Live stream"
    private var pendingStreamCategory = "Entertainment"
    private var pendingStreamAudience = "public"

    fun requestScreenCapture(title: String, category: String, audience: String) {
        pendingStreamTitle = title
        pendingStreamCategory = category
        pendingStreamAudience = audience
        val projectionManager = getSystemService(android.content.Context.MEDIA_PROJECTION_SERVICE)
            as android.media.projection.MediaProjectionManager
        screenCaptureLauncher.launch(projectionManager.createScreenCaptureIntent())
    }

    fun stopScreenCapture() {
        val serviceIntent = Intent(this, ScreenCaptureService::class.java)
        stopService(serviceIntent)
        webView.post {
            webView.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('screen-broadcast-stopped'))",
                null
            )
        }
    }

    /** Bridge exposed to the web app as window.AndroidBridge */
    class AndroidBridge(private val activity: MainActivity) {
        @android.webkit.JavascriptInterface
        fun startScreenBroadcast(title: String, category: String, audience: String) {
            activity.runOnUiThread {
                activity.requestScreenCapture(title, category, audience)
            }
        }

        @android.webkit.JavascriptInterface
        fun stopScreenBroadcast() {
            activity.runOnUiThread { activity.stopScreenCapture() }
        }

        @android.webkit.JavascriptInterface
        fun isScreenBroadcasting(): Boolean {
            return ScreenCaptureService.isRunning
        }

        @android.webkit.JavascriptInterface
        fun getAppInfo(): String {
            return JSONObject().apply {
                put("platform", "android")
                put("version", "1.0.0")
                put("capabilities", JSONObject().apply {
                    put("screenBroadcast", true)
                    put("webRtc", true)
                    put("browsingAnalysis", false) // mobile can't read other apps' browsing
                })
            }.toString()
        }
    }
}
