const loadPdfDeps = async () => {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable')
  ]);
  return { jsPDF, autoTable };
};

// Helper to convert image URL to base64
export const getBase64ImageFromUrl = async (imageUrl: string) => {
  try {
    const res = await fetch(imageUrl);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/jpeg', 0.95));
          } else {
            resolve(reader.result);
          }
        };
        img.onerror = () => resolve(reader.result);
        img.src = reader.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (err) {
    console.error('Error fetching image:', err);
    return null;
  }
};

export const generateReceiptPDF = async (project: any, advanceAmount: number) => {
  const { jsPDF, autoTable } = await loadPdfDeps();
  const doc = new jsPDF();
  
  const logoBase64 = await getBase64ImageFromUrl('/logo.png');
  if (logoBase64) {
    doc.addImage(logoBase64 as string, 'JPEG', 15, 10, 45, 18);
  }

  // Header
  doc.setFontSize(22);
  doc.setTextColor(179, 139, 54); // #B38B36 (Gold)
  doc.text('UNNATI ARTS', logoBase64 ? 120 : 105, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Fine Stone Craftsmanship', logoBase64 ? 120 : 105, 26, { align: 'center' });
  
  doc.setLineWidth(0.5);
  doc.line(20, 30, 190, 30);

  // Title
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('ADVANCE PAYMENT RECEIPT', 105, 45, { align: 'center' });
  
  // Details
  doc.setFontSize(12);
  doc.text('Receipt Date: ' + new Date().toLocaleDateString('en-GB'), 20, 60);
  doc.text('Project ID: ' + project.projectId, 140, 60);
  
  doc.text('Received From: ' + (project.clientName || 'N/A'), 20, 70);
  doc.text('Contact: ' + (project.clientContact || 'N/A'), 20, 80);

  // Table
  autoTable(doc, {
    startY: 95,
    head: [['Description', 'Amount']],
    body: [
      ['Advance payment for Project: ' + project.name, 'Rs. ' + advanceAmount.toLocaleString('en-IN')]
    ],
    theme: 'grid',
    headStyles: { fillColor: [26, 28, 41] }, // Dark header
    styles: { fontSize: 11, cellPadding: 5 }
  });

  // Footer
  const finalY = (doc as any).lastAutoTable.finalY + 30;
  doc.text('Authorized Signatory', 140, finalY);
  doc.setLineWidth(0.5);
  doc.line(140, finalY + 2, 185, finalY + 2);
  
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text('This is an auto-generated receipt.', 105, 280, { align: 'center' });

  // Download
  doc.save('Receipt_' + project.projectId + '.pdf');
};

export const generateWorkOrderPDF = async (project: any, advanceAmount: number) => {
  const { jsPDF, autoTable } = await loadPdfDeps();
  const doc = new jsPDF();
  
  const logoBase64 = await getBase64ImageFromUrl('/logo.png');
  if (logoBase64) {
    doc.addImage(logoBase64 as string, 'JPEG', 15, 10, 45, 18);
  }

  doc.setFontSize(22);
  doc.setTextColor(179, 139, 54);
  doc.text('UNNATI ARTS - WORK ORDER', logoBase64 ? 125 : 105, 20, { align: 'center' });
  
  doc.setLineWidth(0.5);
  doc.line(20, 30, 190, 30);

  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text('Date Issued: ' + new Date().toLocaleDateString('en-GB'), 20, 45);
  doc.text('Work Order Ref: WO-' + project.projectId.replace('PRJ-', ''), 140, 45);

  doc.text('Client Name: ' + (project.clientName || 'N/A'), 20, 60);
  doc.text('Project Name: ' + project.name, 20, 70);
  doc.text('Advance Received: Rs. ' + advanceAmount.toLocaleString('en-IN'), 20, 80);

  autoTable(doc, {
    startY: 95,
    head: [['Task', 'Status']],
    body: [
      ['Shop Drawings & Design Approval', 'Completed'],
      ['Material Procurement', 'Pending'],
      ['Production & Carving', 'Pending'],
      ['QA & Dispatch', 'Pending']
    ],
    theme: 'striped',
    headStyles: { fillColor: [179, 139, 54] },
  });

  doc.text('Production Manager', 140, (doc as any).lastAutoTable.finalY + 40);
  doc.line(140, (doc as any).lastAutoTable.finalY + 42, 185, (doc as any).lastAutoTable.finalY + 42);

  doc.save('WorkOrder_' + project.projectId + '.pdf');
};

export const generateQuotationPDF = async (project: any, products: any[], quoteDetails: any, globalCosts?: any, terms?: string[], gstPercent: number = 0) => {
  const { jsPDF, autoTable } = await loadPdfDeps();
  const doc = new jsPDF();
  
  // Pre-fetch images for the table
  const productImages: Record<number, string | null> = {};
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    if (p.photo) {
      const photos = p.photo.split(',').filter(Boolean);
      if (photos.length > 0) {
        const base64Img = await getBase64ImageFromUrl(photos[0]);
        if (base64Img) {
          productImages[i] = base64Img as string;
        }
      }
    }
  }

  const goldColor = [179, 139, 54] as [number, number, number];
  
  // Custom Hook to draw left black bar on every page
  const addPageDecorations = (pdfDoc: any) => {
    const pages = pdfDoc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      pdfDoc.setPage(i);
      pdfDoc.setFillColor(0, 0, 0);
      pdfDoc.rect(10, 0, 8, 297, 'F');
      pdfDoc.setLineWidth(0.5);
      pdfDoc.setDrawColor(0, 0, 0);
      pdfDoc.line(20, 0, 20, 297);
    }
  };

  // Header Background
  doc.setFillColor(220, 220, 220); // Light Gray
  doc.rect(20, 15, 190, 30, 'F');
  
  // Header Text - Left (Logo)
  const logoBase64 = await getBase64ImageFromUrl('/logo.png');
  if (logoBase64) {
    doc.addImage(logoBase64 as string, 'JPEG', 24, 18, 52, 24);
  } else {
    doc.setFontSize(36);
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, 'bold');
    doc.text('UA', 25, 36);
    doc.setFontSize(16);
    doc.text('Unnati', 50, 30);
    doc.setFontSize(14);
    doc.setFont(undefined, 'normal');
    doc.text('Arts', 50, 36);
  }

  // Header Text - Right (Company Info)
  doc.setFontSize(10);
  doc.setFont(undefined, 'bold');
  doc.text('UNNATI ARTS', 205, 20, { align: 'right' });
  doc.setFontSize(7);
  doc.setFont(undefined, 'normal');
  doc.text('101, Vintage Delight', 205, 24, { align: 'right' });
  doc.text('Apartment, Shobhagpura, Udaipur', 205, 28, { align: 'right' });
  doc.text('Rajasthan (313001)', 205, 32, { align: 'right' });
  doc.setFont(undefined, 'bold');
  doc.text('GSTIN : 08ARMPV8958M1ZF', 205, 36, { align: 'right' });
  doc.text('9001843501/9887253946', 205, 40, { align: 'right' });

  // Gold Line below header
  doc.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.rect(20, 45, 190, 2, 'F');

  // Title
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.setFont(undefined, 'bold');
  doc.text('QUOTATION', 115, 60, { align: 'center' });

  // Client Info & Date
  doc.setFontSize(8);
  doc.text('TO,', 25, 75);
  doc.text(String(project.clientName || 'CLIENT NAME').toUpperCase(), 25, 80);
  doc.setFont(undefined, 'normal');
  doc.text(String(project.clientContact || 'CLIENT ADDRESS DETAILS').toUpperCase(), 25, 85);

  doc.setFont(undefined, 'bold');
  const d = new Date();
  const dateStr = d.getDate().toString().padStart(2, '0') + '-' + (d.getMonth() + 1).toString().padStart(2, '0') + '-' + d.getFullYear();
  doc.text('DATE  ' + dateStr, 205, 75, { align: 'right' });
  doc.text('QUOTE #.  UA/QT/' + d.getFullYear().toString().slice(-2) + '/' + String(Math.floor(Math.random()*100)).padStart(2, '0'), 205, 80, { align: 'right' });

  // Add a horizontal gray line above table
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(25, 90, 205, 90);

  // Table Data
  const tableBody = products.map((p, index) => {
    const unitSafe = (p.unit || '').toLowerCase().trim();
    const lengthDec = p.length || 0;
    const widthDec = p.width || 0;
    const qtyDec = p.qty || 1; // Nos
    
    let displayUnit = p.unit || '';
    let areaPerPiece = 0;
    
    if (unitSafe.includes('inch')) {
      areaPerPiece = (lengthDec * widthDec) / 144;
      displayUnit = 'Inches';
    } else if (unitSafe === 'mm') {
      areaPerPiece = (lengthDec * widthDec) / 92903.04;
      displayUnit = 'MM';
    } else if (unitSafe === 'pieces' || unitSafe === 'piece' || unitSafe === 'pcs') {
      const dimUnit = (p.dimensionUnit || 'inch').toLowerCase();
      if (dimUnit === 'inch') {
        areaPerPiece = (lengthDec * widthDec) / 144;
        displayUnit = 'Inches';
      } else if (dimUnit === 'mm') {
        areaPerPiece = (lengthDec * widthDec) / 92903.04;
        displayUnit = 'MM';
      } else if (dimUnit === 'sq_ft') {
        areaPerPiece = lengthDec * widthDec;
        displayUnit = 'Sq.Ft';
      } else {
        areaPerPiece = lengthDec * widthDec;
        displayUnit = 'Pieces';
      }
    } else {
      areaPerPiece = lengthDec * widthDec;
      displayUnit = 'Sq.Ft';
    }
    
    // If Length and Width are 0 but unit is Pieces, it might just be a flat quantity.
    // In that case, we can set area to 0 or 1.
    // If length=0 and width=0, let's keep areaPerPiece as 0, but if amount > 0 it's handled in totalAmount.
    
    const totalFeetStr = areaPerPiece ? Number(areaPerPiece.toFixed(2)).toString() : (lengthDec || widthDec ? '0' : '-');
    const nosStr = String(qtyDec);

    let dimensionsStr = 'sizes as per\nshared\ndrawing';
    if (p.length || p.width) {
      dimensionsStr = `${p.length || 0} x ${p.width || 0} ${displayUnit}`;
      if (p.breadth) dimensionsStr += ` | ${p.breadth} MM`;
    }

    return [
      String(index + 1),
      '', // Image placeholder
      (p.category || 'MATERIAL').toUpperCase(),
      dimensionsStr,
      totalFeetStr,
      nosStr,
      String(p.rate || 0),
      String(p.amount || 0)
    ];
  });

  // Calculate global costs as separate rows
  let globalCostTotal = 0;
  if (globalCosts?.packageCostEnabled && Number(globalCosts.packageCost || 0) > 0) {
    const pCost = Number(globalCosts.packageCost);
    globalCostTotal += pCost;
    tableBody.push([
      String(tableBody.length + 1),
      '',
      'PACKAGING / CRATING CHARGES',
      '',
      '-',
      '-',
      '-',
      String(pCost)
    ]);
  }
  
  if (globalCosts?.transportCostEnabled && Number(globalCosts.transportCost || 0) > 0) {
    const tCost = Number(globalCosts.transportCost);
    globalCostTotal += tCost;
    tableBody.push([
      String(tableBody.length + 1),
      '',
      'TRANSPORT / INSTALLATION COST',
      '',
      '-',
      '-',
      '-',
      String(tCost)
    ]);
  }

  autoTable(doc, {
    startY: 95,
    margin: { left: 25, right: 5 },
    head: [['Sr No', 'Image', 'Material', 'Dimension', 'Total Feet', 'Nos', 'Rate', 'Amount']],
    body: tableBody,
    theme: 'plain',
    headStyles: { 
      fillColor: [0, 0, 0], 
      textColor: goldColor,
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      fontSize: 8
    },
    bodyStyles: {
      halign: 'center',
      valign: 'middle',
      fontSize: 9,
      textColor: [0,0,0],
      minCellHeight: 35
    },
    columnStyles: {
      0: { cellWidth: 10, fontStyle: 'bold', fontSize: 10 },
      1: { cellWidth: 25 }, // Image column
      2: { cellWidth: 35, fontStyle: 'bold', fontSize: 8 },
      3: { cellWidth: 25, textColor: [100,100,100], fontSize: 8 },
      4: { cellWidth: 17 }, // Total Feet
      5: { cellWidth: 12 }, // Nos
      6: { cellWidth: 15 }, // Rate
      7: { cellWidth: 25 }  // Amount
    },
    didDrawCell: function(data) {
      // Draw bottom border for body rows
      if (data.row.section === 'body') {
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height);
      }
      
      // Draw image in cell index 1
      if (data.row.section === 'body' && data.column.index === 1 && data.row.index < products.length) {
        const base64 = productImages[data.row.index];
        if (base64) {
          try {
            const dim = 24;
            const x = data.cell.x + (data.cell.width - dim) / 2;
            const y = data.cell.y + (data.cell.height - dim) / 2;
            doc.addImage(base64, 'JPEG', x, y, dim, dim);
          } catch(e) {}
        }
      }
    }
  });

  let currentY = (doc as any).lastAutoTable.finalY + 10;

  if (currentY > 230) {
    doc.addPage();
    currentY = 30;
  }

  // Draw Bank Details and Totals
  const productsTotal = products.reduce((acc, p) => acc + (p.amount || 0), 0);
  const subTotal = Math.round(productsTotal + globalCostTotal);
  const gstAmount = Math.round((subTotal * gstPercent) / 100);
  const finalGrandTotal = subTotal + gstAmount;

  // Subtotal & Totals on Right
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('Subtotal', 160, currentY);
  doc.setTextColor(0, 0, 0);
  doc.text(String(subTotal), 200, currentY, { align: 'right' });

  doc.setTextColor(100, 100, 100);
  doc.text('GST ' + gstPercent + '%', 160, currentY + 6);
  doc.setTextColor(0, 0, 0);
  doc.text(String(gstAmount), 200, currentY + 6, { align: 'right' });

  doc.setFont(undefined, 'bold');
  doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.text('Total', 160, currentY + 16);
  doc.text(String(finalGrandTotal), 200, currentY + 16, { align: 'right' });

  // Draw gold line under Total
  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.setLineWidth(0.5);
  doc.line(160, currentY + 18, 205, currentY + 18);

  // Bank Details Table on Left
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  // Header
  doc.setFillColor(0, 0, 0);
  doc.rect(25, currentY - 5, 80, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text('Bank details', 27, currentY - 1);
  
  doc.setTextColor(0, 0, 0);
  const rows = [
    ['Bank name', 'state bank of india'],
    ['A/c no.', '40127845471'],
    ['Ifsc code', 'SBIN0032153'],
    ['Branch', 'sukher, udaipur']
  ];
  
  let bY = currentY + 1;
  rows.forEach(r => {
    doc.rect(25, bY, 80, 6);
    doc.line(50, bY, 50, bY + 6); // vertical divider
    doc.setFont(undefined, 'bold');
    doc.text(r[0], 27, bY + 4);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(r[1], 52, bY + 4);
    doc.setTextColor(0, 0, 0);
    bY += 6;
  });

  currentY = bY + 15;

  // Terms and Conditions Title
  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(0, 0, 0);
  doc.text('All payments are subject to the terms and conditions stated on Page 2', 25, currentY);
  doc.setTextColor(100, 100, 100);
  doc.text('Term & conditions', 25, currentY + 5);
  currentY += 15;

  // Render Terms
  if (terms && terms.length > 0) {
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, 'bold');
    
    terms.forEach((term, index) => {
      // number
      doc.text(String(index + 1), 25, currentY);
      
      const splitTerm = doc.splitTextToSize(term, 160);
      if (currentY + (splitTerm.length * 4) > 280) {
        doc.addPage();
        currentY = 20;
      }
      doc.text(splitTerm, 30, currentY);
      currentY += splitTerm.length * 4 + 3;
    });
  }

  // Final decorations
  addPageDecorations(doc);

  // Download
  doc.save('Quotation_' + project.projectId + '.pdf');
};
