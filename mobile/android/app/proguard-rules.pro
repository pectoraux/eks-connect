# Keep the WebView JavaScript interface
-keepclassmembers class com.eksconnect.app.MainActivity$AndroidBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.eksconnect.app.MainActivity$AndroidBridge { *; }
