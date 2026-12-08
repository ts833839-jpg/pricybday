const escapeHtml = (value: string): string =>
    value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character] || character);

export const openPrintableLetter = (
    title: string,
    letter: string,
    senderName: string
): boolean => {
    if (typeof window === "undefined" || !letter.trim()) {
        return false;
    }

    const printWindow = window.open("", "_blank", "width=800,height=1000");
    if (!printWindow) {
        return false;
    }

    const safeTitle = escapeHtml(title);
    const paragraphs = letter
        .trim()
        .split(/\n{2,}/)
        .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
        .join("");
    const signature = senderName.trim()
        ? `<p class="signature">— ${escapeHtml(senderName.trim())}</p>`
        : "";

    printWindow.document.open();
    printWindow.document.write(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${safeTitle}</title>
    <style>
      @page { size: A4; margin: 22mm; }
      body {
        color: #2b1b17;
        background: #faf3e3;
        font-family: Georgia, "Times New Roman", serif;
        font-size: 15pt;
        line-height: 1.8;
        margin: 0 auto;
        max-width: 700px;
        padding: 32px;
      }
      h1 { color: #74304b; font-size: 24pt; margin: 0 0 28px; }
      p { margin: 0 0 18px; white-space: normal; }
      .signature { margin-top: 28px; text-align: right; }
      @media screen {
        body { box-shadow: 0 8px 40px #0002; margin: 24px auto; min-height: 90vh; }
      }
      @media print {
        body { background: white; padding: 0; }
      }
    </style>
  </head>
  <body>
    <main>
      <h1>${safeTitle}</h1>
      ${paragraphs}
      ${signature}
    </main>
  </body>
</html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.setTimeout(() => printWindow.print(), 300);
    return true;
};
