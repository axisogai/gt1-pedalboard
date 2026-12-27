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
import android.util.Log
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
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
        web.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(message: ConsoleMessage): Boolean {
                val line = "${message.message()} (linha ${message.lineNumber()}, ${message.sourceId()})"
                when (message.messageLevel()) {
                    ConsoleMessage.MessageLevel.ERROR -> Log.e("GT1WebView", line)
                    ConsoleMessage.MessageLevel.WARNING -> Log.w("GT1WebView", line)
                    else -> Log.d("GT1WebView", line)
                }
                return true
            }
        }
        web.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String) {
                super.onPageFinished(view, url)
                Log.i("GT1WebView", "Página carregada: $url")
            }

            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                super.onReceivedError(view, request, error)
                val detail = "WebView erro ${error.errorCode}: ${error.description}; url=${request.url}; mainFrame=${request.isForMainFrame}"
                if (request.isForMainFrame) Log.e("GT1WebView", detail) else Log.w("GT1WebView", detail)
            }

            override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, response: WebResourceResponse) {
                super.onReceivedHttpError(view, request, response)
                Log.w("GT1WebView", "HTTP ${response.statusCode} ${response.reasonPhrase}; url=${request.url}")
            }
        }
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
                    if (!entry.isDirectory && (entry.name.lowercase().endsWith(".png") || entry.name.lowercase().endsWith(".webp"))) {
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
        if (!name.lowercase().endsWith(".png") && !name.lowercase().endsWith(".webp")) return 0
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
        if (i == null || (i.action != Intent.ACTION_SEND && i.action != Intent.ACTION_SEND_MULTIPLE)) return null

        // Alguns compartilhadores usam ACTION_SEND_MULTIPLE mesmo para um único ZIP.
        // EXTRA_STREAM é prioritário; ClipData cobre provedores que só preenchem esse campo.
        @Suppress("DEPRECATION")
        val streamUri: Uri? = if (i.action == Intent.ACTION_SEND_MULTIPLE) {
            i.getParcelableArrayListExtra<Uri>(Intent.EXTRA_STREAM)?.firstOrNull()
        } else {
            i.getParcelableExtra(Intent.EXTRA_STREAM)
        }
        val uri = streamUri ?: i.clipData?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.uri

        if (uri != null) {
            try {
                val name = displayName(uri)
                val lowerName = name.lowercase()
                val mime = (i.type ?: "").lowercase()

                // Não confia apenas na extensão/MIME: Google Drive e outros provedores
                // podem compartilhar ZIP como application/octet-stream ou sem extensão.
                val zipSignature = contentResolver.openInputStream(uri)?.use { input ->
                    val sig = ByteArray(4)
                    val n = input.read(sig)
                    n == 4 && sig[0] == 0x50.toByte() && sig[1] == 0x4B.toByte() &&
                        ((sig[2] == 0x03.toByte() && sig[3] == 0x04.toByte()) ||
                         (sig[2] == 0x05.toByte() && sig[3] == 0x06.toByte()) ||
                         (sig[2] == 0x07.toByte() && sig[3] == 0x08.toByte()))
                } ?: false
                val isZip = lowerName.endsWith(".zip") || mime == "application/zip" ||
                    mime == "application/x-zip-compressed" || zipSignature
                if (isZip) {
                    val count = importArtwork(uri, if (lowerName.endsWith(".zip")) name else "$name.zip")
                    return "__ARTWORK_IMPORTED__:$count"
                }
                if (lowerName.endsWith(".png") || lowerName.endsWith(".webp") || mime == "image/png" || mime == "image/webp") {
                    val artworkName = when {
                        lowerName.endsWith(".png") || lowerName.endsWith(".webp") -> name
                        mime == "image/webp" -> "$name.webp"
                        else -> "$name.png"
                    }
                    val count = importArtwork(uri, artworkName)
                    return "__ARTWORK_IMPORTED__:$count"
                }

                // Para arquivos JSON/texto, lê os bytes do URI antes de considerar EXTRA_TEXT.
                val input = contentResolver.openInputStream(uri) ?: return "__SHARED_FILE_READ_FAILED__"
                input.use { ins ->
                    val bytes = ins.readBytes()
                    if (bytes.size > 1_000_000) return "__SHARED_FILE_TOO_LARGE__"
                    val content = String(bytes, Charsets.UTF_8).removePrefix("\uFEFF").trim()
                    return if (content.isNotEmpty()) content else "__SHARED_FILE_EMPTY__"
                }
            } catch (e: Exception) {
                return "__SHARED_FILE_READ_FAILED__"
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
            val lower = safe.lowercase()
            val mime = when {
                lower.endsWith(".png") -> "image/png"
                lower.endsWith(".webp") -> "image/webp"
                else -> return ""
            }
            val dir = File(filesDir, "equipment")
            val alternate = when {
                lower.endsWith(".png") -> safe.dropLast(4) + ".webp"
                lower.endsWith(".webp") -> safe.dropLast(5) + ".png"
                else -> safe
            }
            // Localiza também nomes com diferença apenas de maiúsculas/minúsculas
            // e aceita a extensão alternativa quando o pacote contém PNG em vez de WebP.
            val candidates = listOf(safe, alternate)
            val localFile = candidates.asSequence()
                .map { File(dir, it) }
                .firstOrNull { it.isFile && it.length() in 1..(8L * 1024L * 1024L) }
                ?: dir.listFiles()?.firstOrNull {
                    it.name.equals(safe, ignoreCase = true) ||
                    it.name.equals(alternate, ignoreCase = true)
                }?.takeIf { it.length() in 1..(8L * 1024L * 1024L) }
            return try {
                val bytes = if (localFile != null) {
                    localFile.readBytes()
                } else {
                    // Arte incorporada no APK tem prioridade como fallback; importações do usuário continuam substituindo-a.
                    val bundledName = candidates.firstOrNull { candidate ->
                        try {
                            assets.open("equipment/$candidate").use { it.read() >= 0 }
                        } catch (_: Exception) { false }
                    } ?: return ""
                    assets.open("equipment/$bundledName").use { it.readBytes() }
                }
                if (bytes.isEmpty() || bytes.size > 8 * 1024 * 1024) return ""
                val actualName = localFile?.name ?: candidates.firstOrNull { it.endsWith(".png") || it.endsWith(".webp") } ?: safe
                val actualMime = if (actualName.lowercase().endsWith(".webp")) "image/webp" else "image/png"
                "data:$actualMime;base64," + Base64.encodeToString(bytes, Base64.NO_WRAP)
            } catch (_: Exception) { "" }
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
        @JavascriptInterface fun sendControlChange(channel: Int, controller: Int, value: Int) = midi.sendControlChange(channel, controller, value)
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
