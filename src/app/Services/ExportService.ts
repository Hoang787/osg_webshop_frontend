


import { Injectable } from '@angular/core';

export interface ExportColumn<T> {
    key: keyof T & string;
    header: string;
}


@Injectable({ providedIn: 'root' })
export class ExportService {


    exportToCsv<T>(data: T[], columns: ExportColumn<T>[], fileName = 'export'): void {
        const escape = (value: unknown): string => {
            const str = value == null ? '' : String(value);
            // Quote if the value contains a comma, quote, or newline
            return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
        };

        const header = columns.map(c => escape(c.header)).join(',');
        const rows = data.map(row => columns.map(c => escape(row[c.key])).join(','));

        // BOM (\uFEFF) makes Excel read UTF-8 characters correctly
        const csv = '\uFEFF' + [header, ...rows].join('\r\n');
        this.exportFile(csv, `${fileName}.csv`, 'text/csv;charset=utf-8;');
    }


    exportToXls<T>(data: T[], columns: ExportColumn<T>[], fileName = 'export', sheetName = 'Sheet1'): void {
        const cell = (value: unknown): string => {
            if (value == null) return '<Cell><Data ss:Type="String"></Data></Cell>';
            const isNumber = typeof value === 'number' && isFinite(value);
            return `<Cell><Data ss:Type="${isNumber ? 'Number' : 'String'}">${this.escapeXml(String(value))}</Data></Cell>`;
        };

        const headerRow = `<Row>${columns
            .map(c => `<Cell ss:StyleID="header"><Data ss:Type="String">${this.escapeXml(c.header)}</Data></Cell>`)
            .join('')}</Row>`;

        const bodyRows = data
            .map(row => `<Row>${columns.map(c => cell(row[c.key])).join('')}</Row>`)
            .join('');

        const xls = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
          xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="header"><Font ss:Bold="1"/></Style>
  </Styles>
  <Worksheet ss:Name="${this.escapeXml(sheetName)}">
    <Table>${headerRow}${bodyRows}</Table>
  </Worksheet>
</Workbook>`;

        this.exportFile(xls, `${fileName}.xls`, 'application/vnd.ms-excel');
    }



    exportToXml<T>(data: T[], columns: ExportColumn<T>[], fileName = 'export', rootName = 'rows', rowName = 'row'): void {
        const tag = (name: string) => name.replace(/[^a-zA-Z0-9_\-.]/g, '_').replace(/^[^a-zA-Z_]/, '_$&');

        const rows = data
            .map(row => {
                const fields = columns
                    .map(c => `    <${tag(c.key)}>${this.escapeXml(String(row[c.key] ?? ''))}</${tag(c.key)}>`)
                    .join('\n');
                return `  <${rowName}>\n${fields}\n  </${rowName}>`;
            })
            .join('\n');

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<${rootName}>\n${rows}\n</${rootName}>`;
        this.exportFile(xml, `${fileName}.xml`, 'application/xml;charset=utf-8;');
    }


    private escapeXml(value: string): string {
        return value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }


    private exportFile(content: string, fileName: string, mimeType: string): void {

        const blob = new Blob([content], {type: mimeType});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
    }

}
