package com.eksconnect.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.IBinder
import android.util.DisplayMetrics
import android.util.Log
import android.view.WindowManager
import android.graphics.PixelFormat
import android.hardware.display.DisplayManager
import android.media.ImageReader
import android.os.Handler
import android.os.Looper
import android.view.Surface
import java.io.File

/**
 * ScreenCaptureService — a foreground service that captures the device screen
 * via MediaProjection while the user is screen-broadcast streaming.
 *
 * In production, the captured frames would be published via WebRTC to an SFU
 * (LiveKit/mediasoup). In this scaffold, we capture frames and log the count —
 * the WebRTC publisher is Milestone 3.
 *
 * The service runs as FOREGROUND_SERVICE_MEDIA_PROJECTION, which requires a
 * persistent notification (Android policy) and a user-granted MediaProjection
 * intent (obtained in MainActivity).
 */
class ScreenCaptureService : Service() {

    companion object {
        const val CHANNEL_ID = "eks_screen_capture"
        const val NOTIFICATION_ID = 1001
        var isRunning = false
            private set
    }

    private var projection: MediaProjection? = null
    private var virtualDisplay: android.hardware.display.VirtualDisplay? = null
    private var imageReader: ImageReader? = null
    private var frameCount = 0
    private val handler = Handler(Looper.getMainLooper())

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent == null) return START_NOT_STICKY

        val resultCode = intent.getIntExtra("resultCode", 0)
        val data = intent.getParcelableExtra<Intent>("data")
        val title = intent.getStringExtra("title") ?: "Live stream"
        val category = intent.getStringExtra("category") ?: "Entertainment"

        if (data == null) {
            stopSelf()
            return START_NOT_STICKY
        }

        val notification = buildNotification(title, category)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION)
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }

        isRunning = true
        startCapture(resultCode, data)
        return START_NOT_STICKY
    }

    private fun startCapture(resultCode: Int, data: Intent) {
        try {
            val projectionManager = getSystemService(Context.MEDIA_PROJECTION_SERVICE)
                as MediaProjectionManager
            projection = projectionManager.getMediaProjection(resultCode, data)

            val windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
            val metrics = DisplayMetrics()
            @Suppress("DEPRECATION")
            windowManager.defaultDisplay.getRealMetrics(metrics)
            val width = metrics.widthPixels
            val height = metrics.heightPixels
            val density = metrics.densityDpi

            imageReader = ImageReader.newInstance(width, height, PixelFormat.RGBA_8888, 2)
            imageReader?.setOnImageAvailableListener({ reader ->
                val image = reader.acquireLatestImage()
                if (image != null) {
                    frameCount++
                    if (frameCount % 30 == 0) {
                        Log.i("ScreenCapture", "Captured $frameCount frames (${width}x${height})")
                        // PRODUCTION: encode + send via WebRTC here
                    }
                    image.close()
                }
            }, handler)

            virtualDisplay = projection?.createVirtualDisplay(
                "EksConnectScreenCapture",
                width, height, density,
                DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
                imageReader?.surface, null, handler
            )

            Log.i("ScreenCapture", "Screen capture started: ${width}x${height} @ ${density}dpi")
        } catch (e: Exception) {
            Log.e("ScreenCapture", "Failed to start capture", e)
            stopSelf()
        }
    }

    private fun buildNotification(title: String, category: String): Notification {
        val builder = Notification.Builder(this, CHANNEL_ID)
            .setContentTitle("🔴 Eks Connect — Live")
            .setContentText("$title · $category")
            .setSmallIcon(android.R.drawable.presence_video_online)
            .setOngoing(true)
        return builder.build()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Screen Broadcasting",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Notifies when Eks Connect is broadcasting your screen"
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        isRunning = false
        virtualDisplay?.release()
        imageReader?.close()
        projection?.stop()
        Log.i("ScreenCapture", "Screen capture stopped. Total frames: $frameCount")
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
