package br.axisogai.gt1pedalboard

import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothManager
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanFilter
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.Context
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

    init {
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
        for (info in mgr.devices) {
            val name = info.properties.getString(MidiDeviceInfo.PROPERTY_NAME) ?: "MIDI"
            arr.put(JSONObject().put("id", info.id).put("name", name)
                .put("inputs", info.inputPortCount).put("outputs", info.outputPortCount))
        }
        return arr.toString()
    }

    fun connect(id: Int) {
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

    /** Junta pedaços de SysEx (F0..F7) e entrega cada mensagem completa ao JS em hexadecimal. */
    private fun feed(d: ByteArray, off: Int, n: Int) {
        for (i in off until off + n) {
            val b = d[i].toInt() and 0xFF
            if (b == 0xF0) acc.reset()
            if (acc.size() > 0 || b == 0xF0) acc.write(b)
            if (b == 0xF7 && acc.size() > 0) {
                val hex = acc.toByteArray().joinToString("") { "%02X".format(it) }
                acc.reset()
                toJs("window.onMidi && window.onMidi('$hex')")
            }
        }
    }

    fun sendHex(hex: String) {
        val clean = hex.replace(" ", "")
        if (clean.length % 2 != 0) return status("Hex inválido")
        val bytes = ByteArray(clean.length / 2) { clean.substring(it * 2, it * 2 + 2).toInt(16).toByte() }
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
        try { outPort?.close(); inPort?.close(); device?.close() } catch (_: Exception) {}
        outPort = null; inPort = null; device = null
    }
}
