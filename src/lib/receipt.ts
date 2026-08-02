import jsPDF from "jspdf";

interface ReceiptData {
  type: "withdrawal" | "deposit" | "fx_conversion";
  reference: string;
  date: string;
  amount: string;
  currency: string;
  status: string;
  fee?: string;
  amount_after_fee?: string;
  provider?: string;
  estimated_delivery?: string;
  bank_name?: string;
  account_number?: string;
  account_name?: string;
  destination_country?: string;
  destination_currency?: string;
  description?: string;
  balance_after?: string;
  from_currency?: string;
  from_amount?: string;
  to_currency?: string;
  to_amount?: string;
  platform_rate?: string;
  fee_usd?: string;
  user_name?: string;
  user_email?: string;
}

export function generateReceipt(data: ReceiptData): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const addLine = (
    label: string,
    value: string,
    labelColor: [number, number, number] = [107, 114, 128],
    valueColor: [number, number, number] = [17, 24, 39]
  ) => {
    doc.setFontSize(10);
    doc.setTextColor(labelColor[0], labelColor[1], labelColor[2]);
    doc.text(label, margin, y);
    doc.setTextColor(valueColor[0], valueColor[1], valueColor[2]);
    doc.text(value, pageWidth - margin, y, { align: "right" });
    y += 7;
  };

  const addDivider = () => {
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  const addSection = (title: string) => {
    y += 3;
    doc.setFontSize(9);
    doc.setTextColor(156, 163, 175);
    doc.setFont("helvetica", "bold");
    doc.text(title.toUpperCase(), margin, y);
    doc.setFont("helvetica", "normal");
    y += 5;
    addDivider();
  };

  // --- Purple header ---
  doc.setFillColor(124, 58, 237);
  doc.rect(0, 0, pageWidth, 40, "F");

  // Logo
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("PayFlow", margin, 20);

  // Subtitle
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(200, 180, 255);
  doc.text("USD Accounts for African Creators", margin, 28);

  // Receipt label
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("RECEIPT", pageWidth - margin, 20, { align: "right" });

  // Reference on header
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(200, 180, 255);
  doc.text(data.reference, pageWidth - margin, 28, { align: "right" });

  y = 55;

  // --- Transaction type ---
  const typeLabel =
    data.type === "withdrawal"
      ? "Withdrawal"
      : data.type === "deposit"
      ? "Deposit"
      : "FX Conversion";

  const isSuccess =
    data.status === "completed" || data.status === "success";
  const isPending = data.status === "processing" || data.status === "pending";

  const statusBgColor: [number, number, number] = isSuccess
    ? [220, 252, 231]
    : isPending
    ? [254, 249, 195]
    : [254, 226, 226];

  const statusTextColor: [number, number, number] = isSuccess
    ? [22, 163, 74]
    : isPending
    ? [217, 119, 6]
    : [220, 38, 38];

  doc.setFontSize(16);
  doc.setTextColor(17, 24, 39);
  doc.setFont("helvetica", "bold");
  doc.text(typeLabel, margin, y);

  // Status badge
  doc.setFillColor(statusBgColor[0], statusBgColor[1], statusBgColor[2]);
  doc.roundedRect(pageWidth - margin - 35, y - 6, 35, 9, 2, 2, "F");
  doc.setFontSize(8);
  doc.setTextColor(statusTextColor[0], statusTextColor[1], statusTextColor[2]);
  doc.setFont("helvetica", "bold");
  doc.text(
    data.status.toUpperCase(),
    pageWidth - margin - 17.5,
    y - 0.5,
    { align: "center" }
  );

  y += 7;
  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.setFont("helvetica", "normal");
  doc.text(
    new Date(data.date).toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    margin,
    y
  );

  y += 12;

  // --- Amount highlight box ---
  doc.setFillColor(245, 243, 255);
  doc.roundedRect(margin, y, contentWidth, 22, 3, 3, "F");

  doc.setFontSize(11);
  doc.setTextColor(124, 58, 237);
  doc.setFont("helvetica", "normal");
  doc.text("Amount", margin + 8, y + 8);

  const amountDisplay =
    data.type === "fx_conversion"
      ? `$${data.from_amount} USD`
      : `$${data.amount} ${data.currency}`;

  doc.setFontSize(18);
  doc.setTextColor(124, 58, 237);
  doc.setFont("helvetica", "bold");
  doc.text(amountDisplay, pageWidth - margin - 8, y + 13, {
    align: "right",
  });

  y += 30;

  // --- Transaction details ---
  doc.setFont("helvetica", "normal");
  addSection("Transaction Details");
  addLine("Reference", data.reference);
  addLine(
    "Date & Time",
    new Date(data.date).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    })
  );
  addLine(
    "Status",
    data.status.toUpperCase(),
    [107, 114, 128],
    statusTextColor
  );
  addLine("Transaction Type", typeLabel);

  if (data.user_name) {
    y += 2;
    addSection("Account Holder");
    addLine("Name", data.user_name);
    if (data.user_email) addLine("Email", data.user_email);
  }

  // Withdrawal details
  if (data.type === "withdrawal") {
    y += 2;
    addSection("Transfer Details");
    addLine("Amount Sent", `$${data.amount} USD`);
    addLine(
      "Transfer Fee",
      `$${data.fee} USD`,
      [107, 114, 128],
      [220, 38, 38]
    );
    addLine(
      "Recipient Receives",
      `$${data.amount_after_fee} USD`,
      [107, 114, 128],
      [22, 163, 74]
    );
    if (data.provider)
      addLine(
        "Provider",
        data.provider.replace(/_/g, " ").toUpperCase()
      );
    if (data.estimated_delivery)
      addLine("Estimated Delivery", data.estimated_delivery);

    y += 2;
    addSection("Recipient Details");
    if (data.bank_name) addLine("Bank", data.bank_name);
    if (data.account_number)
      addLine("Account Number", data.account_number);
    if (data.account_name) addLine("Account Name", data.account_name);
    if (data.destination_country)
      addLine("Destination Country", data.destination_country);
    if (data.destination_currency)
      addLine("Destination Currency", data.destination_currency);
  }

  // Deposit details
  if (data.type === "deposit") {
    y += 2;
    addSection("Deposit Details");
    addLine(
      "Amount Credited",
      `$${data.amount} USD`,
      [107, 114, 128],
      [22, 163, 74]
    );
    if (data.description) addLine("Description", data.description);
    if (data.balance_after)
      addLine("Balance After", `$${data.balance_after} USD`);
  }

  // FX conversion details
  if (data.type === "fx_conversion") {
    y += 2;
    addSection("Conversion Details");
    addLine("You Sent", `$${data.from_amount} ${data.from_currency}`);
    addLine(
      "Recipient Receives",
      `${data.to_amount} ${data.to_currency}`,
      [107, 114, 128],
      [22, 163, 74]
    );
    if (data.platform_rate)
      addLine(
        "Exchange Rate",
        `1 USD = ${data.platform_rate} ${data.to_currency}`
      );
    if (data.fee_usd)
      addLine(
        "Platform Fee",
        `$${data.fee_usd} USD`,
        [107, 114, 128],
        [220, 38, 38]
      );
  }

  // --- Footer ---
  y += 10;
  addDivider();

  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.setFont("helvetica", "normal");

  const footerLines = [
    "This receipt is computer-generated and does not require a signature.",
    "PayFlow — USD Accounts for African Creators",
    "For support: support@payflow.app | www.payflow.app",
    `Generated on ${new Date().toLocaleString("en-US")}`,
  ];

  footerLines.forEach((line) => {
    doc.text(line, pageWidth / 2, y, { align: "center" });
    y += 5;
  });

  // Watermark
  doc.setFontSize(55);
  doc.setTextColor(243, 244, 246);
  doc.setFont("helvetica", "bold");
  doc.text("PayFlow", pageWidth / 2, 180, {
    align: "center",
    angle: 45,
  });

  // Save file
  const fileName = `PayFlow_${typeLabel}_${data.reference}_${
    new Date().toISOString().slice(0, 10)
  }.pdf`;
  doc.save(fileName);
}

export interface StatementData {
  user: {
    full_name: string;
    email: string;
    country: string;
    account_id: string;
  };
  period: {
    start_date: string;
    end_date: string;
  };
  summary: {
    opening_balance: string;
    closing_balance: string;
    total_credits: string;
    total_debits: string;
    total_fees: string;
    transaction_count: number;
  };
  transactions: {
    id: string;
    date: string;
    type: string;
    category: string;
    description: string;
    amount: string;
    balance_before: string;
    balance_after: string;
    reference: string;
    status: string;
  }[];
}

export function generateStatement(data: StatementData): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const checkPageBreak = (neededSpace: number = 15) => {
    if (y + neededSpace > pageHeight - 20) {
      doc.addPage();
      y = 20;
      addPageHeader();
    }
  };

  const addPageHeader = () => {
    doc.setFillColor(124, 58, 237);
    doc.rect(0, 0, pageWidth, 12, "F");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text("PayFlow — Financial Statement", margin, 8);
    doc.text(
      `Account: ${data.user.full_name}`,
      pageWidth - margin,
      8,
      { align: "right" }
    );
  };

  // ---- FIRST PAGE HEADER ----
  doc.setFillColor(124, 58, 237);
  doc.rect(0, 0, pageWidth, 50, "F");

  // Logo
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("PayFlow", margin, 18);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(200, 180, 255);
  doc.text("USD Accounts for African Creators", margin, 26);

  // Statement label
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("FINANCIAL STATEMENT", pageWidth - margin, 18, {
    align: "right",
  });

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(200, 180, 255);
  const periodText = `${data.period.start_date} to ${data.period.end_date}`;
  doc.text(periodText, pageWidth - margin, 26, { align: "right" });

  y = 60;

  // ---- ACCOUNT INFO ----
  doc.setFillColor(249, 246, 255);
  doc.roundedRect(margin, y, contentWidth, 28, 3, 3, "F");

  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.setFont("helvetica", "normal");

  doc.text("Account Holder", margin + 6, y + 7);
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  doc.setFont("helvetica", "bold");
  doc.text(data.user.full_name, margin + 6, y + 14);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(107, 114, 128);
  doc.text(data.user.email, margin + 6, y + 21);

  // Right side of account info
  doc.text("Account ID", pageWidth - margin - 45, y + 7);
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  doc.setFont("helvetica", "bold");
  doc.text(data.user.account_id, pageWidth - margin - 45, y + 14);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(107, 114, 128);
  doc.text(
    `Country: ${data.user.country || "Not set"}`,
    pageWidth - margin - 45,
    y + 21
  );

  y += 36;

  // ---- SUMMARY BOX ----
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(229, 231, 235);
  doc.roundedRect(margin, y, contentWidth, 42, 3, 3, "FD");

  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.setFont("helvetica", "bold");
  doc.text("STATEMENT SUMMARY", margin + 6, y + 8);

  doc.setFont("helvetica", "normal");

  const summaryItems = [
    {
      label: "Opening Balance",
      value: `$${parseFloat(data.summary.opening_balance).toFixed(2)}`,
      color: [17, 24, 39] as [number, number, number],
    },
    {
      label: "Total Money In",
      value: `+$${parseFloat(data.summary.total_credits).toFixed(2)}`,
      color: [22, 163, 74] as [number, number, number],
    },
    {
      label: "Total Money Out",
      value: `-$${parseFloat(data.summary.total_debits).toFixed(2)}`,
      color: [220, 38, 38] as [number, number, number],
    },
    {
      label: "Fees Paid",
      value: `$${parseFloat(data.summary.total_fees).toFixed(2)}`,
      color: [217, 119, 6] as [number, number, number],
    },
    {
      label: "Closing Balance",
      value: `$${parseFloat(data.summary.closing_balance).toFixed(2)}`,
      color: [124, 58, 237] as [number, number, number],
    },
    {
      label: "Transactions",
      value: data.summary.transaction_count.toString(),
      color: [17, 24, 39] as [number, number, number],
    },
  ];

  const colWidth = contentWidth / 3;
  summaryItems.forEach((item, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = margin + 6 + col * colWidth;
    const itemY = y + 16 + row * 14;

    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(item.label, x, itemY);

    doc.setFontSize(11);
    doc.setTextColor(item.color[0], item.color[1], item.color[2]);
    doc.setFont("helvetica", "bold");
    doc.text(item.value, x, itemY + 7);
    doc.setFont("helvetica", "normal");
  });

  y += 50;

  // ---- TRANSACTIONS TABLE ----
  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.setFont("helvetica", "bold");
  doc.text("TRANSACTION HISTORY", margin, y);
  y += 5;

  // Table header
  doc.setFillColor(124, 58, 237);
  doc.rect(margin, y, contentWidth, 8, "F");

  const colWidths = [28, 18, 60, 22, 22, 20];
  const colHeaders = ["Date", "Type", "Description", "Amount", "Balance", "Status"];
  const colPositions = [margin + 2];
  for (let i = 0; i < colWidths.length - 1; i++) {
    colPositions.push(colPositions[i] + colWidths[i]);
  }

  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  colHeaders.forEach((h, i) => {
    doc.text(h, colPositions[i], y + 5.5);
  });

  y += 10;

  // Table rows
  if (data.transactions.length === 0) {
    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    doc.setFont("helvetica", "normal");
    doc.text(
      "No transactions found in this period.",
      pageWidth / 2,
      y + 10,
      { align: "center" }
    );
    y += 20;
  } else {
    data.transactions.forEach((tx, index) => {
      checkPageBreak(10);

      // Alternating row background
      if (index % 2 === 0) {
        doc.setFillColor(249, 246, 255);
        doc.rect(margin, y - 2, contentWidth, 9, "F");
      }

      const isCredit = tx.type === "credit";
      const dateStr = new Date(tx.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "2-digit",
      });

      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");

      // Date
      doc.setTextColor(107, 114, 128);
      doc.text(dateStr, colPositions[0], y + 4);

      // Type badge
      doc.setTextColor(
        isCredit ? 22 : 220,
        isCredit ? 163 : 38,
        isCredit ? 74 : 38
      );
      doc.text(
        isCredit ? "IN" : "OUT",
        colPositions[1], y + 4
      );

      // Description
      doc.setTextColor(17, 24, 39);
      const desc =
        tx.description.length > 32
          ? tx.description.slice(0, 32) + "..."
          : tx.description;
      doc.text(desc, colPositions[2], y + 4);

      // Amount
      doc.setTextColor(
        isCredit ? 22 : 220,
        isCredit ? 163 : 38,
        isCredit ? 74 : 38
      );
      doc.setFont("helvetica", "bold");
      doc.text(
        `${isCredit ? "+" : "-"}$${parseFloat(tx.amount).toFixed(2)}`,
        colPositions[3], y + 4
      );

      // Balance after
      doc.setFont("helvetica", "normal");
      doc.setTextColor(17, 24, 39);
      doc.text(
        `$${parseFloat(tx.balance_after).toFixed(2)}`,
        colPositions[4], y + 4
      );

      // Status
      doc.setTextColor(
        tx.status === "success" ? 22 : 107,
        tx.status === "success" ? 163 : 114,
        tx.status === "success" ? 74 : 128
      );
      doc.text(tx.status, colPositions[5], y + 4);

      y += 9;
    });
  }

  // ---- FOOTER ----
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const footerY = pageHeight - 12;

    doc.setDrawColor(229, 231, 235);
    doc.line(margin, footerY - 3, pageWidth - margin, footerY - 3);

    doc.setFontSize(7);
    doc.setTextColor(156, 163, 175);
    doc.setFont("helvetica", "normal");
    doc.text(
      "PayFlow — USD Accounts for African Creators | support@payflow.app",
      pageWidth / 2,
      footerY,
      { align: "center" }
    );
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth - margin,
      footerY,
      { align: "right" }
    );
    doc.text(
      `Generated: ${new Date().toLocaleDateString("en-US")}`,
      margin,
      footerY
    );
  }

  const fileName = `PayFlow_Statement_${data.period.start_date}_to_${data.period.end_date}.pdf`;
  doc.save(fileName);
}