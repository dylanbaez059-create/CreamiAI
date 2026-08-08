const { app, BrowserWindow, shell, session } = require("electron");
const { createServer } = require("node:http");
const { createReadStream, promises: fs } = require("node:fs");
const path = require("node:path");

const WEB_ROOT = path.resolve(__dirname, "dist");
const APP_ID = "app.creamiai.windows";
const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2"
};

let server;
let localOrigin;

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

app.setAppUserModelId(APP_ID);

app.on("second-instance", () => {
  const window = BrowserWindow.getAllWindows()[0];
  if (window) {
    if (window.isMinimized()) window.restore();
    window.focus();
  }
});

app.whenReady().then(async () => {
  const started = await startStaticServer();
  server = started.server;
  localOrigin = started.origin;
  configurePermissions(localOrigin);
  createWindow(localOrigin);
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0 && localOrigin) createWindow(localOrigin);
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
  server?.close();
});

function createWindow(origin) {
  const window = new BrowserWindow({
    title: "CreamiAI",
    width: 1320,
    height: 860,
    minWidth: 880,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: "#F8FAF6",
    icon: path.join(process.resourcesPath, "icon.png"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: true
    }
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: "deny" };
  });

  window.webContents.on("will-navigate", (event, url) => {
    if (url.startsWith(origin)) return;
    event.preventDefault();
    openExternal(url);
  });

  window.once("ready-to-show", () => window.show());
  window.loadURL(origin).catch(() => {
    window.show();
    window.webContents.executeJavaScript("document.body.innerText = 'CreamiAI could not load its local application files. Reinstall the app and try again.'");
  });
}

function configurePermissions(origin) {
  const allowedOrigin = new URL(origin).origin;
  session.defaultSession.setPermissionCheckHandler((_webContents, permission, requestingOrigin, details) => {
    return permission === "media" && requestingOrigin === allowedOrigin && !details?.mediaType?.includes("audio");
  });
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const requestingOrigin = new URL(webContents.getURL()).origin;
    const videoOnly = !details?.mediaTypes || (details.mediaTypes.includes("video") && !details.mediaTypes.includes("audio"));
    callback(permission === "media" && requestingOrigin === allowedOrigin && videoOnly);
  });
}

function openExternal(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "mailto:") shell.openExternal(url.toString());
  } catch {
    // Ignore malformed or untrusted navigation requests.
  }
}

async function startStaticServer() {
  await fs.access(path.join(WEB_ROOT, "index.html"));
  const localServer = createServer(async (request, response) => {
    try {
      const requestUrl = new URL(request.url || "/", "http://127.0.0.1");
      const relative = decodeURIComponent(requestUrl.pathname).replace(/^[/\\]+/, "");
      let filePath = path.resolve(WEB_ROOT, relative || "index.html");
      if (filePath !== WEB_ROOT && !filePath.startsWith(`${WEB_ROOT}${path.sep}`)) {
        respond(response, 403, "text/plain; charset=utf-8", "Forbidden");
        return;
      }

      let stat = await fs.stat(filePath).catch(() => null);
      if (stat?.isDirectory()) {
        filePath = path.join(filePath, "index.html");
        stat = await fs.stat(filePath).catch(() => null);
      }
      if (!stat?.isFile() && !path.extname(relative)) {
        filePath = path.join(WEB_ROOT, "index.html");
        stat = await fs.stat(filePath).catch(() => null);
      }
      if (!stat?.isFile()) {
        respond(response, 404, "text/plain; charset=utf-8", "Not found");
        return;
      }

      const extension = path.extname(filePath).toLowerCase();
      const immutable = relative.includes("_expo/static/") || /[.-][a-f0-9]{8,}\./i.test(relative);
      response.writeHead(200, {
        "Content-Type": MIME_TYPES[extension] || "application/octet-stream",
        "Content-Length": stat.size,
        "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
        "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob: https:; media-src 'self' blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https: http://127.0.0.1:* http://localhost:*; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'"
      });
      if (request.method === "HEAD") response.end();
      else createReadStream(filePath).pipe(response);
    } catch {
      respond(response, 400, "text/plain; charset=utf-8", "Bad request");
    }
  });

  await new Promise((resolve, reject) => {
    localServer.once("error", reject);
    localServer.listen(0, "127.0.0.1", resolve);
  });
  const address = localServer.address();
  if (!address || typeof address === "string") throw new Error("CreamiAI local server failed to bind");
  return { server: localServer, origin: `http://127.0.0.1:${address.port}` };
}

function respond(response, status, type, body) {
  response.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  response.end(body);
}
