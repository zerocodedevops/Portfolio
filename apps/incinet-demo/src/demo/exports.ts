import type { Incident } from '../types';

export async function incidentWorkbook(incidents: Incident[]) {
  const { Workbook } = await import('exceljs');
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('Incidencias demo');
  sheet.addRow(['Código', 'Edificio', 'Síntoma', 'Estado', 'Prioridad', 'Fecha']);
  for (const i of incidents) sheet.addRow([i.code, i.building?.name, i.symptomText, i.status, i.severity, i.affectedAt]);
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export async function incidentPdf(title: string, incidents: Incident[]) {
  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
    import('pdfmake/build/pdfmake.js'),
    import('pdfmake/build/vfs_fonts.js'),
  ]);
  pdfMake.addVirtualFileSystem(fonts);
  const content = [
    { text: title, fontSize: 20, bold: true },
    ...incidents.flatMap((i) => [
      { text: [i.code, i.building?.name, i.status].filter(Boolean).join(' · '), bold: true, margin: [0, 12, 0, 4] },
      { text: i.symptomText },
      ...(i.rootCause ? [{ text: 'Causa: ' + i.rootCause }] : []),
      ...(i.actions ?? []).map((action) => ({ text: action.text })),
    ]),
  ];
  return new Promise<Blob>((resolve) => pdfMake.createPdf({ content }).getBlob(resolve));
}
