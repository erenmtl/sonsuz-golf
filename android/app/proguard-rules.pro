# Capacitor ve Android WebView köprüsü için R8/ProGuard koruma kuralları
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
    @com.getcapacitor.PluginMethod <methods>;
}
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
