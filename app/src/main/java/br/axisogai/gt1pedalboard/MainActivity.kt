package br.axisogai.gt1pedalboard

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.app.Activity

class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var midi: MidiBridge
    private var shared: String? = null

    @SuppressLint("SetJavaScriptEnabled", "AddJavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        setContentView(web)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.webViewClient = WebViewClient()
        midi = MidiBridge(this) { js -> runOnUiThread { web.evaluateJavascript(js, null) } }
        web.addJavascriptInterface(Bridge(), "Android")
        shared = extractShared(intent)
        web.loadUrl("file:///android_asset/index.html")
    }

    private fun extractShared(i: Intent?): String? {
        if (i?.action != Intent.ACTION_SEND) return null
        val text = i.getStringExtra(Intent.EXTRA_TEXT)
        if (!text.isNullOrBlank()) return text
        @Suppress("DEPRECATION")
        val uri: Uri? = i.getParcelableExtra(Intent.EXTRA_STREAM)
        if (uri != null) {
            try {
                contentResolver.openInputStream(uri)?.use { ins ->
                    val bytes = ins.readBytes()
                    if (bytes.size <= 1_000_000) return String(bytes, Charsets.UTF_8)
                }
            } catch (e: Exception) { /* sem acesso ao arquivo */ }
        }
        return null
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        shared = extractShared(intent)
        if (shared != null) web.evaluateJavascript("window.onShared && window.onShared()", null)
    }

    override fun onDestroy() {
        midi.close()
        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    inner class Bridge {
        @JavascriptInterface fun takeShared(): String { val t = shared ?: ""; shared = null; return t }
        @JavascriptInterface fun listDevices(): String = midi.listDevices()
        @JavascriptInterface fun usbInfo(): String = midi.usbInfo()
        @JavascriptInterface fun connect(id: Int) = midi.connect(id)
        @JavascriptInterface fun scanBle() {
            if (Build.VERSION.SDK_INT >= 31) {
                requestPermissions(arrayOf(Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT), 1)
            } else {
                requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION), 1)
            }
            midi.scanBle()
        }
        @JavascriptInterface fun connectBle(address: String) = midi.connectBle(address)
        @JavascriptInterface fun sendSysex(hex: String) = midi.sendHex(hex)
        @JavascriptInterface fun askClaude(text: String) {
            val send = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, text)
                setPackage("com.anthropic.claude")
            }
            try {
                startActivity(send)
            } catch (e: Exception) {
                // App do Claude não instalado: abre o site; o texto vai para a área de transferência.
                val cm = getSystemService(CLIPBOARD_SERVICE) as android.content.ClipboardManager
                cm.setPrimaryClip(android.content.ClipData.newPlainText("pergunta", text))
                startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://claude.ai/new")))
            }
        }
    }
}
