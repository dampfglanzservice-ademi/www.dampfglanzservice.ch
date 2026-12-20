/* The download and print layouts read the same completed quote. */
(function (root) {
  'use strict';
  const COLOR = {
    ink: '#20262d', muted: '#535e6b', red: '#ce1727', pale: '#f1f2f3',
    line: '#d7dade', white: '#ffffff'
  };
  const LEFT = 17, RIGHT = 193, WIDTH = RIGHT - LEFT;
  const safeText = (value) => String(value || '').normalize('NFC').replace(/[\u00a0\u202f]/g, ' ').replace(/−/g, '-');
  const printable = /^[\x20-\x7e\xa0-\xff\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac]*$/u;

  function needsQuoteFont(quote) {
    return Object.values(quote).flat(Infinity).some(value => !printable.test(safeText(value)));
  }

  function buildPdf(Pdf, quote, logo, quoteFont) {
    const doc = new Pdf({ format: 'a4', unit: 'mm', compress: true });
    if (quoteFont) {
      doc.addFileToVFS('DejaVuSans.ttf', quoteFont);
      doc.addFont('DejaVuSans.ttf', 'QuoteUnicode', 'normal', 'Identity-H');
    }
    doc.setProperties({ title: 'Onlineofferte – ' + quote.title, author: 'Dampfglanzservice Ademi', subject: 'Unverbindliche Onlineofferte' });
    let y = 0;
    function textStyle(size, bold, color) {
      doc.setFont(quoteFont && !bold ? 'QuoteUnicode' : 'helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.setTextColor(color);
    }
    function text(value, x, baseline, options) {
      const valueForPdf = safeText(value);
      if (!printable.test(valueForPdf)) {
        const font = doc.getFont().metadata;
        const supported = Array.from(valueForPdf).every(character =>
          font.characterToGlyph?.(character.codePointAt(0)) > 0);
        if (!supported) throw new Error('Unsupported PDF characters');
      }
      doc.text(valueForPdf, x, baseline, options);
    }
    function lines(value, width) { return doc.splitTextToSize(safeText(value), width); }
    function horizontal(x1, x2, baseline, color, width) {
      doc.setDrawColor(color);
      doc.setLineWidth(width);
      doc.line(x1, baseline, x2, baseline);
    }
    function panel(x, top, width, height, color) {
      doc.setFillColor(color);
      doc.roundedRect(x, top, width, height, 2, 2, 'F');
    }
    function header() {
      doc.addImage(logo, 'PNG', LEFT - 3, 7, 43, 43, 'dgs-brand');
      textStyle(17, true, COLOR.ink);
      text('DAMPFGLANZSERVICE ADEMI', 66, 20);
      textStyle(10.5, false, COLOR.muted);
      text('Reinigung mit persönlichem Service', 66, 28);
      textStyle(9.5, false, COLOR.ink);
      text('Ferki Ademi | 076 502 49 98', 66, 35);
      text('info@dampfglanzservice-ademi.ch', 66, 40);
      textStyle(8.5, false, COLOR.muted);
      text('UID CHE-199.157.071', 66, 45);
      horizontal(0, 210, 53, COLOR.red, 1.15);
      y = 64;
    }
    function reserve(height) {
      if (y + height <= 273) return;
      doc.addPage();
      header();
    }
    function band(title) {
      panel(LEFT, y, WIDTH, 8, COLOR.ink);
      textStyle(9, true, COLOR.white);
      text(title, LEFT + 4, y + 5.4);
      y += 12;
    }
    function paragraph(value, { size = 10, bold = false, color = COLOR.muted, x = LEFT + 4, width = WIDTH - 8, leading = 4.6 } = {}) {
      if (!value) return;
      textStyle(size, bold, color);
      for (const line of lines(value, width)) {
        reserve(leading);
        textStyle(size, bold, color);
        text(line, x, y);
        y += leading;
      }
    }

    header();
    textStyle(9.4, true, COLOR.red);
    text('UNVERBINDLICHE ONLINEOFFERTE', LEFT, y);
    textStyle(9, false, COLOR.muted);
    text(quote.date, RIGHT, y, { align: 'right' });
    y += 10;
    paragraph(quote.title, { size: 22, bold: true, color: COLOR.ink, x: LEFT, width: WIDTH, leading: 8.5 });
    paragraph(quote.package, { size: 11, x: LEFT, width: WIDTH, leading: 5.2 });
    y += 2;

    const customerRows = [
      quote.name && ['Kundin / Kunde', quote.name],
      [quote.placeLabel || 'Einsatzort', quote.place],
      quote.measures && ['Ihre Angaben', quote.measures]
    ].filter(Boolean);
    textStyle(9.5, false, COLOR.ink);
    const customerValues = customerRows.map(([label, value]) => [label, lines(value, WIDTH - 43)]);
    const customerHeight = 7 + customerValues.reduce((sum, [, value]) => sum + value.length * 4.8, 0);
    reserve(customerHeight);
    panel(LEFT, y, WIDTH, customerHeight, COLOR.pale);
    y += 6;
    for (const [label, value] of customerValues) {
      textStyle(9, true, COLOR.ink);
      text(label, LEFT + 4, y);
      for (const line of value) {
        textStyle(9.5, false, COLOR.ink);
        text(line, LEFT + 38, y);
        y += 4.8;
      }
    }
    y += 7;
    reserve(16);
    band('VORGESEHENER REINIGUNGSUMFANG');
    paragraph(quote.scope);
    if (quote.delivery) {
      y += 2;
      paragraph(quote.delivery, { bold: true, color: COLOR.ink });
    }
    y += 2;

    reserve(13);
    textStyle(9, true, COLOR.ink);
    text('Preisposition', LEFT + 3, y);
    text('Betrag', RIGHT - 3, y, { align: 'right' });
    horizontal(LEFT, RIGHT, y + 2, COLOR.line, 0.25);
    y += 7;
    for (const [label, value] of quote.items) {
      textStyle(9.5, false, COLOR.ink);
      const parts = lines(label, WIDTH - 39);
      reserve(parts.length * 4.5 + 2.5);
      textStyle(9.5, false, COLOR.ink);
      text(value, RIGHT - 3, y, { align: 'right' });
      for (const part of parts) {
        text(part, LEFT + 3, y);
        y += 4.5;
      }
      horizontal(LEFT, RIGHT, y - 2.5, COLOR.line, 0.2);
      y += 2;
    }
    y += 2;
    reserve(22);
    panel(LEFT, y, WIDTH, 19, COLOR.pale);
    textStyle(9, true, COLOR.ink);
    text('BERECHNETER GESAMTPREIS', LEFT + 4, y + 7);
    textStyle(8.5, false, COLOR.muted);
    text(quote.vat, LEFT + 4, y + 13);
    textStyle(23, true, COLOR.red);
    text(quote.total, RIGHT - 4, y + 12.8, { align: 'right' });
    y += 26;
    reserve(17);
    paragraph('So geht es weiter', { x: LEFT, bold: true, color: COLOR.ink });
    paragraph(quote.next, { x: LEFT, width: WIDTH, size: 9.4 });

    const pages = doc.getNumberOfPages();
    for (let index = 1; index <= pages; index++) {
      doc.setPage(index);
      horizontal(LEFT, RIGHT, 282, COLOR.line, 0.3);
      textStyle(8.4, true, COLOR.ink);
      text('www.dampfglanzservice-ademi.ch', LEFT, 287);
      textStyle(8.4, false, COLOR.muted);
      text('Onlineofferte | Seite ' + index + ' / ' + pages, RIGHT, 287, { align: 'right' });
    }
    return doc;
  }

  if (typeof module === 'object' && module.exports) module.exports = { buildPdf, needsQuoteFont };
  if (typeof document !== 'object') return;
  const button = document.getElementById('download-quote-pdf');
  const section = document.getElementById('print-summary');
  const status = document.getElementById('quote-pdf-status');
  const link = document.getElementById('quote-pdf-download');
  if (!button || !section || !status || !link) return;

  let pdfLibrary, quoteFontRequest, previousUrl;
  function getLibrary() {
    if (root.jspdf?.jsPDF) return Promise.resolve(root.jspdf.jsPDF);
    if (!pdfLibrary) {
      pdfLibrary = new Promise((resolve, reject) => {
        const asset = document.createElement('script');
        asset.src = '/assets/vendor/jspdf-4.2.1.umd.min.js';
        asset.onload = () => root.jspdf?.jsPDF ? resolve(root.jspdf.jsPDF) : reject(new Error('PDF library not available'));
        asset.onerror = () => { asset.remove(); reject(new Error('PDF library could not load')); };
        document.head.append(asset);
      }).catch((error) => { pdfLibrary = undefined; throw error; });
    }
    return pdfLibrary;
  }
  function getQuoteFont() {
    if (!quoteFontRequest) {
      quoteFontRequest = fetch('/assets/vendor/DejaVuSans.ttf').then(response => {
        if (!response.ok) throw new Error('PDF font could not load');
        return response.blob();
      }).then(blob => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      })).catch(error => { quoteFontRequest = undefined; throw error; });
    }
    return quoteFontRequest;
  }
  async function getLogo() {
    const image = section.querySelector('.pdf-brand img');
    if (!image.complete || !image.naturalWidth) await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
    return canvas.toDataURL('image/png');
  }
  function readQuote() {
    const get = (part) => {
      const element = document.getElementById('pdf-quote-' + part);
      return element.hidden ? '' : element.textContent.trim();
    };
    return {
      title: get('title'), date: get('date'), package: get('package'), name: get('name'),
      placeLabel: get('place-label'), place: get('place'), measures: get('measures'),
      scope: get('scope'), delivery: get('delivery'), total: get('total'), vat: get('vat'),
      items: Array.from(document.querySelectorAll('#pdf-quote-items tr'), row =>
        Array.from(row.cells, cell => cell.textContent.trim())),
      next: section.querySelector('.pdf-next p').textContent.trim()
    };
  }

  button.addEventListener('click', async () => {
    if (section.dataset.ready !== 'true') return;
    // Capture the quote at the moment the customer asks for the PDF.
    const quote = readQuote();
    button.disabled = true;
    link.hidden = true;
    status.textContent = 'PDF wird erstellt …';
    try {
      const [Pdf, logo, quoteFont] = await Promise.all([getLibrary(), getLogo(), needsQuoteFont(quote) ? getQuoteFont() : null]);
      if (section.dataset.ready !== 'true' || JSON.stringify(quote) !== JSON.stringify(readQuote())) {
        status.textContent = 'Die Offerte wurde geändert. Bitte speichern Sie die aktuelle PDF nochmals.';
        return;
      }
      const blob = buildPdf(Pdf, quote, logo, quoteFont).output('blob');
      if (previousUrl) URL.revokeObjectURL(previousUrl);
      previousUrl = URL.createObjectURL(blob);
      link.href = previousUrl;
      const serviceSlug = quote.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
      link.download = 'Onlineofferte-' + (serviceSlug || 'Dampfglanzservice') + '.pdf';
      status.textContent = '';
      link.hidden = false;
      link.click();
    } catch {
      status.textContent = 'Direkter Download nicht verfügbar. Über «Drucken» können Sie die Offerte als PDF speichern.';
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById('quote-form').addEventListener('input', () => {
    link.hidden = true;
    if (!button.disabled) status.textContent = '';
  });
  root.addEventListener('pagehide', () => {
    if (previousUrl) URL.revokeObjectURL(previousUrl);
  });
})(typeof window === 'undefined' ? globalThis : window);
