import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { bin, install, Tunnel } from 'cloudflared'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const PORT = 5173

function getLocalLanIps() {
  const nets = os.networkInterfaces()
  const ips = []
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] ?? []) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.')) {
        ips.push(net.address)
      }
    }
  }
  return ips
}

async function main() {
  if (!fs.existsSync(bin)) {
    console.log('⏳ Đang tải công cụ tạo đường hầm Cloudflare lần đầu...')
    await install(bin)
  }

  console.log('🚀 Đang khởi động máy chủ cục bộ ForumFlash Study...')
  const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js')
  const viteProc = spawn(process.execPath, [viteBin, '--host', '0.0.0.0', '--port', String(PORT)], {
    cwd: rootDir,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  await new Promise((resolve) => {
    let resolved = false
    const onData = (chunk) => {
      const text = chunk.toString()
      if (!resolved && (text.includes('Local:') || text.includes(String(PORT)))) {
        resolved = true
        resolve()
      }
    }
    viteProc.stdout.on('data', onData)
    setTimeout(() => {
      if (!resolved) {
        resolved = true
        resolve()
      }
    }, 3000)
  })

  console.log('🌐 Đang mở đường link Website công khai tạm thời từ máy của bạn...')
  const tunnel = Tunnel.quick(`http://127.0.0.1:${PORT}`)

  const lanIps = getLocalLanIps()

  tunnel.once('url', (publicUrl) => {
    console.log('\n====================================================================')
    console.log('  ✅ FORUMFLASH STUDY ĐÃ ONLINE TỪ MÁY TÍNH CỦA BẠN!')
    console.log('====================================================================')
    console.log(`  💻 Mở trên máy này:          http://localhost:${PORT}/`)
    for (const ip of lanIps) {
      console.log(`  📶 Cùng mạng Wi-Fi (LAN):    http://${ip}:${PORT}/`)
    }
    console.log(`  🌍 Link Internet công khai:  ${publicUrl}`)
    console.log('--------------------------------------------------------------------')
    console.log('  💡 Gửi link https://...trycloudflare.com ở trên cho bạn bè hoặc')
    console.log('     mở bằng 4G/5G trên điện thoại ở bất cứ đâu!')
    console.log('  🔒 Khi bạn ĐÓNG CỬA SỔ NÀY hoặc TẮT MÁY TÍNH, website sẽ tự tắt.')
    console.log('====================================================================\n')
  })

  tunnel.on('error', (err) => {
    console.error('⚠️ Lỗi kết nối đường hầm:', err.message)
  })

  const cleanup = () => {
    console.log('\n🛑 Đang đóng website và ngắt kết nối Internet...')
    try {
      tunnel.stop()
    } catch {
      // ignore
    }
    try {
      viteProc.kill()
    } catch {
      // ignore
    }
    process.exit(0)
  }

  process.on('SIGINT', cleanup)
  process.on('SIGTERM', cleanup)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
