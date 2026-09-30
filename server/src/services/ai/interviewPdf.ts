import { Worker } from 'worker_threads';
import { pathToFileURL } from 'url';
import { createHash } from 'crypto';

export const MAX_PDF_BYTES = 20 * 1024 * 1024;
// No files or application imports in the worker. Termination releases the document
// on success, malformed input, resource exhaustion, disconnect, and timeout.
export async function extractInterviewPdf(bytes: Buffer, sourceDocument: string, signal?: AbortSignal): Promise<any> {
  if (bytes.length > MAX_PDF_BYTES) throw Object.assign(new Error('PDF exceeds 20 MB.'), { status: 413 });
  if (bytes.subarray(0, 5).toString() !== '%PDF-') throw Object.assign(new Error('Unsupported file. Upload a text-based PDF.'), { status: 400 });
  const sourceVersion = createHash('sha256').update(bytes).digest('hex');
  const moduleUrl = pathToFileURL(require.resolve('pdfjs-dist/legacy/build/pdf.mjs')).href;
  return new Promise((resolve, reject) => {
    const worker = new Worker(`
      const { parentPort, workerData } = require('worker_threads');
      (async () => {
        let task;
        try {
          const { getDocument } = await import(workerData.moduleUrl);
          task = getDocument({data: workerData.bytes, isEvalSupported:false, disableFontFace:true, useSystemFonts:false, useWorkerFetch:false, stopAtErrors:true, verbosity:0});
          const doc = await task.promise;
          if (await doc.getPermissions() !== null) throw new Error('ENCRYPTED');
          if (doc.numPages > 100) throw new Error('PAGES');
          const pages = []; let total = 0;
          for (let page = 1; page <= doc.numPages; page++) {
            const p = await doc.getPage(page); const content = await p.getTextContent();
            let text = '', lastY;
            for (const item of content.items) if (typeof item.str === 'string') {
              const y = item.transform?.[5];
              if (lastY !== undefined && y !== lastY) text += '\\n';
              text += item.str + (item.hasEOL ? '\\n' : ' '); lastY = y;
            }
            total += text.length; if (total > 1000000) throw new Error('TEXT');
            pages.push({page, text: text.trim()}); p.cleanup();
          }
          if (!pages.some(p => p.text.length > 30)) throw new Error('SCANNED');
          parentPort.postMessage({pages});
        } catch (e) { parentPort.postMessage({error: e.name === 'PasswordException' ? 'ENCRYPTED' : ['PAGES','TEXT','SCANNED','ENCRYPTED'].includes(e.message) ? e.message : 'INVALID'}); }
        finally { if(task) await task.destroy().catch(()=>{}); }
      })();`, { eval: true, workerData: { bytes: new Uint8Array(bytes), moduleUrl }, resourceLimits: { maxOldGenerationSizeMb: 128 }, stdout: true, stderr: true });
    worker.stdout?.resume(); worker.stderr?.resume();
    let done = false;
    const finish = (error?: string, value?: any) => {
      if (done) return; done = true; clearTimeout(timer); signal?.removeEventListener('abort', abort);
      void worker.terminate();
      if (error) reject(Object.assign(new Error(error), { status: 422 })); else resolve(value);
    };
    const abort = () => finish('PDF import cancelled.');
    const timer = setTimeout(() => finish('PDF extraction timed out. Split or simplify this document.'), 30000);
    signal?.addEventListener('abort', abort, { once: true });
    if (signal?.aborted) abort();
    worker.on('error', () => finish('PDF is unsupported, encrypted, or exceeded extraction resources.'));
    worker.on('exit', () => { if (!done) finish('PDF extraction stopped. Try a smaller text-based document.'); });
    worker.on('message', result => {
      const messages: Record<string, string> = { ENCRYPTED: 'Encrypted PDFs are unsupported. Upload an unencrypted copy.', PAGES: 'PDF exceeds 100 pages.', TEXT: 'Extracted text exceeds the import limit. Split the document.', SCANNED: 'Scanned or empty PDF: no usable text found. OCR is not supported.', INVALID: 'Malformed or unsupported PDF. Export a text-based PDF and retry.' };
      if (result.error) return finish(messages[result.error]);
      const questions: any[] = [], warnings: string[] = [];
      for (const p of result.pages) {
        if (p.text.length <= 30) warnings.push(`Page ${p.page}: little or no text; check for scanned content.`);
        const parts = p.text.split(/(?:^|\n)\s*(?:Question|Q)\s*[:.]\s*/i);
        if (parts[0]?.trim()) warnings.push(`Page ${p.page}: unassigned text; review the extracted page.`);
        for (const part of parts.slice(1)) {
          const match = part.match(/^([\s\S]*?)(?:\n\s*(?:Answer|A)\s*[:.]\s*([\s\S]*))?$/i)!;
          questions.push({ questionId: '', version: sourceVersion.slice(0,12), moduleId: '', topic: '', difficulty: '', question: match[1].trim(), referenceAnswer: (match[2] || '').trim(), requiredPoints: [], optionalPoints: [], misconceptions: [], estimatedSeconds: 120, sourceDocument, sourceVersion, page: String(p.page) });
        }
      }
      if (!questions.length) warnings.push('No Q:/A: pairs found. Add drafts manually using the extracted pages.');
      if (questions.length > 200) return finish('More than 200 questions extracted. Split the document.');
      finish(undefined, { sourceDocument, sourceVersion, reviewRequired: true, pages: result.pages, questions, warnings });
    });
  });
}
