import { app, BrowserWindow, screen, ipcMain, shell } from 'electron'
import Store from 'electron-store'
import ElectronUpdater from 'electron-updater'
const { autoUpdater } = ElectronUpdater // ivm CommonJS module
import path from 'node:path'
import os from 'node:os'
import {
  registerQuasarRuntime,
  resolveElectronAssetsPath
} from '#q-app/electron/main'

// needed in case process is undefined under Linux
const platform = process.platform || os.platform()

let autoUpdaterDownloaded = false

let mainWindow
let pcoLiveWindow
const displayWindowsNr = []

const config = new Store()

// used for OSC, start socket if used.
let udp
if (config.get('oscEnabled')) createSocketUdp()

// Expose methods to the renderer thread
ipcMain.handle('getConfig', (e, key) => {
  return config.get(key)
})
ipcMain.handle('setConfig', (e, key, val) => {
  config.set(key, val)
})
ipcMain.handle('getAllDisplays', () => {
  return screen.getAllDisplays()
})
ipcMain.handle('showDisplaysNr', (e, show) => {
  // remove existing display numbers
  for (let i = 0; i < displayWindowsNr.length; i++) {
    if (displayWindowsNr[i]) displayWindowsNr[i].close()
  }
  displayWindowsNr.length = 0

  if (show) {
    // show display numbers
    const displays = screen.getAllDisplays()
    for (let i = 0; i < displays.length; i++) {
      displayWindowsNr.push(createWindow(`/showtext/${i + 1}`, displays[i], true, false, 150, 150, false))
      displayWindowsNr[i].setAlwaysOnTop(true)
      displayWindowsNr[i].setSkipTaskbar(true)
    }
    return true
  }

  return false
})
ipcMain.on('closeApp', () => {
  const autoupdateCheck = config.get('autoupdate')
  if (autoupdateCheck === undefined || autoupdateCheck) {
    if (autoUpdaterDownloaded) autoUpdater.quitAndInstall(false, false)
  } else {
    autoUpdater.autoInstallOnAppQuit = false
  }
  mainWindow = null
  app.quit()
})
ipcMain.handle('udp', () => {
  if (!udp) createSocketUdp()
})
ipcMain.handle('oscSend', (e, outAddress, outPort, buffer) => {
  // https://nodejs.org/api/dgram.html#socketsendmsg-offset-length-port-address-callback
  // socket.send(msg[, offset, length][, port][, address][, callback])
  udp.send(buffer, 0, buffer.byteLength, outPort, outAddress)
})

// Needed to use FileSystem API
app.commandLine.appendSwitch('enable-experimental-web-platform-features')

app.whenReady().then(() => {
  registerQuasarRuntime()
  const primaryDisplay = screen.getPrimaryDisplay()

  mainWindow = createWindow('/', primaryDisplay, false)

  if (import.meta.env.QUASAR_DEBUG) {
    // if on DEV or Production with debug enabled
    mainWindow.webContents.openDevTools()
  } else {
    // we're on production; no access to devtools pls
    mainWindow.webContents.on('devtools-opened', () => {
      mainWindow.webContents.closeDevTools()
    })
  }

  mainWindow.on('ready-to-show', () => {
    const autoupdateCheck = config.get('autoupdate')
    if (autoupdateCheck === undefined || autoupdateCheck) autoUpdater.checkForUpdatesAndNotify()
  })

  mainWindow.on('close', (e) => {
    if (mainWindow) {
      e.preventDefault()
      mainWindow.webContents.send('appClose', true)
    }
  })

  // help window, create & hide, prevent closing
  let helpWindow = createWindow('/help', primaryDisplay, true, false, 1000, 800)
  helpWindow.hide()
  helpWindow.on('close', (event) => {
    if (app.quitting) {
      helpWindow = null
    } else {
      event.preventDefault()
      helpWindow.hide()
    }
  })
  // open links external
  helpWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    // options: https://www.electronjs.org/docs/latest/api/browser-window
    switch (true) {
      // pco live
      case (details.url.toLowerCase().startsWith('https://services.planningcenteronline.com/live')): // live
      case (details.url.toLowerCase().startsWith('https://services.planningcenteronline.com/service_types') && details.url.toLowerCase().endsWith('live')): // live
      case (details.frameName === 'pcoLive' && details.url === 'about:blank'):
        pcoLiveWindow.webContents.loadURL(details.url)
        pcoLiveWindow.show()
        return { action: 'deny' }
      // pco login or pco - api
      case (details.url.toLowerCase().startsWith('https://login.planningcenteronline.com')):
      case (details.url.toLowerCase().startsWith('https://api.planningcenteronline.com')):
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            icon: resolveElectronAssetsPath('icons/icon.png'), // Windows and Linux
            title: 'VezyWorship | Planning Center Online',
            autoHideMenuBar: true,
            width: 750,
            height: 750
          }
        }
      case (details.url.toLowerCase().endsWith('/#/help')):
        helpWindow.show()
        return { action: 'deny' }
      default:
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            icon: resolveElectronAssetsPath('icons/icon.png'), // Windows and Linux
            autoHideMenuBar: true
          }
        }
    }
  })

  // Output windows (fullscreen)
  const displays = screen.getAllDisplays()
  const outputDisplays = config.get('displays') || {}

  // displays[i].id === primaryDisplay.id --> Check as equal --> only full screen if not equal
  if (displays[outputDisplays.beamer]) createWindow('/output/beamer', displays[outputDisplays.beamer], false, displays[outputDisplays.beamer].id !== primaryDisplay.id)
  if (displays[outputDisplays.beamerAlpha]) createWindow('/output/beamer/alpha', displays[outputDisplays.beamerAlpha], false, displays[outputDisplays.beamerAlpha].id !== primaryDisplay.id)
  if (displays[outputDisplays.livestream]) createWindow('/output/livestream', displays[outputDisplays.livestream], false, displays[outputDisplays.livestream].id !== primaryDisplay.id)
  if (displays[outputDisplays.livestreamAlpha]) createWindow('/output/livestream/alpha', displays[outputDisplays.livestreamAlpha], false, displays[outputDisplays.livestreamAlpha].id !== primaryDisplay.id)
  if (displays[outputDisplays.stage]) createWindow('/output/stage', displays[outputDisplays.stage], false, displays[outputDisplays.stage].id !== primaryDisplay.id)

  // pcoLive window, create & hide, prevent closing
  if (displays[outputDisplays.pcolive]) {
    pcoLiveWindow = createWindow('about:blank', displays[outputDisplays.pcolive], true, displays[outputDisplays.pcolive].id !== primaryDisplay.id)
  } else {
    pcoLiveWindow = createWindow('about:blank', primaryDisplay, true, false, 960, 540)
    pcoLiveWindow.hide()
  }
  pcoLiveWindow.setBackgroundColor('#000000')
  pcoLiveWindow.on('close', (event) => {
    if (app.quitting) {
      pcoLiveWindow = null
    } else {
      event.preventDefault()
      pcoLiveWindow.hide()
      pcoLiveWindow.webContents.loadURL('about:blank')
    }
  })
})

app.on('window-all-closed', () => {
  if (platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => { app.quitting = true })

function createWindow (url, display, backgroundThrottling = true, fullscreen = false, width = 1344, height = 765, frame = true) {
  if (!display) {
    return // Display not found
  }

  const { x, y } = display.bounds

  const window = new BrowserWindow({
    icon: resolveElectronAssetsPath('icons/icon.png'), // Windows and Linux
    width,
    height,
    frame,
    x: x + 50,
    y: y + 50,
    useContentSize: true,
    webPreferences: {
      contextIsolation: true,
      backgroundThrottling,
      // https://v2.quasar.dev/quasar-cli-vite/developing-electron-apps/electron-preload-script
      preload: path.join(import.meta.dirname, 'electron-preload.cjs')
    }
  })

  window.removeMenu()

  if (fullscreen) {
    window.setFullScreen(true)
    window.setAlwaysOnTop(true)
    window.setSkipTaskbar(true)
  }

  if (url !== 'about:blank') {
    if (import.meta.env.QUASAR_DEV) {
      window.loadURL(import.meta.env.QUASAR_APP_URL + '#' + url)
    } else {
      window.loadFile('index.html', { hash: url })
    }
  } else {
    window.loadURL(url)
  }

  if (import.meta.env.QUASAR_DEBUG) {
    // if on DEV or Production with debug enabled
    window.webContents.openDevTools()
  }

  return window
}

async function createSocketUdp() {
  const dgram = await import("node:dgram")
  udp = dgram.createSocket("udp4")
}

/* New Update Available */
autoUpdater.on('error', (error) => {
  console.error(error)
  mainWindow.webContents.send('autoUpdate', -1, 0, 'Updates controle app fout, probeer het later opnieuw')
})

autoUpdater.on('checking-for-update', () => {
  mainWindow.webContents.send('autoUpdate', 0, 0, 'Controle op app updates...')
})

autoUpdater.on('update-not-available', () => {
  mainWindow.webContents.send('autoUpdate', 1, 0, 'Geen updates beschikbaar')
})

autoUpdater.on('update-available', (info) => {
  mainWindow.webContents.send('autoUpdate', 2, 1, `Update versie ${info.version} beschikbaar`)
})

autoUpdater.on('download-progress', (progressObj) => {
  // const message = (`Download speed: ${(progressObj.bytesPerSecond / 1028576).toFixed(2)} Mb/sec (${(progressObj.transferred / 1028576).toFixed(2)}/${(progressObj.total / 1028576).toFixed(2)} Mb)`)
  mainWindow.webContents.send('autoUpdate', 3, progressObj.percent, 'downloading')
})

autoUpdater.on('update-downloaded', (info) => {
  autoUpdaterDownloaded = true
  mainWindow.webContents.send('autoUpdate', 4, 100, `Versie ${info.version} gedownload, wordt na afsluiten geinstalleerd.`)
})
