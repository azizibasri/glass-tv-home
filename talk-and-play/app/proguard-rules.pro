# The JavaScript bridge is called by name from the web layer.
-keepclassmembers class com.talkandplay.app.MainActivity$Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
