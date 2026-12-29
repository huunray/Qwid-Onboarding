/* pdf.js, loaded only when a document is first shown */
import * as pdfjs from "pdfjs-dist";
import PdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?worker";

pdfjs.GlobalWorkerOptions.workerPort = new PdfWorker();

export const openPdf = (data) => pdfjs.getDocument({ data }).promise;
