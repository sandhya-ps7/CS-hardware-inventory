const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");

exports.assetPdf = (asset, components, res) => {
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=${asset.assetTag}-report.pdf`);
  doc.pipe(res);

  doc.fontSize(20).text("CS Department - Hardware Report", { align: "center" }).moveDown();
  doc.fontSize(12);
  const rows = [
    ["Asset Tag", asset.assetTag], ["Type", asset.type], ["Brand", asset.brand],
    ["Model", asset.model], ["Serial No", asset.serialNo], ["Status", asset.status],
    ["Lab", asset.lab?.name], ["Purchase Date", asset.purchaseDate?.toDateString()],
    ["Warranty Expiry", asset.warrantyExpiry?.toDateString()],
  ];
  rows.forEach(([k, v]) => doc.text(`${k}: ${v || "-"}`));

  if (asset.specs?.cpu || asset.specs?.ram) {
    doc.moveDown().fontSize(14).text("Specs").fontSize(12);
    doc.text(`CPU: ${asset.specs.cpu || "-"}`);
    doc.text(`RAM: ${asset.specs.ram || "-"}`);
    doc.text(`Storage: ${asset.specs.storage || "-"}`);
    doc.text(`OS: ${asset.specs.os || "-"}`);
  }

  if (components.length) {
    doc.moveDown().fontSize(14).text("Attached Components").fontSize(12);
    components.forEach((c) => doc.text(`- ${c.assetTag} | ${c.type} | ${c.brand || ""} ${c.model || ""} | ${c.status}`));
  }
  doc.end();
};

exports.inventoryExcel = async (assets, res) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Inventory");
  ws.columns = [
    { header: "Asset Tag", key: "assetTag", width: 16 }, { header: "Type", key: "type", width: 12 },
    { header: "Brand", key: "brand", width: 14 }, { header: "Model", key: "model", width: 18 },
    { header: "Serial No", key: "serialNo", width: 18 }, { header: "Lab", key: "lab", width: 16 },
    { header: "Status", key: "status", width: 14 }, { header: "Warranty Expiry", key: "warrantyExpiry", width: 16 },
  ];
  assets.forEach((a) => ws.addRow({ ...a.toObject(), lab: a.lab?.name }));
  ws.getRow(1).font = { bold: true };

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", "attachment; filename=inventory.xlsx");
  await wb.xlsx.write(res);
  res.end();
};