package br.axisogai.gt1pedalboard

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.database.Cursor
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.OpenableColumns
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.File
import java.io.FileOutputStream
import java.util.zip.ZipInputStream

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

    private fun displayName(uri: Uri): String {
        var name = uri.lastPathSegment ?: "arquivo"
        contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c: Cursor ->
            if (c.moveToFirst()) name = c.getString(0) ?: name
        }
        return name
    }

    // Importa PNGs individuais ou um ZIP de vetores para o armazenamento privado do app.
    private fun importArtwork(uri: Uri, name: String): Int {
        val dir = File(filesDir, "equipment").apply { mkdirs() }
        if (name.lowercase().endsWith(".zip")) {
            var count = 0
            var total = 0L
            ZipInputStream(contentResolver.openInputStream(uri) ?: return 0).use { zip ->
                var entry = zip.nextEntry
                while (entry != null && count < 100 && total < 100L * 1024L * 1024L) {
                    if (!entry.isDirectory && entry.name.lowercase().endsWith(".png")) {
                        val filename = entry.name.substringAfterLast('/').substringAfterLast('\\')
                        if (filename.isNotBlank() && !filename.startsWith(".")) {
                            val target = File(dir, filename)
                            var written = 0L
                            FileOutputStream(target).use { out ->
                                val buffer = ByteArray(8192)
                                while (true) {
                                    val n = zip.read(buffer)
                                    if (n <= 0) break
                                    written += n
                                    total += n
                                    if (written > 8L * 1024L * 1024L || total > 100L * 1024L * 1024L) break
                                    out.write(buffer, 0, n)
                                }
                            }
                            if (written in 1..(8L * 1024L * 1024L) && total <= 100L * 1024L * 1024L) count++
                            else target.delete()
                        }
                    }
                    zip.closeEntry()
                    entry = zip.nextEntry
                }
            }
            return count
        }
        if (!name.lowercase().endsWith(".png")) return 0
        val filename = name.substringAfterLast('/').substringAfterLast('\\')
        if (filename.isBlank() || filename.startsWith(".")) return 0
        val target = File(dir, filename)
        contentResolver.openInputStream(uri)?.use { input ->
            FileOutputStream(target).use { output ->
                val buffer = ByteArray(8192)
                var total = 0L
                while (true) {
                    val n = input.read(buffer)
                    if (n <= 0) break
                    total += n
                    if (total > 8L * 1024L * 1024L) { target.delete(); return 0 }
                    output.write(buffer, 0, n)
                }
            }
        } ?: return 0
        return if (target.length() > 0) 1 else 0
    }

    private fun extractShared(i: Intent?): String? {
        if (i?.action != Intent.ACTION_SEND) return null

        // Prioriza o arquivo compartilhado (EXTRA_STREAM). Alguns apps, como
        // clientes de IA, também enviam EXTRA_TEXT com uma descrição iniciada
        // por "Generated..." ou pelo nome do arquivo; esse texto não é o JSON.
        @Suppress("DEPRECATION")
        val uri: Uri? = i.getParcelableExtra(Intent.EXTRA_STREAM)
        if (uri != null) {
            try {
                val name = displayName(uri)
                val lowerName = name.lowercase()
                val mime = (i.type ?: "").lowercase()
                val isZip = lowerName.endsWith(".zip") || mime == "application/zip" || mime == "application/x-zip-compressed"
                if (isZip) {
                    val count = importArtwork(uri, if (lowerName.endsWith(".zip")) name else "$name.zip")
                    return "__ARTWORK_IMPORTED__:$count"
                }
                if (lowerName.endsWith(".png") || mime == "image/png") {
                    val count = importArtwork(uri, if (lowerName.endsWith(".png")) name else "$name.png")
                    return "__ARTWORK_IMPORTED__:$count"
                }

                // Para arquivos JSON/texto, lê os bytes do URI antes de considerar EXTRA_TEXT.
                contentResolver.openInputStream(uri)?.use { ins ->
                    val bytes = ins.readBytes()
                    if (bytes.size <= 1_000_000) {
                        val content = String(bytes, Charsets.UTF_8).removePrefix("\uFEFF").trim()
                        if (content.isNotEmpty()) return content
                    } else {
                        return "__SHARED_FILE_TOO_LARGE__"
                    }
                }
            } catch (e: Exception) {
                // Se o provedor não permitir ler o arquivo, tenta o texto abaixo.
            }
        }

        val text = i.getStringExtra(Intent.EXTRA_TEXT)
        if (!text.isNullOrBlank()) return text
        return null
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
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
        @JavascriptInterface fun artworkDataUrl(name: String): String {
            val safe = name.substringAfterLast('/').substringAfterLast('\\')
            if (!safe.lowercase().endsWith(".png")) return ""
            val file = File(File(filesDir, "equipment"), safe)
            if (!file.isFile || file.length() <= 0 || file.length() > 8L * 1024L * 1024L) return ""
            return try { "data:image/png;base64," + Base64.encodeToString(file.readBytes(), Base64.NO_WRAP) } catch (_: Exception) { "" }
        }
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
                val cm = getSystemService(CLIPBOARD_SERVICE) as android.content.ClipboardManager
                cm.setPrimaryClip(android.content.ClipData.newPlainText("pergunta", text))
                startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://claude.ai/new")))
            }
        }
    }
}
