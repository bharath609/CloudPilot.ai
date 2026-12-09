const { app, BrowserWindow } = require("electron");
const fs = require("fs");

app.commandLine.appendSwitch("force-device-scale-factor", "1");

const args = process.argv.slice(2);
const htmlPath = args[0];
const pdfPath = args[1];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1100,
    height: 1400,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  await win.loadFile(htmlPath);
  await sleep(1200);
  const pdf = await win.webContents.printToPDF({
    printBackground: true,
    pageSize: "A4",
    margins: { top: 0.45, bottom: 0.55, left: 0.5, right: 0.5 },
    displayHeaderFooter: true,
    headerTemplate:
      '<div style="width:100%;font-size:7px;color:#94a3b8;text-align:center;padding:0 12mm;">CloudPilot AI — Project Report</div>',
    footerTemplate:
      '<div style="width:100%;font-size:7px;color:#94a3b8;text-align:center;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    preferCSSPageSize: false,
  });
  fs.writeFileSync(pdfPath, pdf);
  console.log(`Wrote ${pdfPath} (${pdf.length.toLocaleString()} bytes)`);
  app.quit();
});
