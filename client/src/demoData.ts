export type DemoLeadStatus = "new" | "contacted" | "trial_scheduled" | "trial_done" | "enrolled" | "lost";
export type DemoTone = "pink" | "lime" | "blue" | "orange" | "ink";

export type DemoLead = {
  id: number;
  fullName: string;
  guardianName: string;
  guardianPhone: string;
  program: string;
  source: string;
  status: DemoLeadStatus;
  trialAt?: string;
  followUpAt?: string;
  note: string;
};

export type DemoStudent = {
  id: number;
  studentNo: string;
  fullName: string;
  guardianName: string;
  guardianPhone: string;
  program: string;
  status: "active" | "leave" | "stopped";
  classStatus: "active" | "inactive";
  remainingSessions: number;
  packageName: string;
};

export type DemoSession = {
  id: number;
  className: string;
  program: string;
  teacherName: string;
  room: string;
  startsAt: string;
  endsAt: string;
  status: "scheduled" | "active" | "completed";
  qrStatus: "active" | "inactive" | "closed";
  enrolled: number;
  capacity: number;
};

export type DemoInvoice = {
  id: number;
  invoiceNumber: string;
  studentId: number;
  studentName: string;
  packageName: string;
  subtotal: number;
  adminFee: number;
  tax: number;
  total: number;
  paidAmount: number;
  dueDate: string;
  status: "unpaid" | "partial" | "paid" | "overdue";
};

export type DemoProcurement = {
  id: number;
  purchaseNumber: string;
  vendorName: string;
  itemName: string;
  category: string;
  purchaseDate: string;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  expenseAccount: string;
  status: "posted" | "draft";
};

export type DemoJournal = {
  id: number;
  entryNumber: string;
  entryDate: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  status: "posted";
};

export type DemoTaxRow = {
  taxType: string;
  taxBase: number;
  rate: string;
  taxAmount: number;
  dueDate: string;
  status: "ready" | "draft" | "paid";
};

export type DemoPayroll = {
  id: number;
  teacherName: string;
  sessions: number;
  gross: number;
  tax: number;
  deductions: number;
  net: number;
  status: "review" | "ready" | "paid";
};

export const demoUser = {
  id: 9001,
  name: "Owner Demo KIDDLES",
  email: "demo@kiddlesbsd.example",
  role: "owner" as const,
};

export const demoLeads: DemoLead[] = [
  { id: 1, fullName: "Aurelia Santoso", guardianName: "Maya Santoso", guardianPhone: "0812 7000 1122", program: "Kinder", source: "Instagram", status: "new", trialAt: "2026-12-10T10:00:00+07:00", followUpAt: "2026-12-09T09:00:00+07:00", note: "Tertarik kelas pagi dan laporan perkembangan bulanan." },
  { id: 2, fullName: "Rafael Wijaya", guardianName: "Maya Wijaya", guardianPhone: "0813 7000 1133", program: "Primary", source: "Referral", status: "contacted", trialAt: "2026-12-11T10:00:00+07:00", note: "Sudah dihubungi melalui WhatsApp." },
  { id: 3, fullName: "Nathaniel Lim", guardianName: "Andre Lim", guardianPhone: "0814 7000 1144", program: "Teens", source: "Website", status: "trial_scheduled", trialAt: "2026-12-12T13:30:00+07:00", note: "Trial bersama kelas Teens Starter." },
  { id: 4, fullName: "Alya Zahra", guardianName: "Rina Sari", guardianPhone: "0815 7000 1155", program: "Conversation", source: "Walk-in", status: "trial_done", trialAt: "2026-12-06T16:00:00+07:00", note: "Menunggu keputusan keluarga." },
  { id: 5, fullName: "Jonathan Kurniawan", guardianName: "Sinta Kurniawan", guardianPhone: "0816 7000 1166", program: "Primary", source: "Google", status: "enrolled", trialAt: "2026-12-04T10:00:00+07:00", note: "Sudah mendaftar Primary Term 1." },
  { id: 6, fullName: "Michelle Tan", guardianName: "Robert Tan", guardianPhone: "0817 7000 1177", program: "Dewasa/HSK", source: "WhatsApp", status: "new", followUpAt: "2026-12-09T14:00:00+07:00", note: "Meminta jadwal kelas malam." },
];

export const demoStudents: DemoStudent[] = [
  { id: 101, studentNo: "KBS-26001", fullName: "Nadine Putri", guardianName: "Ria Putri", guardianPhone: "0812 8000 1001", program: "Kinder", status: "active", classStatus: "active", remainingSessions: 6, packageName: "Kinder Term 4" },
  { id: 102, studentNo: "KBS-26002", fullName: "William Hartono", guardianName: "Sari Hartono", guardianPhone: "0812 8000 1002", program: "Primary", status: "active", classStatus: "active", remainingSessions: 8, packageName: "Primary Term 4" },
  { id: 103, studentNo: "KBS-26003", fullName: "Gabriel Santoso", guardianName: "Diana Santoso", guardianPhone: "0812 8000 1003", program: "Teens", status: "active", classStatus: "active", remainingSessions: 2, packageName: "Teens Monthly" },
  { id: 104, studentNo: "KBS-26004", fullName: "Mikaela Lestari", guardianName: "Riko Lestari", guardianPhone: "0812 8000 1004", program: "Primary", status: "active", classStatus: "active", remainingSessions: 11, packageName: "Primary Term 4" },
  { id: 105, studentNo: "KBS-26005", fullName: "Felicia Huang", guardianName: "Felicia Huang", guardianPhone: "0812 8000 1005", program: "Conversation", status: "active", classStatus: "active", remainingSessions: 6, packageName: "Conversation 8x" },
  { id: 106, studentNo: "KBS-26006", fullName: "Darren Wijaya", guardianName: "Darren Wijaya", guardianPhone: "0812 8000 1006", program: "Dewasa/HSK", status: "active", classStatus: "active", remainingSessions: 1, packageName: "HSK 3 Preparation" },
  { id: 107, studentNo: "KBS-26007", fullName: "Clarissa Tanu", guardianName: "Maya Tanu", guardianPhone: "0812 8000 1007", program: "Kinder", status: "leave", classStatus: "inactive", remainingSessions: 7, packageName: "Kinder Term 4" },
  { id: 108, studentNo: "KBS-26008", fullName: "Jonathan Kurniawan", guardianName: "Sinta Kurniawan", guardianPhone: "0812 8000 1008", program: "Primary", status: "active", classStatus: "active", remainingSessions: 8, packageName: "Primary Term 1" },
];

export const demoSessions: DemoSession[] = [
  { id: 201, className: "Kinder A — K1", program: "Kinder", teacherName: "Bu Agnes", room: "Ruang 02", startsAt: "2026-12-09T08:30:00+07:00", endsAt: "2026-12-09T09:30:00+07:00", status: "scheduled", qrStatus: "inactive", enrolled: 5, capacity: 8 },
  { id: 202, className: "Primary B — P2", program: "Primary", teacherName: "Kak Daniel", room: "Ruang 03", startsAt: "2026-12-09T10:00:00+07:00", endsAt: "2026-12-09T11:30:00+07:00", status: "active", qrStatus: "active", enrolled: 7, capacity: 8 },
  { id: 203, className: "Teens Starter", program: "Teens", teacherName: "Kak Vania", room: "Online", startsAt: "2026-12-09T13:30:00+07:00", endsAt: "2026-12-09T14:30:00+07:00", status: "scheduled", qrStatus: "inactive", enrolled: 4, capacity: 6 },
  { id: 204, className: "Conversation Club", program: "Conversation", teacherName: "Bu Agnes", room: "Ruang 01", startsAt: "2026-12-09T16:00:00+07:00", endsAt: "2026-12-09T17:00:00+07:00", status: "scheduled", qrStatus: "inactive", enrolled: 6, capacity: 8 },
  { id: 205, className: "HSK 3 Preparation", program: "Dewasa/HSK", teacherName: "Kak Daniel", room: "Online", startsAt: "2026-12-09T18:30:00+07:00", endsAt: "2026-12-09T20:00:00+07:00", status: "scheduled", qrStatus: "inactive", enrolled: 5, capacity: 6 },
];

export const demoInvoices: DemoInvoice[] = [
  { id: 301, invoiceNumber: "INV-KBS-261201", studentId: 101, studentName: "Nadine Putri", packageName: "Kinder Term 4", subtotal: 1850000, adminFee: 25000, tax: 0, total: 1875000, paidAmount: 0, dueDate: "2026-12-12", status: "overdue" },
  { id: 302, invoiceNumber: "INV-KBS-261202", studentId: 102, studentName: "William Hartono", packageName: "Primary Term 4", subtotal: 2200000, adminFee: 25000, tax: 0, total: 2225000, paidAmount: 1000000, dueDate: "2026-12-15", status: "partial" },
  { id: 303, invoiceNumber: "INV-KBS-261203", studentId: 103, studentName: "Gabriel Santoso", packageName: "Teens Monthly", subtotal: 1200000, adminFee: 0, tax: 0, total: 1200000, paidAmount: 1200000, dueDate: "2026-12-05", status: "paid" },
  { id: 304, invoiceNumber: "INV-KBS-261204", studentId: 104, studentName: "Mikaela Lestari", packageName: "Primary Term 4", subtotal: 2200000, adminFee: 25000, tax: 0, total: 2225000, paidAmount: 0, dueDate: "2026-12-20", status: "unpaid" },
  { id: 305, invoiceNumber: "INV-KBS-261205", studentId: 105, studentName: "Felicia Huang", packageName: "Conversation 8x", subtotal: 1600000, adminFee: 25000, tax: 0, total: 1625000, paidAmount: 1625000, dueDate: "2026-12-08", status: "paid" },
];

export const demoProcurements: DemoProcurement[] = [
  { id: 401, purchaseNumber: "PO-KBS-261201", vendorName: "Toko Sinar Edukasi", itemName: "Flashcard Mandarin dan worksheet", category: "Bahan ajar", purchaseDate: "2026-12-02", subtotal: 1250000, tax: 0, total: 1250000, paymentMethod: "Bank", expenseAccount: "Beban bahan ajar", status: "posted" },
  { id: 402, purchaseNumber: "PO-KBS-261202", vendorName: "CV Bersih Sentosa", itemName: "Perlengkapan kebersihan kelas", category: "Kebersihan", purchaseDate: "2026-12-04", subtotal: 680000, tax: 0, total: 680000, paymentMethod: "Cash", expenseAccount: "Beban operasional", status: "posted" },
  { id: 403, purchaseNumber: "PO-KBS-261203", vendorName: "PT Teknologi Kelas", itemName: "Tablet absensi dan QR stand", category: "Aset peralatan", purchaseDate: "2026-12-06", subtotal: 3600000, tax: 396000, total: 3996000, paymentMethod: "Payable", expenseAccount: "Peralatan kantor", status: "posted" },
];

export const demoJournals: DemoJournal[] = [
  { id: 501, entryNumber: "JU-KBS-261201", entryDate: "2026-12-02", description: "Pembelian bahan ajar", debitAccount: "Beban bahan ajar", creditAccount: "Bank KIDDLES BSD", amount: 1250000, status: "posted" },
  { id: 502, entryNumber: "JU-KBS-261202", entryDate: "2026-12-04", description: "Pembelian perlengkapan kebersihan", debitAccount: "Beban operasional", creditAccount: "Kas kecil", amount: 680000, status: "posted" },
  { id: 503, entryNumber: "JU-KBS-261203", entryDate: "2026-12-06", description: "Pembelian tablet dan QR stand", debitAccount: "Peralatan kantor", creditAccount: "Utang usaha", amount: 3996000, status: "posted" },
  { id: 504, entryNumber: "JU-KBS-261204", entryDate: "2026-12-07", description: "Penerimaan pembayaran invoice", debitAccount: "Bank KIDDLES BSD", creditAccount: "Pendapatan kursus", amount: 2825000, status: "posted" },
];

export const demoTaxRows: DemoTaxRow[] = [
  { taxType: "PPh 21 honor guru", taxBase: 14500000, rate: "Efektif sesuai profil", taxAmount: 435000, dueDate: "2027-01-10", status: "ready" },
  { taxType: "PPh Final UMKM", taxBase: 28640000, rate: "0,5%", taxAmount: 143200, dueDate: "2027-01-15", status: "ready" },
  { taxType: "PPN pendidikan", taxBase: 0, rate: "Non-PKP / verifikasi", taxAmount: 0, dueDate: "2027-01-31", status: "draft" },
];

export const demoPayroll: DemoPayroll[] = [
  { id: 601, teacherName: "Bu Agnes", sessions: 18, gross: 4600000, tax: 230000, deductions: 0, net: 4370000, status: "review" },
  { id: 602, teacherName: "Kak Daniel", sessions: 21, gross: 5200000, tax: 260000, deductions: 0, net: 4940000, status: "ready" },
  { id: 603, teacherName: "Kak Vania", sessions: 16, gross: 3900000, tax: 195000, deductions: 0, net: 3705000, status: "review" },
  { id: 604, teacherName: "Kak Raka", sessions: 14, gross: 3500000, tax: 175000, deductions: 0, net: 3325000, status: "paid" },
];

export const demoReport = {
  period: "2026-12",
  revenue: 28640000,
  expense: 10826000,
  netIncome: 17814000,
  assets: 22250000,
  liabilities: 3996000,
  equity: 18254000,
  journals: demoJournals,
};

/** Simulasi data dummy setelah KIDDLES berjalan selama satu tahun. */
export const demoMonthlyReports = [
  { period: "2026-01", label: "Jan 2026", revenue: 18400000, expense: 10200000, invoices: 18, attendance: 91 },
  { period: "2026-02", label: "Feb 2026", revenue: 20100000, expense: 10500000, invoices: 20, attendance: 92 },
  { period: "2026-03", label: "Mar 2026", revenue: 21300000, expense: 11000000, invoices: 22, attendance: 93 },
  { period: "2026-04", label: "Apr 2026", revenue: 22600000, expense: 11300000, invoices: 23, attendance: 93 },
  { period: "2026-05", label: "Mei 2026", revenue: 23900000, expense: 11700000, invoices: 24, attendance: 94 },
  { period: "2026-06", label: "Jun 2026", revenue: 24800000, expense: 12100000, invoices: 25, attendance: 94 },
  { period: "2026-07", label: "Jul 2026", revenue: 25700000, expense: 12400000, invoices: 26, attendance: 95 },
  { period: "2026-08", label: "Agu 2026", revenue: 26500000, expense: 12800000, invoices: 27, attendance: 95 },
  { period: "2026-09", label: "Sep 2026", revenue: 27200000, expense: 13100000, invoices: 28, attendance: 95 },
  { period: "2026-10", label: "Okt 2026", revenue: 28000000, expense: 13500000, invoices: 29, attendance: 96 },
  { period: "2026-11", label: "Nov 2026", revenue: 28900000, expense: 13900000, invoices: 30, attendance: 96 },
  { period: "2026-12", label: "Des 2026", revenue: 28640000, expense: 10826000, invoices: 31, attendance: 96 },
];

/** Ringkasan operasional dummy setelah project berjalan satu tahun. */
export const demoYearlyOperations = {
  year: 2026,
  customers: { opening: 12, newCustomers: 42, stopped: 9, closing: 45, active: 38, parents: 41, retention: 78 },
  crm: { totalLeads: 84, contacted: 72, trials: 58, enrolled: 42, conversion: 50, topSource: "Referral" },
  students: { totalRegistered: 54, active: 45, onLeave: 5, stopped: 4, sessionsPurchased: 678, sessionsUsed: 589, sessionsRemaining: 89 },
  staff: { total: 8, teachers: 5, admin: 2, owner: 1, active: 7, payrollCycles: 12, attendanceRate: 97 },
  classes: { activeClasses: 12, completedSessions: 624, qrScans: 4820, averageOccupancy: 82, averageAttendance: 94 },
  billing: { invoicesIssued: 303, paid: 276, partial: 14, overdue: 13, collectionRate: 91 },
  procurement: { purchaseOrders: 48, vendors: 17, totalSpend: 87600000, assetsAdded: 18600000 },
  compliance: { pph21: 5220000, umkmFinal: 1480200, bpjsCompany: 11280000, bpjsEmployee: 5640000, taxReports: 12, bpjsReports: 12 },
  documents: { invoices: 303, receipts: 276, payrollSlips: 84, attendanceReports: 624, monthlyReports: 12, annualReports: 1, taxReports: 12, procurementDocs: 48 },
};

export const demoAccountBalances = [
  { code: "1100", name: "Bank KIDDLES BSD", type: "Aset", balance: 18250000 },
  { code: "1200", name: "Peralatan kantor", type: "Aset", balance: 3996000 },
  { code: "2100", name: "Utang usaha", type: "Liabilitas", balance: 3996000 },
  { code: "4100", name: "Pendapatan kursus", type: "Pendapatan", balance: 28640000 },
  { code: "5100", name: "Beban bahan ajar", type: "Beban", balance: 1250000 },
  { code: "5200", name: "Beban operasional", type: "Beban", balance: 680000 },
];

export const demoAttendance = [
  { sessionId: 202, studentId: 101, studentName: "Nadine Putri", status: "Hadir", recordedAt: "10:03" },
  { sessionId: 202, studentId: 102, studentName: "William Hartono", status: "Hadir", recordedAt: "10:04" },
  { sessionId: 202, studentId: 103, studentName: "Gabriel Santoso", status: "Izin", recordedAt: "09:55" },
  { sessionId: 202, studentId: 104, studentName: "Mikaela Lestari", status: "Hadir", recordedAt: "10:06" },
  { sessionId: 202, studentId: 105, studentName: "Felicia Huang", status: "Hadir", recordedAt: "10:07" },
  { sessionId: 202, studentId: 106, studentName: "Darren Wijaya", status: "Hadir", recordedAt: "10:08" },
];

export const demoPackages = [
  { id: 701, name: "Kinder Term 4", price: 1850000, sessionCount: 8 },
  { id: 702, name: "Primary Term 4", price: 2200000, sessionCount: 8 },
  { id: 703, name: "Conversation 8x", price: 1600000, sessionCount: 8 },
];
