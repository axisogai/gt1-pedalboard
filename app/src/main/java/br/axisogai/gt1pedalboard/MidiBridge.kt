package br.axisogai.gt1pedalboard

import android.annotation.SuppressLint
import android.app.PendingIntent
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothManager
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanFilter
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.hardware.usb.UsbConstants
import android.hardware.usb.UsbDevice
import android.hardware.usb.UsbDeviceConnection
import android.hardware.usb.UsbEndpoint
import android.hardware.usb.UsbInterface
import android.hardware.usb.UsbManager
import android.os.Build
import android.media.midi.MidiDevice
import android.media.midi.MidiDeviceInfo
import android.media.midi.MidiInputPort
import android.media.midi.MidiManager
import android.media.midi.MidiOutputPort
import android.media.midi.MidiReceiver
import android.os.Handler
import android.os.Looper
import android.os.ParcelUuid
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.util.UUID

/** Ponte MIDI (USB e BLE) entre o Android e a página HTML. Fala com o JS via window.onStatus / window.onMidi. */
class MidiBridge(private val ctx: Context, private val toJs: (String) -> Unit) {
    private val mgr = ctx.getSystemService(Context.MIDI_SERVICE) as MidiManager
    private val handler = Handler(Looper.getMainLooper())
    private var device: MidiDevice? = null
    private var inPort: MidiInputPort? = null    // enviamos por aqui
    private var outPort: MidiOutputPort? = null  // recebemos daqui
    private val acc = ByteArrayOutputStream()
    private val bleFound = LinkedHashMap<String, String>()
    private var scanCb: ScanCallback? = null

    // ---- USB host direto (mesmo caminho do GT1Man): interface MIDI Streaming (classe 1, subclasse 3) ----
    private val usb = ctx.getSystemService(Context.USB_SERVICE) as UsbManager
    private val USB_BASE = 100000
    private val ACTION_PERM = ctx.packageName + ".USB_PERMISSION"
    private var usbConn: UsbDeviceConnection? = null
    private var usbIface: UsbInterface? = null
    private var usbOut: UsbEndpoint? = null
    @Volatile private var usbRun = false

    private val usbRx = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) {
            when (i.action) {
                ACTION_PERM -> {
                    @Suppress("DEPRECATION")
                    val d: UsbDevice? = i.getParcelableExtra(UsbManager.EXTRA_DEVICE)
                    if (d != null && i.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)) openUsb(d)
                    else status("Permissão USB negada")
                }
                UsbManager.ACTION_USB_DEVICE_DETACHED -> {
                    closeUsb(); status("Desconectado: USB removido")
                    toJs("window.onDevices && window.onDevices()")
                }
                UsbManager.ACTION_USB_DEVICE_ATTACHED -> toJs("window.onDevices && window.onDevices()")
            }
        }
    }

    private val VENDORS = setOf(1410, 1177, 2045, 5840, 944, 9615) // Roland, Yamaha, MOTU, ... (mesma lista do GT1Man)

    private fun hasBulk(f: UsbInterface): Boolean {
        for (e in 0 until f.endpointCount) if (f.getEndpoint(e).type == UsbConstants.USB_ENDPOINT_XFER_BULK) return true
        return false
    }

    /** Interfaces candidatas a MIDI: MIDI Streaming (1/3) ou, em dispositivos Roland etc., qualquer interface com endpoints bulk (modo "vendor"). */
    private fun midiIfaces(d: UsbDevice): List<UsbInterface> {
        val out = ArrayList<UsbInterface>()
        for (i in 0 until d.interfaceCount) {
            val f = d.getInterface(i)
            if (!hasBulk(f)) continue
            if ((f.interfaceClass == 1 && f.interfaceSubclass == 3) || d.vendorId in VENDORS) out.add(f)
        }
        return out
    }

    private fun midiIface(d: UsbDevice): UsbInterface? = midiIfaces(d).firstOrNull()

    fun usbInfo(): String {
        val sb = StringBuilder()
        for (d in usb.deviceList.values) {
            sb.append(String.format("%04X:%04X %s", d.vendorId, d.productId, d.productName ?: "?")).append(" [perm=").append(usb.hasPermission(d)).append("]\n")
            for (i in 0 until d.interfaceCount) {
                val f = d.getInterface(i)
                var bulk = 0
                for (e in 0 until f.endpointCount) if (f.getEndpoint(e).type == UsbConstants.USB_ENDPOINT_XFER_BULK) bulk++
                sb.append("  if").append(f.id).append(" cls=").append(f.interfaceClass).append("/").append(f.interfaceSubclass).append(" bulk=").append(bulk).append("\n")
            }
        }
        return if (sb.isEmpty()) "Nenhum dispositivo USB visto pelo Android" else sb.toString()
    }

    private fun connectUsb(id: Int) {
        val d = usb.deviceList.values.firstOrNull { it.deviceId == id - USB_BASE } ?: return status("Dispositivo USB não encontrado")
        if (usb.hasPermission(d)) { openUsb(d); return }
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
        val pi = PendingIntent.getBroadcast(ctx, 0, Intent(ACTION_PERM).setPackage(ctx.packageName), flags)
        status("Aguardando permissão USB… (aceite o aviso do Android)")
        usb.requestPermission(d, pi)
    }

    private fun openUsb(d: UsbDevice) {
        val cands = midiIfaces(d)
        if (cands.isEmpty()) return status("Este dispositivo USB não tem interface MIDI")
        val c = usb.openDevice(d) ?: return status("Falha ao abrir o dispositivo USB")
        var epIn: UsbEndpoint? = null
        var epOut: UsbEndpoint? = null
        var first: UsbInterface? = null
        for (f in cands) {
            var fi: UsbEndpoint? = null
            var fo: UsbEndpoint? = null
            for (k in 0 until f.endpointCount) {
                val ep = f.getEndpoint(k)
                if (ep.type != UsbConstants.USB_ENDPOINT_XFER_BULK) continue
                if (ep.direction == UsbConstants.USB_DIR_IN) { if (fi == null) fi = ep } else { if (fo == null) fo = ep }
            }
            if ((epIn == null && fi != null) || (epOut == null && fo != null)) {
                if (!c.claimInterface(f, true)) continue
                if (first == null) first = f
                if (epIn == null) epIn = fi
                if (epOut == null) epOut = fo
            }
        }
        if (first == null) { c.close(); return status("Falha ao reivindicar a interface MIDI") }
        close()
        usbConn = c; usbIface = first; usbOut = epOut; usbRun = true
        val inp = epIn
        if (inp != null) {
            Thread {
                val buf = ByteArray(maxOf(inp.maxPacketSize, 64))
                while (usbRun) {
                    val n = c.bulkTransfer(inp, buf, buf.size, 100)
                    var o = 0
                    while (n > 0 && o + 4 <= n) {
                        // USB-MIDI: o primeiro nibble do CIN informa quantos bytes MIDI são válidos.
                        val cin = buf[o].toInt() and 0x0F
                        val len = when (cin) {
                            0x2 -> 2
                            0x3, 0x4, 0x7, 0x8, 0x9, 0xA, 0xB, 0xE -> 3
                            0x5, 0xF -> 1
                            0x6, 0xC, 0xD -> 2
                            else -> 0
                        }
                        if (len > 0) feed(buf, o + 1, len)
                        o += 4
                    }
                }
            }.start()
        }
        status("Conectado (USB): " + (d.productName ?: "MIDI") + " [" + String.format("%04X:%04X", d.vendorId, d.productId) + "] ent=" + (inp != null) + " saí=" + (epOut != null))
    }

    /** Converte SysEx (F0 ... F7) em pacotes USB-MIDI de 4 bytes e envia. */
    private fun sendUsb(b: ByteArray) {
        val c = usbConn ?: return status("Sem conexão")
        val ep = usbOut ?: return status("Sem porta de saída USB")
        val out = ByteArrayOutputStream()
        var i = 0
        while (i < b.size) {
            val rem = b.size - i
            val n = minOf(3, rem)
            val cin = if (rem <= 3) 4 + n else 4
            out.write(cin)
            for (k in 0 until 3) out.write(if (k < n) b[i + k].toInt() and 0xFF else 0)
            i += n
        }
        val data = out.toByteArray()
        var off = 0
        while (off < data.size) {
            val n = minOf(64, data.size - off)
            c.bulkTransfer(ep, data, off, n, 1000)
            off += n
        }
    }

    private fun closeUsb() {
        usbRun = false
        try { usbIface?.let { usbConn?.releaseInterface(it) }; usbConn?.close() } catch (_: Exception) {}
        usbConn = null; usbIface = null; usbOut = null
    }

    init {
        val f = IntentFilter().apply {
            addAction(ACTION_PERM); addAction(UsbManager.ACTION_USB_DEVICE_ATTACHED); addAction(UsbManager.ACTION_USB_DEVICE_DETACHED)
        }
        if (Build.VERSION.SDK_INT >= 33) ctx.registerReceiver(usbRx, f, Context.RECEIVER_NOT_EXPORTED) else ctx.registerReceiver(usbRx, f)
        mgr.registerDeviceCallback(object : MidiManager.DeviceCallback() {
            override fun onDeviceAdded(info: MidiDeviceInfo) { toJs("window.onDevices && window.onDevices()") }
            override fun onDeviceRemoved(info: MidiDeviceInfo) {
                if (device?.info?.id == info.id) { close(); status("Desconectado: dispositivo removido") }
                toJs("window.onDevices && window.onDevices()")
            }
        }, handler)
    }

    private fun status(msg: String) = toJs("window.onStatus && window.onStatus(" + JSONObject.quote(msg) + ")")

    fun listDevices(): String {
        val arr = JSONArray()
        for (d in usb.deviceList.values) {
            if (midiIface(d) != null) {
                arr.put(JSONObject().put("id", USB_BASE + d.deviceId).put("name", (d.productName ?: "USB MIDI") + " (USB)")
                    .put("inputs", 1).put("outputs", 1))
            }
        }
        for (info in mgr.devices) {
            val name = info.properties.getString(MidiDeviceInfo.PROPERTY_NAME) ?: "MIDI"
            arr.put(JSONObject().put("id", info.id).put("name", name)
                .put("inputs", info.inputPortCount).put("outputs", info.outputPortCount))
        }
        return arr.toString()
    }

    fun connect(id: Int) {
        if (id >= USB_BASE) { connectUsb(id); return }
        val info = mgr.devices.firstOrNull { it.id == id } ?: return status("Dispositivo não encontrado")
        status("Abrindo " + (info.properties.getString(MidiDeviceInfo.PROPERTY_NAME) ?: "MIDI") + "…")
        mgr.openDevice(info, { dev -> if (dev == null) status("Falha ao abrir o dispositivo MIDI") else attach(dev) }, handler)
    }

    private fun attach(dev: MidiDevice) {
        close()
        device = dev
        val info = dev.info
        if (info.inputPortCount > 0) inPort = dev.openInputPort(0)
        if (info.outputPortCount > 0) {
            outPort = dev.openOutputPort(0)
            outPort?.connect(object : MidiReceiver() {
                override fun onSend(data: ByteArray, offset: Int, count: Int, timestamp: Long) {
                    feed(data, offset, count)
                }
            })
        }
        status("Conectado: " + (info.properties.getString(MidiDeviceInfo.PROPERTY_NAME) ?: "MIDI") + " (" + info.inputPortCount + " ent / " + info.outputPortCount + " saí)")
    }

    // Estado do parser MIDI em fluxo (API MIDI Android) e dos pacotes USB-MIDI.
    private var inSysex = false
    private var runningStatus = 0
    private var pendingStatus = 0
    private val pendingData = ArrayList<Int>(2)

    private fun emitMidi(bytes: List<Int>) {
        if (bytes.isEmpty()) return
        val hex = bytes.joinToString("") { "%02X".format(it) }
        toJs("window.onMidi && window.onMidi('$hex')")
    }

    /** Entrega SysEx e mensagens MIDI comuns completas ao JS, preservando running status e realtime. */
    private fun feed(d: ByteArray, off: Int, n: Int) {
        for (i in off until off + n) {
            val b = d[i].toInt() and 0xFF

            // Realtime pode aparecer entre bytes de qualquer outra mensagem.
            if (b >= 0xF8) {
                emitMidi(listOf(b))
                continue
            }

            if (inSysex) {
                acc.write(b)
                if (b == 0xF7) {
                    val message = acc.toByteArray().map { it.toInt() and 0xFF }
                    acc.reset()
                    inSysex = false
                    emitMidi(message)
                }
                continue
            }

            if (b == 0xF0) {
                acc.reset()
                acc.write(b)
                inSysex = true
                runningStatus = 0
                pendingStatus = 0
                pendingData.clear()
                continue
            }

            if (b >= 0x80) {
                pendingData.clear()
                if (b >= 0xF0) {
                    // System Common cancela running status.
                    runningStatus = 0
                    pendingStatus = b
                    val expected = when (b) {
                        0xF1, 0xF3 -> 1
                        0xF2 -> 2
                        else -> 0
                    }
                    if (expected == 0) {
                        emitMidi(listOf(b))
                        pendingStatus = 0
                    }
                } else {
                    runningStatus = b
                    pendingStatus = b
                }
                continue
            }

            val status = if (pendingStatus != 0) pendingStatus else runningStatus
            if (status == 0) continue
            pendingData.add(b)
            val expected = when (status) {
                0xF1, 0xF3, 0xC0, 0xD0 -> 1
                0xF2 -> 2
                else -> 2
            }
            if (pendingData.size >= expected) {
                emitMidi(listOf(status) + pendingData.take(expected))
                pendingData.clear()
                pendingStatus = if (status < 0xF0) runningStatus else 0
            }
        }
    }

    /** Envia Control Change MIDI (canal 1..16, controlador e valor 0..127). */
    fun sendControlChange(channel: Int, controller: Int, value: Int) {
        if (channel !in 1..16 || controller !in 0..127 || value !in 0..127) {
            return status("Parâmetros MIDI inválidos")
        }
        val bytes = byteArrayOf((0xB0 + channel - 1).toByte(), controller.toByte(), value.toByte())
        if (usbConn != null) {
            val packet = byteArrayOf(0x0B, bytes[0], bytes[1], bytes[2])
            val c = usbConn ?: return status("Sem conexão")
            val ep = usbOut ?: return status("Sem porta de saída USB")
            val sent = c.bulkTransfer(ep, packet, packet.size, 1000)
            if (sent != packet.size) status("Falha ao enviar Control Change MIDI")
            return
        }
        val p = inPort ?: return status("Sem conexão")
        p.send(bytes, 0, bytes.size)
    }

    fun sendHex(hex: String) {
        val clean = hex.replace(" ", "")
        if (clean.length % 2 != 0) return status("Hex inválido")
        val bytes = ByteArray(clean.length / 2) { clean.substring(it * 2, it * 2 + 2).toInt(16).toByte() }
        if (usbConn != null) { sendUsb(bytes); return }
        val p = inPort ?: return status("Sem conexão")
        p.send(bytes, 0, bytes.size)
    }

    @SuppressLint("MissingPermission")
    fun scanBle() {
        val bt = (ctx.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager).adapter
        val scanner = bt?.bluetoothLeScanner ?: return status("Bluetooth indisponível")
        bleFound.clear()
        val uuid = ParcelUuid(UUID.fromString("03B80E5A-EDE8-4B33-A751-6CE34EC4C700"))
        val cb = object : ScanCallback() {
            override fun onScanResult(type: Int, r: ScanResult) {
                val name = r.device.name ?: r.device.address
                if (bleFound.put(r.device.address, name) == null) {
                    val arr = JSONArray()
                    bleFound.forEach { (a, n) -> arr.put(JSONObject().put("address", a).put("name", n)) }
                    toJs("window.onBle && window.onBle(" + arr.toString() + ")")
                }
            }
        }
        scanCb = cb
        scanner.startScan(listOf(ScanFilter.Builder().setServiceUuid(uuid).build()),
            ScanSettings.Builder().build(), cb)
        status("Procurando GT-1 por Bluetooth…")
        handler.postDelayed({ try { scanner.stopScan(cb) } catch (_: Exception) {} }, 10000)
    }

    @SuppressLint("MissingPermission")
    fun connectBle(address: String) {
        val bt = (ctx.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager).adapter
        val dev = bt.getRemoteDevice(address)
        mgr.openBluetoothDevice(dev, { d -> if (d == null) status("Falha no Bluetooth") else attach(d) }, handler)
    }

    fun close() {
        closeUsb()
        try { outPort?.close(); inPort?.close(); device?.close() } catch (_: Exception) {}
        outPort = null; inPort = null; device = null
    }
}
