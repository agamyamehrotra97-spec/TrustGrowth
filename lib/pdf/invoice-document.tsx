// GST invoice PDF — react-pdf, HSN 998314, IGST 18%.

import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";

const C = {
  ink:    "#1a1612",
  ink2:   "#3a342d",
  ink3:   "#6b6358",
  paper:  "#f5f0e8",
  paper2: "#ebe4d6",
  paper3: "#ddd3bf",
  accent: "#b8471f",
};

const s = StyleSheet.create({
  page: {
    backgroundColor: "#ffffff",
    padding: 48,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.ink,
  },
  row: { flexDirection: "row" },
  col: { flex: 1 },

  // Header
  companyName: {
    fontFamily: "Times-Bold",
    fontSize: 22,
    color: C.ink,
    marginBottom: 2,
  },
  tagline: {
    fontFamily: "Helvetica",
    fontSize: 8,
    color: C.ink3,
    marginBottom: 8,
  },
  invoiceTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 18,
    color: C.accent,
    textAlign: "right",
    marginBottom: 2,
  },
  invoiceNo: {
    fontFamily: "Courier-Bold",
    fontSize: 11,
    color: C.ink,
    textAlign: "right",
    marginBottom: 2,
  },
  metaMono: {
    fontFamily: "Courier",
    fontSize: 8,
    color: C.ink3,
    textAlign: "right",
  },

  // Divider
  hr: {
    borderBottomWidth: 1,
    borderBottomColor: C.ink,
    marginVertical: 14,
  },
  hrThin: {
    borderBottomWidth: 0.5,
    borderBottomColor: C.paper3,
    marginVertical: 8,
  },

  // Label / value pairs
  label: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: C.ink3,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  value: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.ink,
    marginBottom: 6,
  },

  // Table
  tableHeader: {
    flexDirection: "row",
    backgroundColor: C.ink,
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginBottom: 0,
  },
  tableHeaderText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: "#f5f0e8",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: C.paper3,
  },
  tableCell: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.ink,
  },
  tableCellRight: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.ink,
    textAlign: "right",
  },
  tableCellBold: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: C.ink,
  },
  tableCellBoldRight: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: C.ink,
    textAlign: "right",
  },

  // Totals
  totalBox: {
    backgroundColor: C.paper2,
    padding: 16,
    marginTop: 16,
    alignSelf: "flex-end",
    width: "45%",
  },
  totalLabel: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.ink3,
    flex: 1,
  },
  totalValue: {
    fontFamily: "Courier",
    fontSize: 9,
    color: C.ink,
    textAlign: "right",
    flex: 1,
  },
  grandTotalLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: C.ink,
    flex: 1,
  },
  grandTotalValue: {
    fontFamily: "Courier-Bold",
    fontSize: 11,
    color: C.accent,
    textAlign: "right",
    flex: 1,
  },

  // Footer
  footer: {
    position: "absolute",
    bottom: 32,
    left: 48,
    right: 48,
    borderTopWidth: 0.5,
    borderTopColor: C.paper3,
    paddingTop: 8,
  },
  footerText: {
    fontFamily: "Helvetica",
    fontSize: 6.5,
    color: C.ink3,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  stamp: {
    fontFamily: "Helvetica-Bold",
    fontSize: 18,
    color: "#3d6b3a",
    borderWidth: 2,
    borderColor: "#3d6b3a",
    paddingHorizontal: 10,
    paddingVertical: 4,
    textAlign: "center",
    letterSpacing: 2,
    opacity: 0.85,
    alignSelf: "flex-end",
    marginTop: 12,
  },
});

function paise(p: number) {
  return `₹ ${(p / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

function cents(c: number) {
  return `$ ${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
}

export type InvoiceDocProps = {
  invoiceNo:    string;
  invoiceDate:  string; // ISO date string
  customerName: string;
  customerEmail: string;
  customerCompany: string;
  customerCountry: string;
  basePaise:    number;
  gstPaise:     number;
  totalPaise:   number;
  razorpayPaymentId: string;
  provider?: "RAZORPAY" | "STRIPE";
  stripePaymentIntentId?: string | null;
};

export function InvoicePDFDocument({
  invoiceNo,
  invoiceDate,
  customerName,
  customerEmail,
  customerCompany,
  customerCountry,
  basePaise,
  gstPaise,
  totalPaise,
  razorpayPaymentId,
  provider = "RAZORPAY",
  stripePaymentIntentId,
}: InvoiceDocProps) {
  const isStripe = provider === "STRIPE";
  const locale = isStripe ? "en-US" : "en-IN";
  const date = new Date(invoiceDate).toLocaleDateString(locale, {
    day: "2-digit", month: "long", year: "numeric",
  });
  const periodEnd = new Date(invoiceDate);
  periodEnd.setMonth(periodEnd.getMonth() + 1);
  const periodEndStr = periodEnd.toLocaleDateString(locale, {
    day: "2-digit", month: "long", year: "numeric",
  });
  const fmt = isStripe ? cents : paise;
  const paymentRef = isStripe ? (stripePaymentIntentId ?? "—") : razorpayPaymentId;
  const invoiceTitle = isStripe ? "RECEIPT" : "TAX INVOICE";
  const currencyNote = isStripe ? "USD · Payment received via Stripe" : "INR · Payment received via Razorpay";

  return (
    <Document
      title={`TrustGrowth Invoice ${invoiceNo}`}
      author="TrustGrowth"
    >
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={[s.row, { marginBottom: 0 }]}>
          <View style={s.col}>
            <Text style={s.companyName}>TrustGrowth</Text>
            <Text style={s.tagline}>AI Project Navigator · Decision Intelligence for Industrial Capital Projects</Text>
            <Text style={[s.value, { fontSize: 8, color: C.ink3 }]}>hk2223@cornell.edu · trustgrowth.in</Text>
            <Text style={[s.value, { fontSize: 8, color: C.ink3, marginBottom: 0 }]}>GSTIN: 29XXXXX0000X1ZX (illustrative)</Text>
            <Text style={[s.value, { fontSize: 8, color: C.ink3 }]}>SAC / HSN: 998314</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.invoiceTitle}>{invoiceTitle}</Text>
            <Text style={s.invoiceNo}>{invoiceNo}</Text>
            <Text style={s.metaMono}>Date: {date}</Text>
            <Text style={s.metaMono}>Due: {date} (paid)</Text>
          </View>
        </View>

        <View style={s.hr} />

        {/* Bill to */}
        <View style={[s.row, { marginBottom: 16 }]}>
          <View style={s.col}>
            <Text style={s.label}>Bill to</Text>
            <Text style={[s.tableCellBold, { fontSize: 10, marginBottom: 2 }]}>{customerName}</Text>
            <Text style={s.value}>{customerCompany}</Text>
            <Text style={[s.value, { color: C.ink3 }]}>{customerEmail}</Text>
            <Text style={[s.value, { color: C.ink3 }]}>{customerCountry}</Text>
          </View>
          <View style={s.col}>
            <Text style={s.label}>Payment reference</Text>
            <Text style={[s.value, { fontFamily: "Courier", fontSize: 8 }]}>{paymentRef}</Text>
            <Text style={[s.label, { marginTop: 8 }]}>Subscription period</Text>
            <Text style={s.value}>{date} — {periodEndStr}</Text>
            <Text style={[s.label, { marginTop: 8 }]}>Plan</Text>
            <Text style={s.value}>TrustGrowth Standard · Monthly</Text>
          </View>
        </View>

        {/* Line items */}
        <View style={s.tableHeader}>
          <Text style={[s.tableHeaderText, { flex: 3 }]}>Description</Text>
          <Text style={[s.tableHeaderText, { flex: 1 }]}>HSN/SAC</Text>
          <Text style={[s.tableHeaderText, { flex: 1, textAlign: "right" }]}>Qty</Text>
          <Text style={[s.tableHeaderText, { flex: 1.5, textAlign: "right" }]}>Unit price</Text>
          <Text style={[s.tableHeaderText, { flex: 1.5, textAlign: "right" }]}>Amount</Text>
        </View>

        <View style={[s.tableRow, { backgroundColor: "#f9f7f3" }]}>
          <View style={{ flex: 3 }}>
            <Text style={s.tableCellBold}>TrustGrowth Standard — Monthly Subscription</Text>
            <Text style={[s.tableCell, { fontSize: 7.5, color: C.ink3, marginTop: 2 }]}>
              FEL-1 AI Project Navigator · 2 reports/month · unlimited document maturation
            </Text>
          </View>
          <Text style={[s.tableCell, { flex: 1, fontFamily: "Courier" }]}>998314</Text>
          <Text style={[s.tableCellRight, { flex: 1, fontFamily: "Courier" }]}>1</Text>
          <Text style={[s.tableCellRight, { flex: 1.5, fontFamily: "Courier" }]}>{fmt(basePaise)}</Text>
          <Text style={[s.tableCellRight, { flex: 1.5, fontFamily: "Courier" }]}>{fmt(basePaise)}</Text>
        </View>

        {/* Totals */}
        <View style={s.totalBox}>
          {isStripe ? (
            <View style={s.row}>
              <Text style={s.grandTotalLabel}>Total</Text>
              <Text style={s.grandTotalValue}>{fmt(totalPaise)}</Text>
            </View>
          ) : (
            <>
              <View style={[s.row, { marginBottom: 6 }]}>
                <Text style={s.totalLabel}>Subtotal (excl. GST)</Text>
                <Text style={s.totalValue}>{fmt(basePaise)}</Text>
              </View>
              <View style={[s.row, { marginBottom: 6 }]}>
                <Text style={s.totalLabel}>IGST @ 18%</Text>
                <Text style={s.totalValue}>{fmt(gstPaise)}</Text>
              </View>
              <View style={[s.hrThin, { marginVertical: 6 }]} />
              <View style={s.row}>
                <Text style={s.grandTotalLabel}>Total</Text>
                <Text style={s.grandTotalValue}>{fmt(totalPaise)}</Text>
              </View>
            </>
          )}
          <Text style={[s.metaMono, { marginTop: 6, textAlign: "left", color: C.ink3, fontSize: 7 }]}>
            {currencyNote}
          </Text>
        </View>

        {/* PAID stamp */}
        <Text style={s.stamp}>PAID</Text>

        {/* Footer */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>
            TrustGrowth · This is a computer-generated invoice. GSTIN 29XXXXX0000X1ZX (illustrative) ·
            For queries: hk2223@cornell.edu · SAC 998314 — Management consulting services
          </Text>
        </View>
      </Page>
    </Document>
  );
}
