declare module "pdf-parse" {
  interface PDFInfo {
    Title?: string;
  }
  interface PDFData {
    text: string;
    info?: PDFInfo;
  }
  function pdfParse(buffer: Buffer): Promise<PDFData>;
  export default pdfParse;
}

declare module "html2pdf.js" {
  interface Html2PdfOptions {
    margin?: number;
    filename?: string;
    html2canvas?: { scale?: number };
    jsPDF?: { unit?: string; format?: string };
  }
  interface Html2PdfInstance {
    set(options: Html2PdfOptions): Html2PdfInstance;
    from(element: HTMLElement): Html2PdfInstance;
    save(): Promise<void>;
  }
  function html2pdf(): Html2PdfInstance;
  export default html2pdf;
}
