import { useEffect, useMemo, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { AdminAssistant } from "@/components/AdminAssistant";
import { PaymentEvidenceReview } from "@/components/PaymentEvidenceReview";
import { StaffAttendancePage } from "@/components/StaffAttendancePage";
import { CashflowTrackingPage } from "@/components/CashflowTrackingPage";
import { InvoiceDetailPanel } from "@/components/InvoiceDetailPanel";
import { exportMonthlyAccountingPack } from "@/lib/exportAccountingExcel";
import { openStandardPrint, printStandardSlip, printStandardBpjs, printStandardPph21, printStandardInvoice } from "@/lib/printStandardReports";
import {
  demoAccountBalances,
  demoAttendance,
  demoInvoices,
  demoJournals,
  demoLeads,
  demoMonthlyReports,
  demoPackages,
  demoYearlyOperations,
  demoPayroll,
  demoProcurements,
  demoReport,
  demoSessions,
  demoStudents,
  demoTaxRows,
  demoUser,
  type DemoInvoice,
  type DemoLeadStatus,
} from "@/demoData";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BadgeDollarSign,
  Bell,
  BookOpen,
  CalendarCheck,
  BookOpenCheck,
  CalendarClock,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileBarChart,
  FileText,
  GraduationCap,
  House,
  LayoutDashboard,
  Menu,
  Megaphone,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Receipt,
  Search,
  Send,
  ScanLine,
  ShieldCheck,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  UserRound,
  ReceiptText,
  Users,
  Upload,
  WalletCards,
  X,
} from "lucide-react";

const logoUrl = "/kiddles-logo.jpeg";

type PageKey =
  | "dashboard"
  | "tasks"
  | "crm"
  | "schedule"
  | "attendance"
  | "scan"
  | "students"
  | "billing"
  | "procurement"
  | "finance"
  | "reports"
  | "tax"
  | "portal"
  | "staffAttendance"
  | "cashflow"
  | "settings";
type ModalKey = "lead" | "student" | "invoice" | "expense" | "class" | null;
type Tone = "pink" | "lime" | "blue" | "orange" | "ink";

type NavItem = {
  key: PageKey;
  label: string;
  icon: LucideIcon;
  badge?: string;
};

const navSections: { title: string; items: NavItem[] }[] = [
  {
    title: "Utama",
    items: [
      { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { key: "tasks", label: "Tugas Hari Ini", icon: ClipboardList, badge: "7" },
    ],
  },
  {
    title: "Operasional",
    items: [
      { key: "crm", label: "Pendaftaran & CRM", icon: UserPlus, badge: "12" },
      { key: "schedule", label: "Jadwal & Kelas", icon: CalendarDays },
      { key: "attendance", label: "Absensi", icon: ClipboardCheck, badge: "3" },
      { key: "scan", label: "Scan QR", icon: ScanLine },
      { key: "staffAttendance", label: "Absensi Karyawan", icon: ShieldCheck },
      { key: "students", label: "Murid", icon: GraduationCap },
    ],
  },
  {
    title: "Keuangan",
    items: [
      { key: "billing", label: "Invoice & Pembayaran", icon: Receipt, badge: "8" },
      { key: "procurement", label: "Procurement & Akuntansi", icon: ClipboardList },
      { key: "finance", label: "Keuangan & Laporan", icon: CircleDollarSign },
      { key: "cashflow", label: "Piutang & Cashflow", icon: WalletCards },
      { key: "reports", label: "Laporan Bulanan", icon: FileBarChart },
      { key: "tax", label: "Pajak Indonesia", icon: FileSpreadsheet },
    ],
  },
  {
    title: "Lainnya",
    items: [
      { key: "portal", label: "Portal Murid", icon: BookOpenCheck },
      { key: "settings", label: "Pengaturan", icon: Settings2 },
    ],
  },
];

const leads = [
  { name: "Kezia Anindya", guardian: "Diana Pratiwi", program: "Kinder", date: "16 Okt", source: "Instagram", tone: "pink" as Tone },
  { name: "Rafael Wijaya", guardian: "Maya Wijaya", program: "Primary", date: "17 Okt", source: "Referral", tone: "blue" as Tone },
  { name: "Nathaniel Lim", guardian: "Andre Lim", program: "Teens", date: "18 Okt", source: "Website", tone: "orange" as Tone },
  { name: "Alya Zahra", guardian: "Rina Sari", program: "Conversation", date: "19 Okt", source: "Walk-in", tone: "lime" as Tone },
  { name: "Jonathan Kurniawan", guardian: "Sinta Kurniawan", program: "Primary", date: "20 Okt", source: "Google", tone: "blue" as Tone },
  { name: "Michelle Tan", guardian: "Robert Tan", program: "Dewasa/HSK", date: "21 Okt", source: "WhatsApp", tone: "pink" as Tone },
];

const students = [
  { name: "Nadine Putri", initials: "NP", program: "Kinder", guardian: "Ria Putri", sessions: 4, status: "Aktif", tone: "pink" as Tone, last: "15 Okt 2026" },
  { name: "William Hartono", initials: "WH", program: "Primary", guardian: "Sari Hartono", sessions: 8, status: "Aktif", tone: "blue" as Tone, last: "14 Okt 2026" },
  { name: "Gabriel Santoso", initials: "GS", program: "Teens", guardian: "Diana Santoso", sessions: 2, status: "Hampir habis", tone: "orange" as Tone, last: "13 Okt 2026" },
  { name: "Mikaela Lestari", initials: "ML", program: "Primary", guardian: "Riko Lestari", sessions: 11, status: "Aktif", tone: "lime" as Tone, last: "15 Okt 2026" },
  { name: "Felicia Huang", initials: "FH", program: "Conversation", guardian: "Felicia Huang", sessions: 6, status: "Aktif", tone: "pink" as Tone, last: "12 Okt 2026" },
  { name: "Darren Wijaya", initials: "DW", program: "Dewasa/HSK", guardian: "Darren Wijaya", sessions: 1, status: "Hampir habis", tone: "orange" as Tone, last: "10 Okt 2026" },
  { name: "Clarissa Tanu", initials: "CT", program: "Kinder", guardian: "Maya Tanu", sessions: 7, status: "Cuti", tone: "blue" as Tone, last: "01 Okt 2026" },
];

const classes = [
  { time: "08:30", duration: "60 mnt", name: "Kinder A — K1", program: "Kinder", teacher: "Bu Agnes", room: "Ruang 02", seats: "5/8", color: "pink" as Tone },
  { time: "10:00", duration: "90 mnt", name: "Primary B — P2", program: "Primary", teacher: "Kak Daniel", room: "Ruang 03", seats: "7/8", color: "blue" as Tone },
  { time: "13:30", duration: "60 mnt", name: "Teens Starter", program: "Teens", teacher: "Kak Vania", room: "Online", seats: "4/6", color: "orange" as Tone },
  { time: "16:00", duration: "60 mnt", name: "Conversation Club", program: "Conversation", teacher: "Bu Agnes", room: "Ruang 01", seats: "6/8", color: "lime" as Tone },
  { time: "16:00", duration: "60 mnt", name: "Kelas pengganti — Kinder", program: "Kinder", teacher: "Bu Agnes", room: "Ruang 02", seats: "3/6", color: "pink" as Tone },
  { time: "18:30", duration: "90 mnt", name: "HSK 3 Preparation", program: "Dewasa/HSK", teacher: "Kak Daniel", room: "Online", seats: "5/6", color: "blue" as Tone },
];

const invoices = [
  { id: "INV-KL-2610148", student: "Nadine Putri", package: "Kinder Term 4", amount: 1850000, due: "18 Okt 2026", status: "Jatuh tempo", tone: "orange" as Tone },
  { id: "INV-KL-2610149", student: "William Hartono", package: "Primary Term 4", amount: 2200000, due: "20 Okt 2026", status: "Belum bayar", tone: "blue" as Tone },
  { id: "INV-KL-2610138", student: "Mikaela Lestari", package: "Primary Term 4", amount: 2200000, due: "12 Okt 2026", status: "Lunas", tone: "lime" as Tone },
  { id: "INV-KL-2610135", student: "Gabriel Santoso", package: "Teens Monthly", amount: 1200000, due: "10 Okt 2026", status: "Sebagian", tone: "pink" as Tone },
  { id: "INV-KL-2610128", student: "Felicia Huang", package: "Conversation 8x", amount: 1600000, due: "05 Okt 2026", status: "Lunas", tone: "lime" as Tone },
];

const expenseItems = [
  { label: "Honor guru — September", category: "Honor guru", amount: 7850000, date: "30 Sep 2026", tone: "pink" as Tone },
  { label: "Sewa ruko Oktober", category: "Sewa", amount: 4200000, date: "01 Okt 2026", tone: "orange" as Tone },
  { label: "Internet & listrik", category: "Listrik/internet", amount: 1280000, date: "03 Okt 2026", tone: "blue" as Tone },
  { label: "Flyer trial class", category: "Marketing", amount: 650000, date: "07 Okt 2026", tone: "lime" as Tone },
];

const todayTasks = [
  { id: "task-1", role: "Admin", priority: "Terlambat", title: "Follow-up Kezia Anindya", detail: "Lead baru masuk 26 jam lalu · SLA 24 jam", target: "crm", tone: "pink" as Tone },
  { id: "task-2", role: "Admin", priority: "Hari ini", title: "Konfirmasi 3 trial minggu ini", detail: "Trial pertama pukul 10:00 · kirim pengingat orang tua", target: "crm", tone: "orange" as Tone },
  { id: "task-3", role: "Admin", priority: "Prioritas", title: "Tawarkan perpanjangan ke Gabriel", detail: "Sisa 2 sesi · status paket hampir habis", target: "students", tone: "lime" as Tone },
  { id: "task-4", role: "Admin", priority: "Jatuh tempo", title: "Tindak lanjuti invoice INV-KL-2610148", detail: "Nadine Putri · Rp 1.850.000 · jatuh tempo hari ini", target: "billing", tone: "blue" as Tone },
  { id: "task-5", role: "Guru", priority: "Hari ini", title: "Isi absensi Primary B — P2", detail: "7 murid terjadwal · Kak Daniel · pukul 10:00", target: "attendance", tone: "blue" as Tone },
  { id: "task-6", role: "Guru", priority: "Belum diisi", title: "Catat materi kelas Kinder A", detail: "Pertemuan selesai 2 jam lalu · catatan materi wajib", target: "attendance", tone: "pink" as Tone },
  { id: "task-7", role: "Owner", priority: "Ringkasan", title: "Periksa bentrok jadwal Bu Agnes", detail: "Ruang 01 dan Ruang 02 · Jumat 16:00", target: "schedule", tone: "orange" as Tone },
];

const money = (value: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

const timeLabel = (date: Date) => new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(date);
const dayLabel = (date: Date) => new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "2-digit", month: "short" }).format(date);

const shortMoney = (value: number) => {
  if (value >= 1000000) return `Rp ${(value / 1000000).toFixed(1).replace(".", ",")} jt`;
  return money(value);
};

const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character);

function openPrintDocument(title: string, content: string) {
  return openStandardPrint(title, content);
}


function printInvoice(invoice: { id: string | number; student: string; package: string; amount: number; due: string; status: string }): boolean {
  return printStandardInvoice(money, escapeHtml, {
    id: String(invoice.id),
    student: invoice.student,
    packageName: invoice.package,
    amount: invoice.amount,
    due: invoice.due,
    status: invoice.status,
  });
}


function printPayroll(name: string, period: string, gross: number, tax: number, deductions: number) {
  // Template standar (BPJS + PPh 21 TER). Parameter gross/tax/deductions di-map ke dummy layout;
  // honor memakai gross agar tetap bisa dipanggil dari UI lama.
  const honor = gross > 0 ? Math.max(0, gross - 500000) : 9000000;
  const tunjangan = gross > 0 ? Math.min(500000, gross) : 500000;
  const ok = printStandardSlip(money, escapeHtml, {
    name: name || "Kak Sari Wijaya",
    period: period || "November 2026",
    honor: honor || 9000000,
    tunjangan: gross > 0 ? 500000 : 500000,
    sessionsNote: gross > 0 ? `Honor bruto ${money(gross)} (data UI)` : "36 sesi × Rp 250.000",
    terRate: gross > 0 && tax > 0 ? Math.min(0.05, tax / Math.max(gross, 1)) : 0.015,
  });
  return ok;
}

function printDummyBpjsReport(period = "November 2026") {
  return printStandardBpjs(money, escapeHtml, period);
}

function printDummyPph21Report(period = "November 2026") {
  return printStandardPph21(money, escapeHtml, period);
}


const pathByPage: Record<PageKey, string> = {
  dashboard: "/",
  tasks: "/tasks",
  crm: "/crm",
  schedule: "/schedule",
  attendance: "/attendance",
  scan: "/scan-qr",
  students: "/students",
  billing: "/billing",
  procurement: "/procurement",
  finance: "/finance",
  reports: "/reports",
  tax: "/tax",
  portal: "/portal",
  staffAttendance: "/staff-attendance",
  cashflow: "/cashflow",
  settings: "/settings",
};

const pageFromPath = (path: string): PageKey => {
  const entry = (Object.entries(pathByPage) as [PageKey, string][]).find(([, value]) => value === path);
  return entry?.[0] ?? "dashboard";
};

function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand-lockup ${compact ? "brand-lockup--compact" : ""}`}>
      <div className="brand-image-wrap">
        <img src={logoUrl} alt="Kiddles — Kids Learning Chinese" />
      </div>
      {!compact && (
        <div className="branch-lockup">
          <span>Learning center operations</span>
          <strong>BSD · Tangerang</strong>
        </div>
      )}
    </div>
  );
}

function Avatar({ initials, tone = "pink", size = "md" }: { initials: string; tone?: Tone; size?: "sm" | "md" | "lg" }) {
  return <span className={`avatar avatar--${tone} avatar--${size}`}>{initials}</span>;
}

function StatusPill({ children, tone = "blue" }: { children: React.ReactNode; tone?: Tone }) {
  return <span className={`status-pill status-pill--${tone}`}>{children}</span>;
}

function KpiCard({ label, value, detail, trend, tone, icon: Icon }: { label: string; value: string; detail: string; trend: string; tone: Tone; icon: LucideIcon }) {
  const positive = trend.startsWith("+");
  return (
    <div className={`kpi-card kpi-card--${tone}`}>
      <div className="kpi-topline">
        <span className="kpi-label">{label}</span>
        <span className="kpi-icon"><Icon size={17} strokeWidth={2.2} /></span>
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-footer">
        <span className={`trend ${positive ? "trend--up" : "trend--down"}`}>{positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />} {trend}</span>
        <span className="kpi-detail">{detail}</span>
      </div>
    </div>
  );
}

function SectionHeader({ eyebrow, title, description, action, onAction }: { eyebrow?: string; title: string; description?: string; action?: string; onAction?: () => void }) {
  return (
    <div className="section-header">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && onAction && <button className="button button--dark" onClick={onAction}>{action}<ChevronRight size={16} /></button>}
    </div>
  );
}

function Dashboard({ onAction, onNavigate }: { onAction: (modal: Exclude<ModalKey, null>) => void; onNavigate: (page: PageKey) => void }) {
  return (
    <div className="page-stack">
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="eyebrow eyebrow--light">Jumat, 16 Oktober 2026</span>
          <h1>Selamat pagi, Kak Sarah.</h1>
          <p>Semua yang perlu Anda tahu untuk membuat operasional KIDDLES BSD berjalan lancar hari ini.</p>
          <div className="welcome-actions">
            <button className="button button--white" onClick={() => onAction("lead")}><Plus size={16} /> Tambah calon murid</button>
            <button className="button button--translucent" onClick={() => onNavigate("schedule")}><CalendarDays size={16} /> Lihat jadwal hari ini</button>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit art-orbit--one" />
          <div className="art-orbit art-orbit--two" />
          <div className="art-card art-card--orange">你好</div>
          <div className="art-card art-card--lime">学</div>
          <div className="art-dot art-dot--pink" />
          <div className="art-dot art-dot--blue" />
          <Sparkles className="art-spark" size={27} />
        </div>
      </section>

      <div className="kpi-grid">
        <KpiCard label="Murid aktif" value="86" detail="vs 82 bulan lalu" trend="+4,8%" tone="pink" icon={GraduationCap} />
        <KpiCard label="Murid baru" value="12" detail="7 dari trial class" trend="+20%" tone="blue" icon={UserPlus} />
        <KpiCard label="Omzet bulan ini" value="Rp 28,6 jt" detail="Target Rp 32 jt" trend="+12,4%" tone="orange" icon={BadgeDollarSign} />
        <KpiCard label="Piutang" value="Rp 6,4 jt" detail="8 invoice perlu ditindak" trend="-8,2%" tone="lime" icon={WalletCards} />
      </div>

      <div className="content-grid content-grid--wide">
        <section className="panel revenue-panel">
          <SectionHeader eyebrow="Performance" title="Omzet bulan ini" description="Pemasukan terverifikasi · Oktober 2026" action="Lihat laporan" onAction={() => onNavigate("finance")} />
          <div className="revenue-overview"><strong>Rp 28.640.000</strong><span className="trend trend--up"><ArrowUpRight size={14} /> 12,4% vs bulan lalu</span></div>
          <div className="bar-chart" aria-label="Grafik omzet per minggu">
            {[42, 58, 51, 74, 66, 83, 71, 92, 78, 88, 84, 96].map((height, index) => (
              <div className="bar-column" key={index}>
                <span className={`bar-fill ${index === 11 ? "bar-fill--active" : ""}`} style={{ height: `${height}%` }} />
                {(index === 0 || index === 3 || index === 6 || index === 9 || index === 11) && <span>{["1 Okt", "8 Okt", "15 Okt", "22 Okt", "30 Okt"][Math.floor(index / 3)]}</span>}
              </div>
            ))}
          </div>
        </section>

        <section className="panel utilization-panel">
          <SectionHeader eyebrow="Kelas" title="Utilisasi kursi" description="Total 6 kelas aktif" />
          <div className="donut-row">
            <div className="donut-chart"><div><strong>78%</strong><span>terisi</span></div></div>
            <div className="donut-legend">
              <div><i className="legend-dot legend-dot--pink" /><span>Primary</span><strong>84%</strong></div>
              <div><i className="legend-dot legend-dot--blue" /><span>Kinder</span><strong>76%</strong></div>
              <div><i className="legend-dot legend-dot--orange" /><span>Teens/HSK</span><strong>71%</strong></div>
            </div>
          </div>
          <div className="mini-insight"><Sparkles size={15} /><span>Ruang 03 hampir penuh. Ada 1 kursi tersisa di Primary B.</span></div>
        </section>
      </div>

      <div className="content-grid content-grid--two-thirds">
        <section className="panel agenda-panel">
          <SectionHeader eyebrow="Agenda" title="Jadwal hari ini" description="5 kelas · 20 murid terjadwal" action="Buka kalender" onAction={() => onNavigate("schedule")} />
          <div className="agenda-list">
            {classes.slice(0, 4).map((item) => (
              <div className="agenda-row" key={item.name}>
                <div className="agenda-time"><strong>{item.time}</strong><span>{item.duration}</span></div>
                <div className={`program-mark program-mark--${item.color}`} />
                <div className="agenda-main"><strong>{item.name}</strong><span>{item.teacher} · {item.room}</span></div>
                <div className="agenda-seats"><span>{item.seats}</span><small>kursi</small></div>
                <button className="icon-button" aria-label={`Detail ${item.name}`}><MoreHorizontal size={18} /></button>
              </div>
            ))}
          </div>
        </section>

        <section className="panel alerts-panel">
          <SectionHeader eyebrow="Perlu perhatian" title="Peringatan" description="Tindakan yang sebaiknya selesai hari ini" />
          <div className="alert-list">
            <button className="alert-row" onClick={() => onNavigate("billing")}><span className="alert-icon alert-icon--orange"><WalletCards size={17} /></span><span><strong>8 invoice jatuh tempo</strong><small>Prioritas · total Rp 6,4 jt</small></span><ChevronRight size={17} /></button>
            <button className="alert-row" onClick={() => onNavigate("crm")}><span className="alert-icon alert-icon--pink"><UserPlus size={17} /></span><span><strong>3 trial belum dikonfirmasi</strong><small>Trial pertama pukul 10:00</small></span><ChevronRight size={17} /></button>
            <button className="alert-row" onClick={() => onNavigate("students")}><span className="alert-icon alert-icon--lime"><BookOpenCheck size={17} /></span><span><strong>5 paket hampir habis</strong><small>Hubungi orang tua minggu ini</small></span><ChevronRight size={17} /></button>
            <button className="alert-row" onClick={() => onNavigate("schedule")}><span className="alert-icon alert-icon--blue"><AlertTriangle size={17} /></span><span><strong>1 bentrok guru terdeteksi</strong><small>Bu Agnes · Ruang 01 & 02 · 16:00</small></span><ChevronRight size={17} /></button>
          </div>
        </section>
      </div>

      <section className="panel leads-snapshot">
        <SectionHeader eyebrow="CRM snapshot" title="Pendaftar terbaru" description="Lead yang masuk dalam 7 hari terakhir" action="Buka CRM" onAction={() => onNavigate("crm")} />
        <div className="snapshot-table-wrap">
          <table className="data-table">
            <thead><tr><th>Calon murid</th><th>Program</th><th>Sumber</th><th>Trial</th><th>Status</th><th /></tr></thead>
            <tbody>
              {leads.slice(0, 4).map((lead) => <tr key={lead.name}><td><div className="person-cell"><Avatar initials={lead.name.split(" ").map((part) => part[0]).join("").slice(0, 2)} tone={lead.tone} /><span><strong>{lead.name}</strong><small>{lead.guardian}</small></span></div></td><td>{lead.program}</td><td>{lead.source}</td><td>{lead.date}</td><td><StatusPill tone={lead.tone}>Baru</StatusPill></td><td><button className="icon-button"><MoreHorizontal size={18} /></button></td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function TasksPage({ role, onNavigate, onNotify }: { role: string; onNavigate: (page: PageKey) => void; onNotify: (message: string) => void }) {
  const [done, setDone] = useState<string[]>([]);
  const visibleTasks = todayTasks.filter((task) => role === "Owner" || role === "Murid/Orang Tua" ? task.role === role || task.role === "Admin" : task.role === role);
  const complete = (taskId: string) => {
    setDone((current) => current.includes(taskId) ? current : [...current, taskId]);
    onNotify("Tugas ditandai selesai untuk sesi ini.");
  };
  return <div className="page-stack">
    <SectionHeader eyebrow="Workflow operasional" title="Tugas Hari Ini" description="Pekerjaan yang perlu diselesaikan berdasarkan peran dan prioritas." />
    <section className="tasks-intro panel">
      <div><span className="eyebrow">{role}</span><h3>{visibleTasks.filter((task) => !done.includes(task.id)).length} tugas masih terbuka</h3><p>Setiap tugas mengarah langsung ke modul yang perlu ditindaklanjuti.</p></div>
      <div className="tasks-summary"><strong>{done.length}</strong><span>selesai sesi ini</span></div>
    </section>
    <div className="task-list">
      {visibleTasks.map((task) => {
        const isDone = done.includes(task.id);
        return <article className={`task-card ${isDone ? "task-card--done" : ""}`} key={task.id}>
          <span className={`task-icon task-icon--${task.tone}`}><ClipboardList size={18} /></span>
          <div className="task-copy"><div className="task-meta"><span className={`task-priority task-priority--${task.tone}`}>{task.priority}</span><span>{task.role}</span></div><strong>{task.title}</strong><p>{task.detail}</p></div>
          <div className="task-actions">{!isDone && <button className="button button--soft" onClick={() => onNavigate(task.target as PageKey)}>Buka tindakan <ChevronRight size={15} /></button>}<button className={`button ${isDone ? "button--outline" : "button--dark"}`} onClick={() => complete(task.id)}>{isDone ? <><Check size={15} /> Selesai</> : "Tandai selesai"}</button></div>
        </article>;
      })}
    </div>
  </div>;
}

type HomeIconItem = { label: string; helper: string; icon: LucideIcon; tone: Tone; page?: PageKey; badge?: string; primary?: boolean };

const roleLabel: Record<string, string> = { Owner: "Owner Cabang", Admin: "Admin Operasional", Guru: "Guru / Teacher", "Murid/Orang Tua": "Orang Tua / Parent" };

const homeItemsByRole: Record<string, HomeIconItem[]> = {
  Owner: [
    { label: "Dashboard", helper: "Ringkasan", icon: LayoutDashboard, tone: "pink", page: "dashboard" },
    { label: "Pendaftaran", helper: "12 lead", icon: UserPlus, tone: "pink", page: "crm" },
    { label: "Murid aktif", helper: "86 murid", icon: GraduationCap, tone: "lime", page: "students" },
    { label: "Jadwal", helper: "6 kelas", icon: CalendarDays, tone: "blue", page: "schedule" },
    { label: "Absensi", helper: "3 belum", icon: ClipboardCheck, tone: "lime", page: "attendance", badge: "3" },
    { label: "Scan QR", helper: "Kelas aktif", icon: ScanLine, tone: "pink", page: "scan", primary: true },
    { label: "Absensi staf", helper: "GPS + selfie", icon: ShieldCheck, tone: "blue", page: "staffAttendance" },
    { label: "Invoice", helper: "8 perlu aksi", icon: ReceiptText, tone: "orange", page: "billing", badge: "8" },
    { label: "Procurement", helper: "Belanja & jurnal", icon: ClipboardList, tone: "blue", page: "procurement" },
    { label: "Keuangan", helper: "Omzet & laba", icon: CircleDollarSign, tone: "orange", page: "finance" },
    { label: "Buku besar", helper: "Neraca & akun", icon: BookOpen, tone: "ink", page: "procurement" },
    { label: "Laporan", helper: "Insight cabang", icon: FileBarChart, tone: "blue", page: "finance" },
    { label: "Laporan bulanan", helper: "Unduh PDF", icon: FileBarChart, tone: "lime", page: "reports" },
    { label: "Pajak Indonesia", helper: "PPh & PPN", icon: FileSpreadsheet, tone: "orange", page: "tax" },
    { label: "Payroll", helper: "4 guru", icon: WalletCards, tone: "orange", page: "finance" },
    { label: "Tugas", helper: "7 terbuka", icon: ClipboardList, tone: "orange", page: "tasks", badge: "7" },
    { label: "Pengumuman", helper: "2 draft", icon: Megaphone, tone: "pink", page: "settings" },
    { label: "Pengaturan", helper: "Cabang", icon: Settings2, tone: "ink", page: "settings" },
  ],
  Admin: [
    { label: "Pendaftaran", helper: "12 lead", icon: UserPlus, tone: "pink", page: "crm" },
    { label: "Murid", helper: "86 aktif", icon: GraduationCap, tone: "lime", page: "students" },
    { label: "Invoice", helper: "8 perlu aksi", icon: ReceiptText, tone: "orange", page: "billing", badge: "8" },
    { label: "Pembayaran", helper: "3 bukti", icon: WalletCards, tone: "blue", page: "billing", badge: "3" },
    { label: "Jadwal", helper: "6 kelas", icon: CalendarDays, tone: "blue", page: "schedule" },
    { label: "Absensi", helper: "3 belum", icon: ClipboardCheck, tone: "lime", page: "attendance", badge: "3" },
    { label: "Scan QR", helper: "Kelas aktif", icon: ScanLine, tone: "pink", page: "scan", primary: true },
    { label: "Tugas", helper: "7 terbuka", icon: ClipboardList, tone: "orange", page: "tasks", badge: "7" },
    { label: "Procurement", helper: "Belanja & jurnal", icon: ClipboardList, tone: "blue", page: "procurement" },
    { label: "Keuangan", helper: "Neraca & laba", icon: CircleDollarSign, tone: "orange", page: "finance" },
    { label: "Laporan bulanan", helper: "Unduh PDF", icon: FileBarChart, tone: "lime", page: "reports" },
    { label: "Pajak", helper: "PPh & PPN", icon: FileSpreadsheet, tone: "orange", page: "tax" },
    { label: "Pengumuman", helper: "Cabang", icon: Megaphone, tone: "blue", page: "settings" },
    { label: "Laporan", helper: "Keuangan", icon: FileBarChart, tone: "ink", page: "finance" },
  ],
  Guru: [
    { label: "Jadwal Saya", helper: "3 kelas", icon: CalendarDays, tone: "blue", page: "schedule" },
    { label: "Kelas berikutnya", helper: "10:00", icon: CalendarCheck, tone: "orange", page: "schedule" },
    { label: "Scan QR", helper: "Kelas aktif", icon: ScanLine, tone: "pink", page: "scan", primary: true },
    { label: "Absensi", helper: "7 murid", icon: ClipboardCheck, tone: "lime", page: "attendance" },
    { label: "Catatan materi", helper: "1 belum", icon: BookOpen, tone: "blue", page: "attendance" },
    { label: "Evaluasi", helper: "Minggu ini", icon: FileText, tone: "orange", page: "students" },
  ],
  "Murid/Orang Tua": [
    { label: "Jadwal anak", helper: "Besok 08:30", icon: CalendarDays, tone: "blue", page: "schedule" },
    { label: "Sisa course", helper: "6 sesi", icon: BookOpenCheck, tone: "lime", page: "portal" },
    { label: "Absensi", helper: "96% hadir", icon: ClipboardCheck, tone: "pink", page: "portal" },
    { label: "Invoice", helper: "Rp1.000.000", icon: ReceiptText, tone: "orange", page: "billing" },
    { label: "Rapor", helper: "Terbaru", icon: FileText, tone: "blue", page: "portal" },
    { label: "Pengumuman", helper: "2 baru", icon: Megaphone, tone: "pink", page: "portal", badge: "2" },
  ],
};

const homeAnnouncements = [
  { label: "Penting", title: "Perubahan jadwal kelas Primary B", detail: "Jumat, 24 Oktober pindah ke Ruang 02.", date: "Hari ini", tone: "pink" as Tone },
  { label: "Informasi", title: "KIDDLES BSD libur pada 28 Oktober", detail: "Kelas pengganti akan diinformasikan Admin.", date: "Kemarin", tone: "blue" as Tone },
  { label: "Promo", title: "Program Conversation Club dibuka", detail: "Ajak keluarga mencoba kelas trial minggu ini.", date: "14 Okt", tone: "lime" as Tone },
];

type DetectorResult = { rawValue?: string };
type DetectorInstance = { detect: (source: HTMLVideoElement) => Promise<DetectorResult[]> };
type DetectorConstructor = new (options?: { formats?: string[] }) => DetectorInstance;

function ScanQrPage({ onNotify }: { onNotify: (message: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const [cameraState, setCameraState] = useState<"idle" | "starting" | "active" | "blocked">("idle");
  const [scanMessage, setScanMessage] = useState("Kamera belum dinyalakan.");
  const [manualCode, setManualCode] = useState("");
  const [lastCode, setLastCode] = useState("");
  const sessionsQuery = trpc.domain.schedule.upcoming.useQuery(undefined, { retry: false });
  const activeSession = sessionsQuery.data?.find((session) => {
    const now = Date.now();
    return session.qrStatus === "active" && new Date(session.startsAt).getTime() <= now && now <= new Date(session.endsAt).getTime();
  });
  const recordAttendance = trpc.domain.attendance.recordByQrToken.useMutation({
    onSuccess: (result) => {
      setScanMessage(result.duplicate ? "Murid sudah tercatat pada sesi ini; saldo tidak dikurangi lagi." : "Kehadiran berhasil dicatat dan sisa sesi diperbarui.");
      onNotify(result.duplicate ? "Scan ulang terdeteksi. Absensi tetap satu kali." : "Absensi berhasil dicatat.");
    },
    onError: (error) => setScanMessage(error.message || "QR belum dapat divalidasi. Pastikan sesi aktif dan Anda berwenang."),
  });

  const stopCamera = () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraState("idle");
  };

  useEffect(() => () => stopCamera(), []);

  const acceptCode = (value: string) => {
    const normalized = value.trim();
    if (!normalized) {
      setScanMessage("Masukkan kode QR atau nomor induk murid.");
      return;
    }
    if (!activeSession) {
      setScanMessage("Belum ada sesi QR aktif pada jam kelas ini. Buka QR dari Jadwal saat kelas berlangsung.");
      return;
    }
    setLastCode(normalized);
    setScanMessage("QR terdeteksi. Memvalidasi kehadiran...");
    recordAttendance.mutate({ sessionId: activeSession.id, token: normalized, status: "present" });
  };

  const scanFrame = async (detector: DetectorInstance) => {
    const video = videoRef.current;
    if (!video || !streamRef.current) return;
    try {
      if (video.readyState >= 2) {
        const result = await detector.detect(video);
        if (result[0]?.rawValue) {
          acceptCode(result[0].rawValue);
          stopCamera();
          return;
        }
      }
    } catch {
      setScanMessage("Kamera aktif. Arahkan QR murid ke bingkai scanner.");
    }
    frameRef.current = requestAnimationFrame(() => void scanFrame(detector));
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState("blocked");
      setScanMessage("Browser ini tidak mendukung akses kamera. Gunakan input manual.");
      return;
    }
    if (!activeSession) {
      setScanMessage("Belum ada sesi QR aktif pada jam kelas ini.");
      return;
    }
    setCameraState("starting");
    setScanMessage("Meminta izin kamera...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      if (!videoRef.current) return;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setCameraState("active");
      setScanMessage("Kamera aktif. Arahkan QR murid ke bingkai scanner.");
      const Detector = (window as Window & { BarcodeDetector?: DetectorConstructor }).BarcodeDetector;
      if (Detector) void scanFrame(new Detector({ formats: ["qr_code"] }));
      else setScanMessage("Kamera aktif, tetapi browser belum mendukung deteksi QR otomatis. Gunakan input manual.");
    } catch {
      setCameraState("blocked");
      setScanMessage("Akses kamera ditolak atau belum tersedia. Izinkan kamera pada browser HTTPS, lalu coba lagi.");
    }
  };

  return <div className="page-stack scanner-page">
    <SectionHeader eyebrow="Absensi bertahap · Tahap 1" title="Scan QR Murid" description="Buka kamera, arahkan ke QR murid, lalu siapkan kode untuk validasi sesi." />
    <div className="scanner-layout">
      <section className="scanner-card panel">
        <div className="scanner-video-wrap"><video ref={videoRef} className="scanner-video" muted playsInline /><div className="scanner-frame"><span /><span /><span /><span /></div>{cameraState !== "active" && <div className="scanner-placeholder"><Camera size={32} /><strong>{cameraState === "starting" ? "Menyiapkan kamera..." : "Kamera siap digunakan"}</strong><small>{scanMessage}</small></div>}</div>
        <div className="scanner-status"><span className={`status-dot status-dot--${cameraState === "active" ? "live" : "idle"}`} /><span>{scanMessage}</span></div>
        <div className="scanner-actions"><button className="button button--dark" onClick={cameraState === "active" ? stopCamera : startCamera}>{cameraState === "active" ? "Matikan kamera" : "Buka kamera"}<Camera size={15} /></button><button className="button button--outline" onClick={() => { setManualCode(""); setLastCode(""); setScanMessage("Siap membaca QR berikutnya."); }}>Reset</button></div>
      </section>
      <aside className="scanner-side">
        <section className="scanner-session panel"><div className="scanner-session-head"><span className="home-kicker"><ShieldCheck size={14} /> Sesi aktif</span><StatusPill tone={activeSession ? "lime" : "orange"}>{activeSession ? "QR aktif" : "Tidak aktif"}</StatusPill></div><strong>{activeSession?.className ?? "Belum ada sesi"}</strong><p>{activeSession ? `${new Date(activeSession.startsAt).toLocaleString("id-ID")} · ${activeSession.room ?? "Ruang belum diatur"}` : "QR hanya tersedia pada jam kelas yang terjadwal"}</p><div className="scan-progress"><span><i style={{ width: activeSession ? "71%" : "0%" }} /></span><small>{activeSession ? "Sesi server tersedia untuk validasi" : "Buka QR dari Jadwal saat kelas berlangsung"}</small></div></section>
        <section className="scanner-manual panel"><span className="eyebrow">Fallback</span><h3>Masukkan token QR manual</h3><p>Dipakai jika kamera perangkat tidak tersedia atau QR rusak. Token QR tidak berisi data pribadi murid.</p><form onSubmit={(event) => { event.preventDefault(); acceptCode(manualCode); }}><input value={manualCode} onChange={(event) => setManualCode(event.target.value)} placeholder="Contoh: KBSQR.xxxxx" aria-label="Token QR murid" /><button className="button button--soft" type="submit" disabled={recordAttendance.isPending}>{recordAttendance.isPending ? "Memvalidasi..." : "Validasi token"}</button></form>{lastCode && <div className="scanner-result"><Check size={16} /><span><strong>{lastCode}</strong><small>{recordAttendance.isPending ? "Memvalidasi ke server" : "Hasil validasi tampil di status scanner"}</small></span></div>}</section>
      </aside>
    </div>
  </div>;
}

function HomeIconBase({ role, onNavigate, onNotify, onRoleChange, userName }: { role: string; onNavigate: (page: PageKey) => void; onNotify: (message: string) => void; onRoleChange: (nextRole: string) => void; userName: string }) {
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const items = homeItemsByRole[role] ?? homeItemsByRole.Owner;
  const announcement = homeAnnouncements[announcementIndex];
  const nextAnnouncement = (direction: number) => setAnnouncementIndex((current) => (current + direction + homeAnnouncements.length) % homeAnnouncements.length);
  const canScan = role === "Guru" || role === "Admin";
  const todo = role === "Guru"
    ? [{ title: "Primary B — P2", detail: "7 murid · Ruang 03 · Scan QR", time: "10:00", icon: CalendarCheck, tone: "blue" as Tone, page: "attendance" as PageKey }, { title: "Catat materi Kinder A", detail: "Pertemuan selesai · belum diisi", time: "12:00", icon: BookOpen, tone: "pink" as Tone, page: "attendance" as PageKey }, { title: "Evaluasi William Hartono", detail: "Mencapai 8 pertemuan", time: "Jumat", icon: FileText, tone: "orange" as Tone, page: "students" as PageKey }]
    : role === "Murid/Orang Tua"
      ? [{ title: "Nadine · Kinder A", detail: "Besok · Ruang 02 · 60 menit", time: "08:30", icon: CalendarCheck, tone: "blue" as Tone, page: "schedule" as PageKey }, { title: "Sisa course", detail: "Paket Kinder Term 4", time: "6 sesi", icon: BookOpenCheck, tone: "lime" as Tone, page: "portal" as PageKey }, { title: "Invoice berikutnya", detail: "Jatuh tempo 20 Okt 2026", time: "Rp1 jt", icon: ReceiptText, tone: "orange" as Tone, page: "billing" as PageKey }]
      : role === "Admin"
        ? [{ title: "Follow-up Kezia Anindya", detail: "Lead baru · SLA terlewati 2 jam", time: "Prioritas", icon: UserPlus, tone: "pink" as Tone, page: "crm" as PageKey }, { title: "3 bukti pembayaran", detail: "Menunggu verifikasi admin", time: "Hari ini", icon: WalletCards, tone: "blue" as Tone, page: "billing" as PageKey }, { title: "Primary B — P2", detail: "Absensi guru belum lengkap", time: "10:00", icon: ClipboardCheck, tone: "orange" as Tone, page: "attendance" as PageKey }, { title: "Gabriel · sisa 2 sesi", detail: "Tawarkan perpanjangan paket", time: "Aksi", icon: GraduationCap, tone: "lime" as Tone, page: "students" as PageKey }]
        : [{ title: "Ringkasan operasional", detail: "86 murid aktif · omzet Rp28,6 jt", time: "Hari ini", icon: LayoutDashboard, tone: "pink" as Tone, page: "finance" as PageKey }, { title: "Payroll guru", detail: "4 slip menunggu ditinjau", time: "Prioritas", icon: WalletCards, tone: "orange" as Tone, page: "finance" as PageKey }, { title: "Invoice & bukti bayar", detail: "8 invoice perlu perhatian", time: "Hari ini", icon: ReceiptText, tone: "blue" as Tone, page: "billing" as PageKey }, { title: "Bentrok jadwal Bu Agnes", detail: "Ruang 01 & 02 · Jumat 16:00", time: "Periksa", icon: AlertTriangle, tone: "lime" as Tone, page: "schedule" as PageKey }];
  return <div className="home-icon-base">
    <header className="home-base-header"><div className="home-brand"><img src={logoUrl} alt="KIDDLES — Kids Learning Chinese" /><span>KIDDLES BSD</span></div><div className="home-user"><div><strong>Selamat pagi, {userName}</strong><span>{roleLabel[role]} · West Village Business Park</span></div><label className="home-role-demo"><small>Akun aktif</small><strong>{roleLabel[role]}</strong></label><button className="icon-button notification-button" onClick={() => onNotify("Tidak ada notifikasi baru.")} aria-label="Notifikasi"><Bell size={19} /><i /></button><Avatar initials={userName.split(" ").map((part) => part[0]).join("").slice(0, 2) || "KB"} tone="pink" size="md" /></div></header>
    <div className="home-base-inner">
      <section className={`announcement-card announcement-card--${announcement.tone}`} onTouchStart={(event) => setTouchStart(event.changedTouches[0]?.clientX ?? null)} onTouchEnd={(event) => { if (touchStart === null) return; const delta = (event.changedTouches[0]?.clientX ?? touchStart) - touchStart; if (Math.abs(delta) > 35) nextAnnouncement(delta < 0 ? 1 : -1); setTouchStart(null); }}><div className="announcement-copy"><span className="home-kicker"><Megaphone size={13} /> Pengumuman · {announcement.date}</span><strong>{announcement.title}</strong><p>{announcement.detail}</p><button className="button button--white" onClick={() => onNotify("Pengumuman ditandai sudah dibaca.")}>Lihat detail <ChevronRight size={14} /></button></div><div className="announcement-controls"><button className="icon-button" onClick={() => nextAnnouncement(-1)} aria-label="Pengumuman sebelumnya">‹</button><span>{announcementIndex + 1} / {homeAnnouncements.length}</span><button className="icon-button" onClick={() => nextAnnouncement(1)} aria-label="Pengumuman berikutnya">›</button></div></section>
      <section className="home-section"><div className="home-section-head"><div><span className="eyebrow">Akses cepat</span><h2>Menu {roleLabel[role]}</h2></div><span className="home-section-note">Pilih aktivitas untuk mulai</span></div><div className="home-icon-grid">{items.map((item) => { const Icon = item.icon; return <button className={`home-icon-tile home-icon-tile--${item.tone} ${item.primary ? "home-icon-tile--primary" : ""}`} key={item.label} onClick={() => item.page ? onNavigate(item.page) : onNotify(`${item.label} segera tersedia.`)}><span className="home-icon-badge"><Icon size={20} /></span><strong>{item.label}</strong><small>{item.helper}</small>{item.badge && <em>{item.badge}</em>}</button>; })}</div></section>
      {canScan && <section className="scan-card"><div className="scan-card-icon"><ScanLine size={25} /></div><div className="scan-card-copy"><span className="home-kicker">Absensi kelas aktif</span><strong>Primary B — P2</strong><p>Hari ini · 10:00 · Ruang 03 · QR aktif sampai 11:45</p><div className="scan-progress"><span><i style={{ width: "71%" }} /></span><small>5 dari 7 murid sudah hadir</small></div></div><button className="button button--dark" onClick={() => onNavigate("scan")}>Buka kamera & Scan QR <ChevronRight size={15} /></button></section>}
      <section className="home-section"><div className="home-section-head"><div><span className="eyebrow">To-do & agenda</span><h2>Yang perlu dilakukan</h2></div><button className="button button--outline" onClick={() => onNavigate("tasks")}>Lihat semua <ChevronRight size={15} /></button></div><div className="home-todo-list">{todo.map((item) => { const Icon = item.icon; return <button className="home-todo-row" key={item.title} onClick={() => onNavigate(item.page)}><span className={`home-todo-icon home-todo-icon--${item.tone}`}><Icon size={17} /></span><span className="home-todo-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><b>{item.time}</b><ChevronRight size={16} /></button>; })}</div></section>
      <footer className="home-base-footer"><Sparkles size={15} /> Fun learning, clear operations · <strong>KIDDLES BSD</strong></footer>
    </div>
  </div>;
}

function CrmPage({ onAction, onNotify, query }: { onAction: (modal: Exclude<ModalKey, null>) => void; onNotify: (message: string) => void; query: string }) {
  const leadsQuery = trpc.domain.crm.list.useQuery(undefined, { retry: false });
  const updateStatus = trpc.domain.crm.updateStatus.useMutation({ onSuccess: () => { onNotify("Status lead diperbarui."); void leadsQuery.refetch(); }, onError: (error) => onNotify(error.message) });
  const convert = trpc.domain.crm.convertToStudent.useMutation({ onSuccess: (result) => { onNotify(result.duplicate ? "Lead sudah pernah dikonversi menjadi murid." : "Lead dikonversi menjadi murid aktif."); void leadsQuery.refetch(); }, onError: (error) => onNotify(error.message) });
  const statusLabels: Record<string, string> = { new: "Baru", contacted: "Dihubungi", trial_scheduled: "Trial dijadwalkan", trial_done: "Sudah trial", enrolled: "Daftar", lost: "Tidak jadi" };
  const columns = [{ key: "new", label: "Baru", tone: "pink" as Tone }, { key: "contacted", label: "Dihubungi", tone: "blue" as Tone }, { key: "trial_scheduled", label: "Trial dijadwalkan", tone: "orange" as Tone }, { key: "trial_done", label: "Sudah trial", tone: "lime" as Tone }, { key: "enrolled", label: "Daftar", tone: "lime" as Tone }, { key: "lost", label: "Tidak jadi", tone: "pink" as Tone }];
  const filtered = (leadsQuery.data ?? []).filter((lead) => `${lead.fullName} ${lead.guardianName} ${lead.program} ${lead.source}`.toLowerCase().includes(query.toLowerCase()));
  const setStatus = (leadId: number, status: string) => updateStatus.mutate({ leadId, status: status as "new" | "contacted" | "trial_scheduled" | "trial_done" | "enrolled" | "lost" });
  return <div className="page-stack"><SectionHeader eyebrow="Pendaftaran & CRM" title="Pipeline calon murid" description="Kelola lead dari kontak pertama sampai konversi menjadi murid. Data tersimpan di database." action="Tambah calon murid" onAction={() => onAction("lead")} /><div className="toolbar-row"><div className="filter-chips"><button className="filter-chip filter-chip--active">Semua <strong>{filtered.length}</strong></button><button className="filter-chip">Trial minggu ini</button><button className="filter-chip">Perlu follow-up</button></div><button className="button button--outline"><SlidersHorizontal size={15} /> Filter</button></div><div className="pipeline-grid">{columns.map((column) => { const items = filtered.filter((lead) => lead.status === column.key); return <div className="pipeline-column" key={column.key}><div className="pipeline-heading"><span className={`pipeline-dot pipeline-dot--${column.tone}`} /><strong>{column.label}</strong><span>{items.length}</span><button className="icon-button" onClick={() => onAction("lead")}><Plus size={16} /></button></div><div className="pipeline-cards">{items.map((lead) => <div className="lead-card" key={lead.id}><div className="lead-card-top"><Avatar initials={lead.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2)} tone={column.tone} size="sm" /><select className="lead-status-select" value={lead.status} onChange={(event) => setStatus(lead.id, event.target.value)} aria-label="Status lead">{columns.map((option) => <option key={option.key} value={option.key}>{option.label}</option>)}</select></div><strong>{lead.fullName}</strong><span className="lead-guardian">Orang tua: {lead.guardianName}</span><div className="lead-card-meta"><StatusPill tone={column.tone}>{lead.program}</StatusPill><span><CalendarClock size={13} /> {lead.trialAt ? new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(lead.trialAt)) : "Trial belum dijadwalkan"}</span></div><div className="lead-card-footer"><span>{lead.source}</span>{lead.status === "enrolled" ? <span className="text-lime">Sudah jadi murid</span> : <button onClick={() => convert.mutate({ leadId: lead.id, remainingSessions: 0 })}>Konversi ke murid <ChevronRight size={14} /></button>}</div></div>)}<button className="add-card-button" onClick={() => onAction("lead")}><Plus size={16} /> Tambah lead</button></div></div>; })}</div><div className="insight-banner"><Sparkles size={18} /><span><strong>Data pipeline tersimpan:</strong> setiap perubahan status dan konversi dicatat dalam activity log.</span><button onClick={() => onAction("lead")}>Catat follow-up <ChevronRight size={15} /></button></div></div>;
}

function SchedulePage({ onAction, onNotify }: { onAction: (modal: Exclude<ModalKey, null>) => void; onNotify?: (message: string) => void }) {
  const utils = trpc.useUtils();
  const sessionsQuery = trpc.domain.schedule.upcoming.useQuery(undefined, { retry: false });
  const sessions = sessionsQuery.data ?? [];
  const setQr = trpc.domain.schedule.setQrStatus.useMutation({
    onSuccess: async () => { await utils.domain.schedule.upcoming.invalidate(); onNotify?.("Status QR diperbarui."); },
    onError: (e) => onNotify?.(e.message),
  });
  const demoNow = trpc.domain.schedule.createDemoNow.useMutation({
    onSuccess: async () => { await utils.domain.schedule.upcoming.invalidate(); onNotify?.("Sesi demo aktif (±2 jam) siap untuk scan QR."); },
    onError: (e) => onNotify?.(e.message),
  });
  return <div className="page-stack"><SectionHeader eyebrow="Operasional" title="Jadwal & kelas" description="Sesi tersimpan di database. Buat sesi baru atau aktifkan QR untuk absensi murid." action="Tambah kelas" onAction={() => onAction("class")} /><div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}><button className="button button--dark" type="button" onClick={() => onAction("class")}><Plus size={15} /> Buat sesi kelas</button><button className="button button--soft" type="button" disabled={demoNow.isPending} onClick={() => demoNow.mutate()}>Buat sesi demo aktif sekarang (uji QR)</button></div><section className="panel schedule-panel"><div className="schedule-list">{sessions.map((item) => { const start = new Date(item.startsAt); const end = new Date(item.endsAt); const duration = Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000)); return <div className="schedule-row" key={item.id}><div className="schedule-time"><strong>{timeLabel(start)}</strong><span>{duration} mnt</span></div><div className="schedule-color schedule-color--blue" /><div className="schedule-main"><div><strong>{item.className}</strong><StatusPill tone={item.qrStatus === "active" ? "lime" : "blue"}>{item.program}</StatusPill></div><span>QR: {item.qrStatus} · {item.room ?? "Ruang TBD"}</span></div><div className="schedule-capacity"><span>{dayLabel(start)} · {timeLabel(start)}–{timeLabel(end)}</span><small>{item.status}</small></div><div style={{ display: "flex", gap: 6 }}>{item.qrStatus !== "active" ? <button className="button button--soft" type="button" onClick={() => setQr.mutate({ sessionId: item.id, qrStatus: "active" })}>Aktifkan QR</button> : <button className="button button--outline" type="button" onClick={() => setQr.mutate({ sessionId: item.id, qrStatus: "closed" })}>Tutup QR</button>}</div></div>; })}{!sessions.length && <div className="empty-table-state">Belum ada sesi. Buat sesi atau tekan "sesi demo aktif sekarang".</div>}</div></section></div>;
}

function AttendancePage({ onNotify }: { onNotify: (message: string) => void }) {
  const sessionsQuery = trpc.domain.schedule.upcoming.useQuery(undefined, { retry: false });
  const studentsQuery = trpc.domain.students.list.useQuery({ limit: 200 }, { retry: false });
  const record = trpc.domain.attendance.recordManual.useMutation({ onSuccess: (result) => { onNotify(result.duplicate ? "Murid sudah memiliki absensi pada sesi ini." : "Absensi tersimpan dan saldo sesi diperbarui."); }, onError: (error) => onNotify(error.message || "Absensi belum dapat disimpan.") });
  const [sessionId, setSessionId] = useState(0);
  const [checked, setChecked] = useState<Record<number, string>>({});
  const sessions = sessionsQuery.data ?? [];
  const attendanceStudents = (studentsQuery.data ?? []).filter((student) => student.status === "active");
  useEffect(() => { if (!sessionId && sessions[0]) setSessionId(sessions[0].id); }, [sessionId, sessions]);
  const activeSession = sessions.find((item) => item.id === sessionId) ?? sessions[0];
  const toggle = (studentId: number, status: string) => { const apiStatus = status === "Hadir" ? "present" : status === "Izin" ? "excused" : status === "Sakit" ? "sick" : "absent"; setChecked((current) => ({ ...current, [studentId]: status })); if (activeSession) record.mutate({ sessionId: activeSession.id, studentId, status: apiStatus }); };
  const markAllPresent = () => attendanceStudents.forEach((student) => toggle(student.id, "Hadir"));
  const completed = attendanceStudents.length > 0 && Object.keys(checked).length === attendanceStudents.length;
  const sessionTitle = activeSession ? `${activeSession.className} · ${new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(activeSession.startsAt))}` : "Belum ada sesi kelas";
  return <div className="page-stack"><SectionHeader eyebrow="Absensi database" title={`Absensi ${sessionTitle}`} description={activeSession ? `${activeSession.room ?? "Ruang belum ditentukan"} · Pilih status, lalu sistem menyimpan secara idempotent.` : "Buat sesi kelas terlebih dahulu untuk mulai absensi."} action="Simpan absensi" onAction={() => onNotify(completed ? "Absensi sesi sudah lengkap." : "Lengkapi status murid yang hadir di sesi ini.")} /><div className="attendance-overview"><div className="attendance-progress"><div className="progress-ring"><strong>{Object.keys(checked).length}</strong><span>/ {attendanceStudents.length} terisi</span></div><div><strong>{completed ? "Absensi lengkap" : "Absensi belum lengkap"}</strong><span>{activeSession ? "Status disimpan ke server saat dipilih." : "Tidak ada sesi aktif."}</span></div></div><div className="attendance-stats"><div><span>Hadir</span><strong className="text-lime">{Object.values(checked).filter((status) => status === "Hadir").length}</strong></div><div><span>Izin</span><strong className="text-blue">{Object.values(checked).filter((status) => status === "Izin").length}</strong></div><div><span>Sakit</span><strong className="text-orange">{Object.values(checked).filter((status) => status === "Sakit").length}</strong></div><div><span>Alpa</span><strong className="text-pink">{Object.values(checked).filter((status) => status === "Alpa").length}</strong></div></div></div><section className="panel attendance-panel"><div className="attendance-head"><div><strong>Daftar murid aktif</strong><span>Tap status yang sesuai. Scan ulang atau klik ulang tidak mengurangi saldo dua kali.</span></div><button className="button button--outline" onClick={markAllPresent} disabled={!activeSession}><Check size={15} /> Tandai semua hadir</button></div><div className="attendance-list">{attendanceStudents.map((student) => <div className="attendance-row" key={student.id}><div className="person-cell"><Avatar initials={student.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2)} tone="pink" /><span><strong>{student.fullName}</strong><small>{student.program} · sisa {student.remainingSessions} sesi</small></span></div><div className="attendance-actions">{["Hadir", "Izin", "Sakit", "Alpa"].map((status) => <button key={status} className={`attendance-button attendance-button--${status.toLowerCase()} ${checked[student.id] === status ? "is-selected" : ""}`} onClick={() => toggle(student.id, status)} disabled={!activeSession}>{checked[student.id] === status && <Check size={13} />}{status}</button>)}</div><button className="icon-button"><MoreHorizontal size={18} /></button></div>)}</div>{!attendanceStudents.length && <div className="empty-table-state">Belum ada murid aktif dari database.</div>}</section></div>;
}

function StudentsPage({ onAction, onNotify, query }: { onAction: (modal: Exclude<ModalKey, null>) => void; onNotify?: (message: string) => void; query: string }) {
  const studentsQuery = trpc.domain.students.list.useQuery({ limit: 200 }, { retry: false });
  const issueQr = trpc.domain.students.issueQrToken.useMutation({
    onSuccess: (res) => {
      const msg = `QR murid diterbitkan. Token: ${res.token}`;
      onNotify?.(msg);
      try { void navigator.clipboard.writeText(res.token); onNotify?.("Token QR disalin ke clipboard. Tempel di Scan QR (kode manual) untuk uji."); } catch { /* ignore */ }
    },
    onError: (e) => onNotify?.(e.message),
  });
  const rows = studentsQuery.data ?? [];
  const filtered = rows.filter((student) => `${student.fullName} ${student.guardianName} ${student.program} ${student.studentNo}`.toLowerCase().includes(query.toLowerCase()));
  const active = rows.filter((student) => student.status === "active").length;
  const lowBalance = rows.filter((student) => student.remainingSessions <= 3).length;
  const leave = rows.filter((student) => student.status === "leave").length;
  return <div className="page-stack"><SectionHeader eyebrow="Data murid" title="Murid aktif" description="Data murid dari database. Issue QR untuk absensi scan." action="Tambah murid" onAction={() => onAction("student")} /><div className="stats-strip"><div><span>Total murid</span><strong>{rows.length}</strong><small>Data terdaftar</small></div><div><span>Aktif</span><strong>{active}</strong><small>Status belajar aktif</small></div><div><span>Hampir habis</span><strong className="text-orange">{lowBalance}</strong><small>Sisa sesi ≤ 3</small></div><div><span>Cuti</span><strong>{leave}</strong><small>Status cuti</small></div></div><section className="panel table-panel"><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Murid</th><th>Program</th><th>Orang tua/wali</th><th>Sisa sesi</th><th>Status</th><th>QR</th></tr></thead><tbody>{filtered.map((student) => <tr key={student.id}><td><div className="person-cell"><Avatar initials={student.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2)} tone="pink" /><span><strong>{student.fullName}</strong><small>ID: {student.studentNo}</small></span></div></td><td><StatusPill tone="blue">{student.program}</StatusPill></td><td>{student.guardianName}</td><td><strong className={student.remainingSessions <= 3 ? "text-orange" : ""}>{student.remainingSessions}</strong></td><td><StatusPill tone={student.status === "active" ? "lime" : "orange"}>{student.status}</StatusPill></td><td><button className="button button--soft" type="button" disabled={issueQr.isPending} onClick={() => issueQr.mutate({ studentId: student.id })}>Issue QR</button></td></tr>)}{!filtered.length && <tr><td colSpan={6}><div className="empty-table-state">Belum ada murid. Tambah murid atau convert dari CRM.</div></td></tr>}</tbody></table></div></section></div>;
}

function PaymentEvidenceUploader({ onNotify }: { onNotify: (message: string) => void }) {
  const [invoiceId, setInvoiceId] = useState("1");
  const [amount, setAmount] = useState("1000000");
  const [file, setFile] = useState<File | null>(null);
  const upload = trpc.domain.payments.uploadEvidence.useMutation({
    onSuccess: (result) => {
      onNotify(`Bukti pembayaran tersimpan dan menunggu verifikasi. ID #${result.id}`);
      setFile(null);
    },
    onError: (error) => onNotify(error.message || "Bukti pembayaran belum dapat diunggah."),
  });
  const submit = () => {
    if (!file) return onNotify("Pilih file bukti pembayaran terlebih dahulu.");
    if (file.size > 10 * 1024 * 1024) return onNotify("Ukuran file maksimal 10 MB.");
    const allowed = ["image/jpeg", "image/png", "application/pdf"] as const;
    if (!allowed.includes(file.type as (typeof allowed)[number])) return onNotify("Format yang diterima: JPG, PNG, atau PDF.");
    const reader = new FileReader();
    reader.onload = () => upload.mutate({ invoiceId: Number(invoiceId), amount: Number(amount), fileName: file.name, mimeType: file.type as (typeof allowed)[number], dataBase64: String(reader.result) });
    reader.readAsDataURL(file);
  };
  return <section className="panel payment-upload-panel"><div className="panel-title-row"><div><span className="eyebrow">Bukti pembayaran</span><h3>Upload transfer untuk diverifikasi</h3><p>JPG, PNG, atau PDF maksimal 10 MB. File disimpan di object storage dan tidak membuka data pribadi murid.</p></div><Upload size={19} /></div><div className="form-grid"><label><span>ID invoice</span><input value={invoiceId} onChange={(event) => setInvoiceId(event.target.value)} inputMode="numeric" /></label><label><span>Nominal transfer</span><input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="numeric" /></label><label className="form-grid__wide"><span>File bukti pembayaran</span><input type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label></div><div className="settings-save"><span>{file ? <><Check size={15} /> {file.name}</> : "Belum ada file dipilih"}</span><button className="button button--dark" onClick={submit} disabled={upload.isPending}>{upload.isPending ? "Mengunggah..." : "Upload bukti"} <Upload size={15} /></button></div></section>;
}

function BillingPage({ onAction, onNotify, query }: { onAction: (modal: Exclude<ModalKey, null>) => void; onNotify: (message: string) => void; query: string }) {
  const [trackingInvoiceId, setTrackingInvoiceId] = useState<number | null>(null);
  const utils = trpc.useUtils();
  const seedDemo = trpc.domain.billing.seedDemoTracking.useMutation({
    onSuccess: async (res) => {
      await utils.domain.billing.listInvoices.invalidate();
      onNotify(res.message + ` Contoh: ${res.invoices.map((i) => i.invoiceNumber).join(", ")}`);
    },
    onError: (e) => onNotify(e.message || "Gagal inject data contoh. Cek DATABASE_URL & migrasi."),
  });
  const invoicesQuery = trpc.domain.billing.listInvoices.useQuery(undefined, { retry: false });
  const filtered = (invoicesQuery.data ?? []).filter((invoice) => `${invoice.invoiceNumber} ${invoice.student?.fullName ?? ""} ${invoice.package?.name ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  const packagesQuery = trpc.domain.billing.packages.useQuery(undefined, { retry: false });
  const candidatesQuery = trpc.domain.billing.activeClassCandidates.useQuery(undefined, { retry: false });
  const generateBulk = trpc.domain.billing.generateForActiveClass.useMutation({ onSuccess: (result) => { onNotify(`${result.created} invoice dibuat untuk murid kelas aktif. ${result.skipped} dilewati karena invoice periode sudah ada.`); void candidatesQuery.refetch(); }, onError: (error) => onNotify(error.message || "Invoice massal belum dapat dibuat.") });
  const [bulkForm, setBulkForm] = useState({ packageId: "", dueDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 10).toISOString().slice(0, 10), discount: "0", adminFee: "0", tax: "0" });
  const selectedPackage = (packagesQuery.data ?? []).find((item) => item.id === Number(bulkForm.packageId));
  const submitBulk = (event: React.FormEvent) => { event.preventDefault(); if (!bulkForm.packageId) { onNotify("Pilih paket invoice terlebih dahulu."); return; } if (!window.confirm(`Generate invoice untuk ${candidatesQuery.data?.length ?? 0} murid yang status murid dan kelasnya aktif?`)) return; generateBulk.mutate({ packageId: Number(bulkForm.packageId), dueDate: new Date(`${bulkForm.dueDate}T23:59:59`), discount: Number(bulkForm.discount || 0), adminFee: Number(bulkForm.adminFee || 0), tax: Number(bulkForm.tax || 0) }); };
  return <div className="page-stack"><PaymentEvidenceUploader onNotify={onNotify} /><PaymentEvidenceReview onNotify={onNotify} /><div className="panel" style={{marginBottom:12,display:"flex",flexWrap:"wrap",gap:8,alignItems:"center",justifyContent:"space-between"}}><div><strong>Data contoh tracking</strong><p style={{margin:"4px 0 0",fontSize:13,color:"#68717b"}}>Inject 1 murid demo + 2 invoice (partial & overdue) agar bisa klik nomor invoice dan lihat alur proses.</p></div><button type="button" className="button button--dark" disabled={seedDemo.isPending} onClick={() => seedDemo.mutate()}>{seedDemo.isPending ? "Menyiapkan..." : "Inject data contoh"}</button></div><SectionHeader eyebrow="Keuangan" title="Invoice & pembayaran" description="Pantau tagihan, verifikasi pembayaran, dan buat invoice satu per satu atau sekaligus untuk murid dengan kelas aktif." action="Buat invoice manual" onAction={() => onAction("invoice")} /><section className="panel bulk-invoice-panel"><div className="bulk-invoice-copy"><span className="eyebrow">Generate otomatis</span><h3>Invoice semua kelas aktif</h3><p>Hanya murid dengan status murid <strong>Aktif</strong> dan status kelas <strong>Aktif</strong> yang menjadi kandidat. Invoice yang sama pada tanggal jatuh tempo tidak dibuat dua kali.</p><div className="bulk-invoice-count"><strong>{candidatesQuery.data?.length ?? 0}</strong><span>kandidat kelas aktif</span></div></div><form className="bulk-invoice-form" onSubmit={submitBulk}><label><span>Paket invoice</span><select value={bulkForm.packageId} onChange={(event) => setBulkForm({ ...bulkForm, packageId: event.target.value })}><option value="">Pilih paket</option>{(packagesQuery.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name} · {money(item.price)} · {item.sessionCount} sesi</option>)}</select></label><label><span>Jatuh tempo</span><input type="date" value={bulkForm.dueDate} onChange={(event) => setBulkForm({ ...bulkForm, dueDate: event.target.value })} /></label><label><span>Diskon total (Rp)</span><input type="number" min="0" value={bulkForm.discount} onChange={(event) => setBulkForm({ ...bulkForm, discount: event.target.value })} /></label><label><span>Biaya admin (Rp)</span><input type="number" min="0" value={bulkForm.adminFee} onChange={(event) => setBulkForm({ ...bulkForm, adminFee: event.target.value })} /></label><label><span>Pajak (Rp)</span><input type="number" min="0" value={bulkForm.tax} onChange={(event) => setBulkForm({ ...bulkForm, tax: event.target.value })} /></label><div className="bulk-invoice-action"><span>{selectedPackage ? `Total per anak: ${money(selectedPackage.price - Number(bulkForm.discount || 0) + Number(bulkForm.adminFee || 0) + Number(bulkForm.tax || 0))}` : "Pilih paket untuk melihat total."}</span><button className="button button--dark" disabled={generateBulk.isPending || !candidatesQuery.data?.length}><ReceiptText size={15} /> {generateBulk.isPending ? "Membuat..." : "Generate semua aktif"}</button></div></form></section><div className="stats-strip stats-strip--billing"><div><span>Outstanding</span><strong>Rp 6,4 jt</strong><small>8 invoice terbuka</small></div><div><span>Jatuh tempo minggu ini</span><strong className="text-orange">Rp 4,2 jt</strong><small>5 invoice</small></div><div><span>Sudah diterima</span><strong className="text-lime">Rp 28,6 jt</strong><small>Oktober 2026</small></div><div><span>Rasio pelunasan</span><strong>83%</strong><small>+6% vs bulan lalu</small></div></div><section className="panel table-panel"><div className="table-toolbar"><div className="filter-chips"><button className="filter-chip filter-chip--active">Semua <strong>24</strong></button><button className="filter-chip">Belum bayar <strong>8</strong></button><button className="filter-chip">Jatuh tempo <strong>5</strong></button><button className="filter-chip">Lunas <strong>16</strong></button></div><button className="button button--outline"><Download size={15} /> Ekspor</button></div><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>No. invoice</th><th>Murid</th><th>Paket</th><th>Nominal</th><th>Jatuh tempo</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{filtered.map((invoice) => <tr key={invoice.id}><td><button type="button" className="text-button" style={{ fontWeight: 700 }} onClick={() => setTrackingInvoiceId(invoice.id)} title="Lihat tracking proses"><strong className="invoice-id">{invoice.invoiceNumber}</strong></button></td><td>{invoice.student?.fullName ?? `Murid #${invoice.studentId}`}</td><td>{invoice.package?.name ?? "Paket tidak tersedia"}</td><td><strong>{money(invoice.total)}</strong></td><td>{new Intl.DateTimeFormat("id-ID").format(new Date(invoice.dueDate))}</td><td><StatusPill tone={invoice.status === "paid" ? "lime" : invoice.status === "overdue" ? "pink" : "orange"}>{invoice.status}</StatusPill></td><td><div className="table-actions"><button className="text-button" onClick={() => onNotify(`Pengingat untuk ${invoice.student?.fullName ?? `Murid #${invoice.studentId}`} siap dikirim via WhatsApp.`)}><MessageCircle size={14} /> WA</button><button className="text-button" onClick={() => { const printable = { id: invoice.invoiceNumber, student: invoice.student?.fullName ?? `Murid #${invoice.studentId}`, package: invoice.package?.name ?? "Paket", amount: invoice.total, due: new Intl.DateTimeFormat("id-ID").format(new Date(invoice.dueDate)), status: invoice.status, tone: "orange" as Tone }; if (!printInvoice(printable)) onNotify("Popup diblokir browser. Izinkan popup untuk mencetak invoice."); }}><Download size={14} /> PDF</button><button className="icon-button"><MoreHorizontal size={18} /></button></div></td></tr>)}</tbody></table></div></section>{trackingInvoiceId != null && <InvoiceDetailPanel invoiceId={trackingInvoiceId} onClose={() => setTrackingInvoiceId(null)} />}</div>;
}

function ProcurementPage({ onNotify }: { onNotify: (message: string) => void }) {
  const accountsQuery = trpc.domain.accounting.listAccounts.useQuery(undefined, { retry: false });
  const summaryQuery = trpc.domain.accounting.summary.useQuery(undefined, { retry: false });
  const purchasesQuery = trpc.domain.procurement.list.useQuery(undefined, { retry: false });
  const createPurchase = trpc.domain.procurement.create.useMutation({
    onSuccess: (result) => {
      onNotify(`Pembelian ${result.purchaseNumber} tersimpan dan jurnal sudah diposting.`);
      void accountsQuery.refetch(); void summaryQuery.refetch(); void purchasesQuery.refetch();
    },
    onError: (error) => onNotify(error.message || "Pembelian belum dapat disimpan."),
  });
  const [form, setForm] = useState({ vendorName: "", itemName: "", category: "operasional" as "operasional" | "aset_peralatan" | "bahan_ajar" | "marketing" | "kebersihan" | "teknologi" | "lainnya", purchaseDate: new Date().toISOString().slice(0, 10), subtotal: "", tax: "", paymentMethod: "bank" as "cash" | "bank" | "payable", expenseAccountId: "", note: "" });
  const accounts = accountsQuery.data ?? [];
  const expenseAccounts = accounts.filter((account) => account.accountType === "expense" || account.accountType === "asset");
  const summary = summaryQuery.data;
  const totals = (summary?.accounts ?? []).map((account) => {
    const amount = (summary?.lines ?? []).filter((line) => line.accountId === account.id).reduce((total, line) => total + line.debit - line.credit, 0);
    return { ...account, amount: account.normalBalance === "debit" ? amount : -amount };
  });
  const totalExpense = totals.filter((account) => account.accountType === "expense").reduce((total, account) => total + account.amount, 0);
  const totalAssets = totals.filter((account) => account.accountType === "asset").reduce((total, account) => total + account.amount, 0);
  const totalLiabilities = totals.filter((account) => account.accountType === "liability").reduce((total, account) => total + account.amount, 0);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const subtotal = Number(form.subtotal); const tax = Number(form.tax || 0);
    if (!form.vendorName || !form.itemName || !subtotal || !form.expenseAccountId) { onNotify("Lengkapi pemasok, nama barang, nominal, dan akun pembukuan terlebih dahulu."); return; }
    createPurchase.mutate({ vendorName: form.vendorName, itemName: form.itemName, category: form.category, purchaseDate: new Date(form.purchaseDate), subtotal, tax, paymentMethod: form.paymentMethod, expenseAccountId: Number(form.expenseAccountId), assetAccountId: form.category === "aset_peralatan" ? Number(form.expenseAccountId) : undefined });
  };
  return <div className="page-stack"><SectionHeader eyebrow="Keuangan" title="Procurement & akuntansi" description="Catat pembelian barang sekali, lalu petakan otomatis ke jurnal, buku besar, neraca, dan laba-rugi." /><div className="accounting-kpis"><div className="panel accounting-kpi"><span>Aset tercatat</span><strong>{money(totalAssets)}</strong><small>Kas, bank, dan peralatan</small></div><div className="panel accounting-kpi"><span>Utang usaha</span><strong>{money(totalLiabilities)}</strong><small>Belanja dengan status hutang</small></div><div className="panel accounting-kpi"><span>Beban berjalan</span><strong>{money(totalExpense)}</strong><small>Masuk ke laba-rugi</small></div></div><div className="procurement-layout"><section className="panel procurement-form"><SectionHeader eyebrow="Input transaksi" title="Beli barang / jasa" description="Simpan sebagai transaksi yang sudah diposting ke jurnal." /><form onSubmit={submit} className="form-grid"><label><span>Nama pemasok</span><input value={form.vendorName} onChange={(event) => setForm({ ...form, vendorName: event.target.value })} placeholder="Contoh: Toko Sinar Edukasi" /></label><label><span>Nama barang / jasa</span><input value={form.itemName} onChange={(event) => setForm({ ...form, itemName: event.target.value })} placeholder="Contoh: Flashcard Mandarin" /></label><label><span>Kategori pembelian</span><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as typeof form.category })}><option value="operasional">Operasional</option><option value="aset_peralatan">Aset / peralatan</option><option value="bahan_ajar">Bahan ajar</option><option value="marketing">Marketing</option><option value="kebersihan">Kebersihan</option><option value="teknologi">Teknologi</option><option value="lainnya">Lainnya</option></select></label><label><span>Akun pembukuan</span><select value={form.expenseAccountId} onChange={(event) => setForm({ ...form, expenseAccountId: event.target.value })}><option value="">Pilih akun debit</option>{expenseAccounts.map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select></label><label><span>Tanggal pembelian</span><input type="date" value={form.purchaseDate} onChange={(event) => setForm({ ...form, purchaseDate: event.target.value })} /></label><label><span>Metode pembayaran</span><select value={form.paymentMethod} onChange={(event) => setForm({ ...form, paymentMethod: event.target.value as typeof form.paymentMethod })}><option value="bank">Bank</option><option value="cash">Kas</option><option value="payable">Utang usaha</option></select></label><label><span>Subtotal (Rp)</span><input type="number" min="1" value={form.subtotal} onChange={(event) => setForm({ ...form, subtotal: event.target.value })} placeholder="0" /></label><label><span>Pajak / biaya lain (Rp)</span><input type="number" min="0" value={form.tax} onChange={(event) => setForm({ ...form, tax: event.target.value })} placeholder="0" /></label><label className="form-grid__wide"><span>Catatan</span><textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Opsional: tujuan pembelian, nomor nota, dan keterangan lain" /></label><div className="form-grid__wide procurement-submit"><span>Jurnal otomatis: Debit akun terpilih · Kredit {form.paymentMethod === "payable" ? "Utang usaha" : form.paymentMethod === "cash" ? "Kas" : "Bank"}</span><button className="button button--dark" disabled={createPurchase.isPending}><Check size={15} /> {createPurchase.isPending ? "Menyimpan..." : "Simpan & posting"}</button></div></form></section><section className="panel accounting-guide"><span className="eyebrow">Alur akunting</span><h3>Satu transaksi, empat laporan</h3><div className="accounting-flow"><div><strong>1</strong><span>Procurement</span><small>Barang, vendor, kategori</small></div><div><strong>2</strong><span>Jurnal umum</span><small>Debit dan kredit seimbang</small></div><div><strong>3</strong><span>Buku besar</span><small>Saldo per akun</small></div><div><strong>4</strong><span>Neraca & laba-rugi</span><small>Aset, utang, beban</small></div></div><div className="mini-insight"><Check size={14} />Pembelian aset masuk neraca. Pembelian operasional masuk beban laba-rugi. Jika pilih utang, lawannya masuk Utang Usaha.</div></section></div><section className="panel table-panel"><SectionHeader eyebrow="Buku besar" title="Posting debit-kredit terbaru" description="Ringkasan saldo per akun dari jurnal yang sudah diposting." /><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Akun</th><th>Debit</th><th>Kredit</th><th>Saldo normal</th></tr></thead><tbody>{(summary?.lines ?? []).slice(0, 12).map((line) => { const account = summary?.accounts.find((item) => item.id === line.accountId); return <tr key={line.id}><td><strong>{account?.code} · {account?.name ?? "Akun"}</strong><small className="table-subtext">{line.memo ?? "Posting jurnal"}</small></td><td>{money(line.debit)}</td><td>{money(line.credit)}</td><td>{account?.normalBalance === "debit" ? money(line.debit - line.credit) : money(line.credit - line.debit)}</td></tr>; })}{!(summary?.lines?.length) && <tr><td colSpan={4}><div className="empty-table-state">Belum ada jurnal. Posting akan tampil di buku besar setelah pembelian disimpan.</div></td></tr>}</tbody></table></div></section><section className="panel table-panel"><SectionHeader eyebrow="Riwayat procurement" title="Pembelian terbaru" description="Setiap baris sudah memiliki referensi jurnal." /><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>No. pembelian</th><th>Pemasok</th><th>Barang / jasa</th><th>Kategori</th><th>Total</th><th>Status</th></tr></thead><tbody>{(purchasesQuery.data ?? []).map((purchase) => <tr key={purchase.id}><td><strong className="invoice-id">{purchase.purchaseNumber}</strong></td><td>{purchase.vendorName}</td><td>{purchase.itemName}</td><td>{purchase.category.replaceAll("_", " ")}</td><td><strong>{money(purchase.total)}</strong></td><td><StatusPill tone="lime">{purchase.status === "approved" ? "Diposting" : purchase.status}</StatusPill></td></tr>)}{!(purchasesQuery.data?.length) && <tr><td colSpan={6}><div className="empty-table-state">Belum ada pembelian. Masukkan transaksi pertama di form di atas.</div></td></tr>}</tbody></table></div></section></div>;
}

function FinancePage({ onAction, onNotify }: { onAction: (modal: Exclude<ModalKey, null>) => void; onNotify: (message: string) => void }) {
  return <div className="page-stack"><SectionHeader eyebrow="Owner view" title="Keuangan & laporan" description="Ringkasan performa finansial KIDDLES BSD untuk Oktober 2026." action="Catat pengeluaran" onAction={() => onAction("expense")} /><div className="finance-hero"><div><span className="eyebrow eyebrow--light">Laba bersih bulan berjalan</span><strong>Rp 15.820.000</strong><p>Margin 55,2% · naik 9,8% dari September</p></div><div className="finance-hero-bars"><i style={{ height: "38%" }} /><i style={{ height: "52%" }} /><i style={{ height: "46%" }} /><i style={{ height: "68%" }} /><i style={{ height: "58%" }} /><i style={{ height: "84%" }} /><i style={{ height: "76%" }} /></div></div><div className="finance-grid"><section className="panel"><SectionHeader eyebrow="Arus kas" title="Pemasukan vs pengeluaran" description="6 bulan terakhir" /><div className="cashflow-chart">{[68, 74, 56, 82, 76, 94].map((height, index) => <div className="cashflow-column" key={index}><span className="cashflow-income" style={{ height: `${height}%` }} /><span className="cashflow-expense" style={{ height: `${height * 0.46}%` }} /><small>{["Mei", "Jun", "Jul", "Agu", "Sep", "Okt"][index]}</small></div>)}</div><div className="chart-legend"><span><i className="legend-dot legend-dot--blue" />Pemasukan</span><span><i className="legend-dot legend-dot--orange" />Pengeluaran</span></div></section><section className="panel"><SectionHeader eyebrow="Komposisi" title="Pengeluaran Oktober" description="Total Rp 12,82 jt" /><div className="expense-breakdown"><div className="expense-donut" /><div className="expense-legend"><div><i className="legend-dot legend-dot--pink" /><span>Honor guru</span><strong>61%</strong></div><div><i className="legend-dot legend-dot--orange" /><span>Sewa</span><strong>33%</strong></div><div><i className="legend-dot legend-dot--blue" /><span>Lainnya</span><strong>6%</strong></div></div></div></section></div><section className="panel"><SectionHeader eyebrow="Payroll guru" title="Slip honor Oktober" description="Berdasarkan sesi hadir yang sudah tercatat" /><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Guru</th><th>Sesi hadir</th><th>Honor bersih</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{[{ name: "Bu Agnes", sessions: 18, net: 4250000, status: "Menunggu review" }, { name: "Kak Daniel", sessions: 21, net: 4980000, status: "Siap dibayar" }, { name: "Kak Vania", sessions: 16, net: 3820000, status: "Menunggu review" }, { name: "Kak Raka", sessions: 14, net: 3360000, status: "Siap dibayar" }].map((teacher) => <tr key={teacher.name}><td><strong>{teacher.name}</strong></td><td>{teacher.sessions} sesi</td><td><strong>{money(teacher.net)}</strong></td><td><StatusPill tone={teacher.status === "Siap dibayar" ? "lime" : "orange"}>{teacher.status}</StatusPill></td><td><button className="text-button" onClick={() => { if (!printPayroll(teacher.name, "Oktober 2026", teacher.net + 350000, 0, 350000)) onNotify("Popup diblokir browser. Izinkan popup untuk mencetak slip payroll."); }}><Download size={14} /> PDF</button></td></tr>)}</tbody></table></div></section><section className="panel"><SectionHeader eyebrow="Pencatatan" title="Pengeluaran terbaru" description="Semua pengeluaran manual yang sudah dicatat" action="Ekspor laporan" onAction={() => onNotify("Laporan keuangan sedang disiapkan untuk diunduh.")} /><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Deskripsi</th><th>Kategori</th><th>Tanggal</th><th>Nominal</th><th /></tr></thead><tbody>{expenseItems.map((item) => <tr key={item.label}><td><div className="person-cell"><span className={`expense-icon expense-icon--${item.tone}`}><CircleDollarSign size={16} /></span><span><strong>{item.label}</strong><small>Dicatat oleh Admin</small></span></div></td><td><StatusPill tone={item.tone}>{item.category}</StatusPill></td><td>{item.date}</td><td><strong>{money(item.amount)}</strong></td><td><button className="icon-button"><MoreHorizontal size={18} /></button></td></tr>)}</tbody></table></div></section></div>;
}

function MonthlyReportsPage({ onNotify }: { onNotify: (message: string) => void }) {
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const reportQuery = trpc.domain.accounting.monthlyReport.useQuery({ period }, { retry: false });
  const taxQuery = trpc.domain.tax.monthlyReport.useQuery({ period }, { retry: false });
  const invoicesQuery = trpc.domain.billing.listInvoices.useQuery(undefined, { retry: false });
  const studentsQuery = trpc.domain.students.list.useQuery({ limit: 200 }, { retry: false });
  const report = reportQuery.data;
  const taxReport = taxQuery.data;

  const periodLabel = (() => {
    const [y, m] = period.split("-").map(Number);
    if (!y || !m) return period;
    return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date(y, m - 1, 1));
  })();

  const invoicesInPeriod = (invoicesQuery.data ?? []).filter((invoice) => {
    const due = new Date(invoice.dueDate);
    return due.getFullYear() === Number(period.slice(0, 4)) && due.getMonth() + 1 === Number(period.slice(5, 7));
  });
  const paidInvoices = invoicesInPeriod.filter((invoice) => invoice.status === "paid");
  const openInvoices = invoicesInPeriod.filter((invoice) => invoice.status !== "paid");
  const invoiceTotal = invoicesInPeriod.reduce((sum, invoice) => sum + (invoice.total ?? 0), 0);
  const paidTotal = paidInvoices.reduce((sum, invoice) => sum + (invoice.total ?? 0), 0);
  const students = studentsQuery.data ?? [];
  const lowBalance = students.filter((student) => student.remainingSessions <= 3);

  const printFinance = () => {
    if (!report) return onNotify("Data laporan keuangan belum tersedia.");
    const rows = report.entries.map((entry) => `<tr><td>${escapeHtml(entry.entryNumber)}</td><td>${escapeHtml(entry.description)}</td><td>${new Intl.DateTimeFormat("id-ID").format(new Date(entry.entryDate))}</td></tr>`).join("") || `<tr><td colspan="3">Belum ada jurnal untuk periode ini.</td></tr>`;
    const printed = openPrintDocument(`Laporan Keuangan ${period}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Laporan keuangan bulanan · jurnal posted</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>PERIODE</strong><br>${escapeHtml(periodLabel)}</div></div><h1>Laporan Keuangan Bulanan</h1><div class="box"><strong>Periode laporan: ${escapeHtml(periodLabel)}</strong><br><span class="muted">Ringkasan transaksi yang sudah diposting pada jurnal umum.</span></div><h2>Ringkasan</h2><table><tbody><tr><td>Pendapatan</td><td>${money(report.revenue)}</td></tr><tr><td>Beban</td><td>${money(report.expense)}</td></tr><tr class="total"><td>Laba / (rugi) bersih</td><td>${money(report.netIncome)}</td></tr><tr><td>Total aset</td><td>${money(report.assets)}</td></tr><tr><td>Total liabilitas</td><td>${money(report.liabilities)}</td></tr></tbody></table><h2>Jurnal periode berjalan</h2><table><thead><tr><th>No. jurnal</th><th>Uraian</th><th>Tanggal</th></tr></thead><tbody>${rows}</tbody></table><div class="footer">Laporan internal KIDDLES BSD. Periksa kelengkapan transaksi sebelum digunakan sebagai dasar pelaporan resmi.</div>`);
    if (!printed) onNotify("Popup diblokir browser. Izinkan popup untuk menyimpan laporan sebagai PDF.");
    else onNotify("Laporan keuangan dibuka — pilih Save as PDF di dialog cetak.");
  };

  const printTax = () => {
    if (!taxReport) return onNotify("Data laporan pajak belum tersedia.");
    const rows = taxReport.byType.map((row) => `<tr><td>${escapeHtml(row.taxType)}</td><td>${money(row.taxBase)}</td><td>${money(row.taxAmount)}</td><td>${new Intl.DateTimeFormat("id-ID").format(new Date(row.dueDate))}</td></tr>`).join("") || `<tr><td colspan="4">Belum ada transaksi pajak untuk masa ini.</td></tr>`;
    const printed = openPrintDocument(`Laporan Pajak ${period}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Laporan pajak internal · ${escapeHtml(taxReport.profile?.taxpayerName ?? "Profil belum diisi")}</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>MASA PAJAK</strong><br>${escapeHtml(periodLabel)}</div></div><h1>Laporan Pajak Masa</h1><div class="box"><strong>Status profil: ${taxReport.profile ? "Tersimpan" : "Belum diisi"}</strong><br><span class="muted">Dokumen kerja untuk rekonsiliasi sebelum pelaporan resmi DJP.</span></div><h2>Rekap per jenis pajak</h2><table><thead><tr><th>Jenis pajak</th><th>Dasar</th><th>Pajak</th><th>Jatuh tempo acuan</th></tr></thead><tbody>${rows}</tbody></table><div class="box"><strong>Total pajak tercatat: ${money(taxReport.totalTax)}</strong></div><div class="footer">Laporan kerja internal. Tarif dan kewajiban pelaporan wajib diverifikasi sebelum dilaporkan ke DJP.</div>`);
    if (!printed) onNotify("Popup diblokir browser. Izinkan popup untuk menyimpan laporan pajak sebagai PDF.");
    else onNotify("Laporan pajak dibuka — pilih Save as PDF di dialog cetak.");
  };

  const printBilling = () => {
    const rows = invoicesInPeriod.map((invoice) => `<tr><td>${escapeHtml(invoice.invoiceNumber)}</td><td>${escapeHtml(invoice.student?.fullName ?? `Murid #${invoice.studentId}`)}</td><td>${money(invoice.total)}</td><td>${escapeHtml(invoice.status)}</td></tr>`).join("") || `<tr><td colspan="4">Tidak ada invoice jatuh tempo pada periode ini.</td></tr>`;
    const printed = openPrintDocument(`Laporan Invoice ${period}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Laporan invoice & penagihan bulanan</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>PERIODE</strong><br>${escapeHtml(periodLabel)}</div></div><h1>Laporan Invoice Bulanan</h1><div class="box"><strong>Ringkasan penagihan ${escapeHtml(periodLabel)}</strong><br><span class="muted">${invoicesInPeriod.length} invoice · ${paidInvoices.length} lunas · ${openInvoices.length} belum lunas</span></div><h2>Ringkasan nominal</h2><table><tbody><tr><td>Total tagihan periode</td><td>${money(invoiceTotal)}</td></tr><tr><td>Sudah dibayar</td><td>${money(paidTotal)}</td></tr><tr class="total"><td>Outstanding</td><td>${money(invoiceTotal - paidTotal)}</td></tr></tbody></table><h2>Daftar invoice</h2><table><thead><tr><th>No. invoice</th><th>Murid</th><th>Nominal</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table><div class="footer">Laporan internal penagihan KIDDLES BSD untuk periode ${escapeHtml(periodLabel)}.</div>`);
    if (!printed) onNotify("Popup diblokir browser. Izinkan popup untuk menyimpan laporan invoice sebagai PDF.");
    else onNotify("Laporan invoice dibuka — pilih Save as PDF di dialog cetak.");
  };

  const printStudents = () => {
    const rows = students.map((student) => `<tr><td>${escapeHtml(student.fullName)}</td><td>${escapeHtml(student.program)}</td><td>${student.remainingSessions}</td><td>${escapeHtml(student.status)}</td></tr>`).join("") || `<tr><td colspan="4">Belum ada data murid.</td></tr>`;
    const printed = openPrintDocument(`Laporan Murid ${period}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Laporan saldo sesi & status murid</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>SNAPSHOT</strong><br>${escapeHtml(periodLabel)}</div></div><h1>Laporan Murid Bulanan</h1><div class="box"><strong>Total murid: ${students.length}</strong><br><span class="muted">${lowBalance.length} murid dengan sisa sesi ≤ 3 · siap follow-up perpanjangan.</span></div><h2>Daftar murid</h2><table><thead><tr><th>Nama</th><th>Program</th><th>Sisa sesi</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table><div class="footer">Snapshot operasional murid KIDDLES BSD per ${escapeHtml(periodLabel)}.</div>`);
    if (!printed) onNotify("Popup diblokir browser. Izinkan popup untuk menyimpan laporan murid sebagai PDF.");
    else onNotify("Laporan murid dibuka — pilih Save as PDF di dialog cetak.");
  };

  const downloadAll = () => {
    printFinance();
    window.setTimeout(() => printTax(), 350);
    window.setTimeout(() => printBilling(), 700);
    window.setTimeout(() => printStudents(), 1050);
    window.setTimeout(() => {
      if (!printDummyBpjsReport(periodLabel)) onNotify("Popup BPJS diblokir.");
    }, 1400);
    window.setTimeout(() => {
      if (!printDummyPph21Report(periodLabel)) onNotify("Popup PPh 21 diblokir.");
    }, 1750);
    window.setTimeout(() => {
      printPayroll("Kak Sari Wijaya", periodLabel, 9500000, 142500, 380000);
    }, 2100);
    onNotify("Membuka laporan PDF (termasuk slip/BPJS/PPh dummy standar). Izinkan popup browser.");
  };

  const exportExcelPack = () => {
    const invoiceRows = invoicesInPeriod.map((invoice) => ({
      invoiceNumber: invoice.invoiceNumber,
      studentName: invoice.student?.fullName ?? `Murid #${invoice.studentId}`,
      total: invoice.total ?? 0,
      paidAmount: invoice.status === "paid" ? invoice.total ?? 0 : 0,
      status: invoice.status,
      dueDate: invoice.dueDate,
    }));
    exportMonthlyAccountingPack({
      report: report
        ? {
            period,
            revenue: report.revenue,
            expense: report.expense,
            netIncome: report.netIncome,
            assets: report.assets,
            liabilities: report.liabilities,
            entries: report.entries,
          }
        : { period, revenue: 0, expense: 0, netIncome: 0, assets: 0, liabilities: 0 },
      invoices: invoiceRows,
      taxByType: (taxReport?.byType ?? []).map((row) => ({
        taxType: row.taxType,
        taxBase: row.taxBase,
        taxAmount: row.taxAmount,
        dueDate: row.dueDate,
      })),
    });
    onNotify("Export Excel (CSV) diunduh. Buka di Excel / Google Sheets. Beberapa file jika ada jurnal, invoice, dan pajak.");
  };

  const packs = [
    { key: "finance", title: "Laporan keuangan", detail: "Pendapatan, beban, laba-rugi, aset, liabilitas, dan jurnal posted", action: printFinance, tone: "lime" as Tone, meta: report ? money(report.netIncome) : "—" },
    { key: "tax", title: "Laporan pajak masa", detail: "Rekap PPh/PPN tercatat per jenis untuk rekonsiliasi DJP", action: printTax, tone: "orange" as Tone, meta: taxReport ? money(taxReport.totalTax) : "—" },
    { key: "billing", title: "Laporan invoice & penagihan", detail: "Tagihan jatuh tempo, pelunasan, dan outstanding periode", action: printBilling, tone: "blue" as Tone, meta: money(invoiceTotal) },
    { key: "students", title: "Laporan murid & sisa sesi", detail: "Snapshot murid aktif dan paket hampir habis", action: printStudents, tone: "pink" as Tone, meta: `${students.length} murid` },
    { key: "slip", title: "Slip gaji standar (dummy)", detail: "Layout PP 36/2021 + BPJS + PPh 21 TER — data contoh Kak Sari", action: () => { if (!printPayroll("Kak Sari Wijaya", periodLabel, 9500000, 142500, 380000)) onNotify("Popup diblokir."); else onNotify("Slip gaji standar dibuka."); }, tone: "lime" as Tone, meta: "Dummy" },
    { key: "bpjs", title: "Laporan BPJS standar (dummy)", detail: "Rekonsiliasi iuran ER/EE + checklist setor", action: () => { if (!printDummyBpjsReport(periodLabel)) onNotify("Popup diblokir."); else onNotify("Laporan BPJS dibuka."); }, tone: "blue" as Tone, meta: "Dummy" },
    { key: "pph21std", title: "Rekap PPh 21 TER (dummy)", detail: "Rekap masa pajak metode TER — bukan e-Bupot", action: () => { if (!printDummyPph21Report(periodLabel)) onNotify("Popup diblokir."); else onNotify("Rekap PPh 21 dibuka."); }, tone: "orange" as Tone, meta: "Dummy" },
  ];

  return (
    <div className="page-stack">
      <SectionHeader eyebrow="Owner report" title="Laporan bulanan" description="Unduh PDF untuk setiap jenis laporan, atau unduh semua sekaligus untuk periode yang dipilih." action="Unduh semua PDF" onAction={downloadAll} />
      <section className="panel report-toolbar">
        <label>
          <span>Periode laporan</span>
          <input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} />
        </label>
        <span className="report-note"><ShieldCheck size={15} /> Angka keuangan dari jurnal posted · pajak dari transaksi tercatat.</span>
        <button className="button button--dark" type="button" onClick={downloadAll}><Download size={15} /> Unduh semua PDF</button>
        <button className="button button--outline" type="button" onClick={exportExcelPack}><Download size={15} /> Export Excel</button>
      </section>
      <div className="accounting-kpis">
        <div className="panel accounting-kpi"><span>Pendapatan</span><strong>{money(report?.revenue ?? 0)}</strong><small>Jurnal pendapatan periode</small></div>
        <div className="panel accounting-kpi"><span>Total beban</span><strong>{money(report?.expense ?? 0)}</strong><small>Jurnal beban periode</small></div>
        <div className="panel accounting-kpi"><span>Laba / (rugi)</span><strong>{money(report?.netIncome ?? 0)}</strong><small>Pendapatan − beban</small></div>
        <div className="panel accounting-kpi"><span>Outstanding invoice</span><strong>{money(invoiceTotal - paidTotal)}</strong><small>{openInvoices.length} belum lunas</small></div>
      </div>
      <section className="panel">
        <SectionHeader eyebrow="Paket unduhan" title="PDF per jenis laporan" description={`Periode ${periodLabel}. Setiap tombol membuka dokumen siap cetak / Save as PDF.`} />
        <div className="report-download-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 14 }}>
          {packs.map((pack) => (
            <div key={pack.key} className="panel" style={{ margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
              <StatusPill tone={pack.tone}>{pack.key}</StatusPill>
              <strong>{pack.title}</strong>
              <span className="muted" style={{ color: "#68717b", fontSize: 13 }}>{pack.detail}</span>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", gap: 8 }}>
                <strong>{pack.meta}</strong>
                <button className="button button--outline" type="button" onClick={pack.action}><Download size={14} /> Unduh PDF</button>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="report-summary-grid">
        <section className="panel">
          <SectionHeader eyebrow="Neraca ringkas" title="Posisi keuangan" description="Saldo dari jurnal periode." />
          <div className="report-stat-list">
            <div><span>Total aset</span><strong>{money(report?.assets ?? 0)}</strong></div>
            <div><span>Total liabilitas</span><strong>{money(report?.liabilities ?? 0)}</strong></div>
            <div><span>Jumlah jurnal</span><strong>{report?.entries.length ?? 0}</strong></div>
          </div>
        </section>
        <section className="panel">
          <SectionHeader eyebrow="Status dokumen" title="Siap diunduh" description="Gunakan tombol Unduh PDF pada setiap kartu laporan." />
          <div className="mini-insight"><Check size={14} />4 jenis laporan: keuangan, pajak, invoice, murid.</div>
          <div className="mini-insight"><Download size={14} />Unduh semua membuka 4 jendela cetak berurutan.</div>
          <div className="mini-insight"><Download size={14} />Export Excel mengunduh CSV (dashboard, jurnal, invoice, pajak) siap dibuka di Excel.</div>
          <div className="mini-insight mini-insight--warning"><AlertTriangle size={14} />Bukan pengganti SPT atau opini akuntan resmi.</div>
        </section>
      </div>
    </div>
  );
}

function TaxPage({ onNotify }: { onNotify: (message: string) => void }) {
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const profileQuery = trpc.domain.tax.profile.useQuery(undefined, { retry: false });
  const reportQuery = trpc.domain.tax.monthlyReport.useQuery({ period }, { retry: false });
  const saveProfile = trpc.domain.tax.saveProfile.useMutation({ onSuccess: () => { onNotify("Profil pajak tersimpan."); void profileQuery.refetch(); }, onError: (error) => onNotify(error.message) });
  const addTax = trpc.domain.tax.addTransaction.useMutation({ onSuccess: () => { onNotify("Transaksi pajak dicatat."); void reportQuery.refetch(); }, onError: (error) => onNotify(error.message) });
  const current = profileQuery.data;
  const [profile, setProfile] = useState({ taxpayerName: "KIDDLES BSD", npwp: "", nitku: "", entityType: "pt" as "orang_pribadi" | "pt" | "cv" | "koperasi" | "lainnya", taxRegime: "general_corporate_22" as "umkm_final_05" | "general_corporate_22" | "personal_progressive" | "custom", isPkp: false, educationLicenseVerified: false, vatTreatment: "non_ppn_education" as "non_ppn_education" | "ppn_11" | "ppn_12_luxury" | "custom", notes: "" });
  const [taxForm, setTaxForm] = useState({ taxType: "pph21" as "pph21" | "pph23" | "pph_final_umkm" | "pph_badan" | "ppn_keluaran" | "ppn_masukan" | "materai" | "other", taxBase: "", rate: "2", counterpartyName: "", note: "" });
  useEffect(() => { if (current) setProfile({ taxpayerName: current.taxpayerName, npwp: current.npwp ?? "", nitku: current.nitku ?? "", entityType: current.entityType, taxRegime: current.taxRegime, isPkp: current.isPkp === 1, educationLicenseVerified: current.educationLicenseVerified === 1, vatTreatment: current.vatTreatment, notes: current.notes ?? "" }); }, [current]);
  const saveTaxProfile = (event: React.FormEvent) => { event.preventDefault(); saveProfile.mutate({ ...profile, npwp: profile.npwp || undefined, nitku: profile.nitku || undefined, isPkp: profile.isPkp, educationLicenseVerified: profile.educationLicenseVerified, taxYear: Number(period.slice(0, 4)), notes: profile.notes || undefined }); };
  const saveTaxTransaction = (event: React.FormEvent) => { event.preventDefault(); const base = Number(taxForm.taxBase); if (!base) { onNotify("Isi dasar pengenaan pajak terlebih dahulu."); return; } addTax.mutate({ period, taxType: taxForm.taxType, taxBase: base, rateBps: Math.round(Number(taxForm.rate) * 100), counterpartyName: taxForm.counterpartyName || undefined, note: taxForm.note || undefined }); };
  const printTax = () => { const report = reportQuery.data; if (!report) return; const rows = report.byType.map((row) => `<tr><td>${escapeHtml(row.taxType)}</td><td>${money(row.taxBase)}</td><td>${money(row.taxAmount)}</td><td>${new Intl.DateTimeFormat("id-ID").format(new Date(row.dueDate))}</td></tr>`).join("") || `<tr><td colspan="4">Belum ada transaksi pajak untuk masa ini.</td></tr>`; const printed = openPrintDocument(`Laporan Pajak ${period}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Laporan pajak internal · ${escapeHtml(report.profile?.taxpayerName ?? "Profil belum diisi")}</div></div><div class="meta"><strong>MASA PAJAK</strong><br>${escapeHtml(period)}</div></div><h1>Laporan Pajak Masa</h1><div class="box"><strong>Status profil: ${report.profile ? "Tersimpan" : "Belum diisi"}</strong><br><span class="muted">Dokumen kerja untuk rekonsiliasi sebelum pelaporan resmi DJP.</span></div><h2>Rekap per jenis pajak</h2><table><thead><tr><th>Jenis pajak</th><th>Dasar</th><th>Pajak</th><th>Jatuh tempo acuan</th></tr></thead><tbody>${rows}</tbody></table><div class="box"><strong>Total pajak tercatat: ${money(report.totalTax)}</strong></div><div class="footer">Laporan kerja internal. Tarif, status PKP, fasilitas, dan kewajiban pelaporan wajib diverifikasi.</div>`); if (!printed) onNotify("Popup diblokir browser. Izinkan popup untuk menyimpan laporan pajak sebagai PDF."); };
  return <div className="page-stack"><SectionHeader eyebrow="Kepatuhan pajak" title="Pajak Indonesia" description="Profil pajak, transaksi PPh/PPN, dan laporan masa kerja." action="Simpan laporan PDF" onAction={printTax} /><div className="legal-notice"><ShieldCheck size={17} /><span><strong>Catatan penting:</strong> modul ini membantu pencatatan dan persiapan laporan, bukan pengganti SPT resmi atau konsultasi pajak. Status jasa pendidikan, izin, PKP, bentuk badan, dan tarif harus diverifikasi.</span></div><div className="tax-layout"><section className="panel tax-profile-panel"><SectionHeader eyebrow="Profil wajib pajak" title="Pengaturan dasar" description="Simpan identitas dan perlakuan pajak cabang." /><form className="form-grid" onSubmit={saveTaxProfile}><label className="form-grid__wide"><span>Nama wajib pajak</span><input value={profile.taxpayerName} onChange={(event) => setProfile({ ...profile, taxpayerName: event.target.value })} /></label><label><span>NPWP</span><input value={profile.npwp} onChange={(event) => setProfile({ ...profile, npwp: event.target.value })} placeholder="Opsional" /></label><label><span>NITKU</span><input value={profile.nitku} onChange={(event) => setProfile({ ...profile, nitku: event.target.value })} placeholder="Opsional" /></label><label><span>Bentuk wajib pajak</span><select value={profile.entityType} onChange={(event) => setProfile({ ...profile, entityType: event.target.value as typeof profile.entityType })}><option value="pt">PT</option><option value="cv">CV</option><option value="koperasi">Koperasi</option><option value="orang_pribadi">Orang pribadi</option><option value="lainnya">Lainnya</option></select></label><label><span>Skema PPh</span><select value={profile.taxRegime} onChange={(event) => setProfile({ ...profile, taxRegime: event.target.value as typeof profile.taxRegime })}><option value="general_corporate_22">PPh Badan umum 22%</option><option value="umkm_final_05">PPh Final UMKM 0,5%*</option><option value="personal_progressive">PPh OP progresif</option><option value="custom">Tarif custom</option></select></label><label><span>Perlakuan PPN</span><select value={profile.vatTreatment} onChange={(event) => setProfile({ ...profile, vatTreatment: event.target.value as typeof profile.vatTreatment })}><option value="non_ppn_education">Tidak dikenai PPN — verifikasi izin</option><option value="ppn_11">PPN 11%</option><option value="ppn_12_luxury">PPN 12% objek mewah</option><option value="custom">Custom</option></select></label><label className="check-field"><input type="checkbox" checked={profile.isPkp} onChange={(event) => setProfile({ ...profile, isPkp: event.target.checked })} /><span>Terdaftar PKP</span></label><label className="check-field"><input type="checkbox" checked={profile.educationLicenseVerified} onChange={(event) => setProfile({ ...profile, educationLicenseVerified: event.target.checked })} /><span>Izin pendidikan terverifikasi</span></label><label className="form-grid__wide"><span>Catatan verifikasi</span><textarea value={profile.notes} onChange={(event) => setProfile({ ...profile, notes: event.target.value })} placeholder="Nomor izin, hasil konsultasi, atau catatan akuntan" /></label><div className="form-grid__wide procurement-submit"><span>* Skema dan tarif tidak otomatis berarti KIDDLES berhak menggunakannya.</span><button className="button button--dark" disabled={saveProfile.isPending}><Check size={15} /> Simpan profil pajak</button></div></form></section><section className="panel tax-reference-panel"><span className="eyebrow">Referensi aturan</span><h3>Yang perlu diverifikasi</h3><div className="tax-rule-list"><div><strong>Jasa pendidikan</strong><small>Jasa pendidikan nonformal dapat tidak dikenai PPN jika memenuhi rincian dan izin.</small></div><div><strong>PPh Final UMKM</strong><small>PP 20/2026 mengatur 0,5% untuk subjek dan omzet tertentu; bentuk badan tidak otomatis memenuhi.</small></div><div><strong>PPh 21 guru</strong><small>Status guru tetap atau bukan pegawai memengaruhi pemotongan dan laporan masa.</small></div></div></section></div><section className="panel tax-entry-panel"><div className="section-header"><div><span className="eyebrow">Transaksi masa</span><h3>Catat pajak</h3><p>Masukkan dasar pengenaan dan tarif yang sudah diverifikasi.</p></div><label><span>Periode</span><input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} /></label></div><form className="form-grid" onSubmit={saveTaxTransaction}><label><span>Jenis pajak</span><select value={taxForm.taxType} onChange={(event) => setTaxForm({ ...taxForm, taxType: event.target.value as typeof taxForm.taxType })}><option value="pph21">PPh 21/26 guru</option><option value="pph23">PPh 23</option><option value="pph_final_umkm">PPh Final UMKM</option><option value="pph_badan">PPh Badan</option><option value="ppn_keluaran">PPN keluaran</option><option value="ppn_masukan">PPN masukan</option><option value="materai">Bea meterai</option><option value="other">Lainnya</option></select></label><label><span>Dasar pengenaan (Rp)</span><input type="number" min="0" value={taxForm.taxBase} onChange={(event) => setTaxForm({ ...taxForm, taxBase: event.target.value })} placeholder="0" /></label><label><span>Tarif (%)</span><input type="number" min="0" step="0.01" value={taxForm.rate} onChange={(event) => setTaxForm({ ...taxForm, rate: event.target.value })} /></label><label><span>Lawan transaksi</span><input value={taxForm.counterpartyName} onChange={(event) => setTaxForm({ ...taxForm, counterpartyName: event.target.value })} placeholder="Opsional" /></label><label className="form-grid__wide"><span>Catatan</span><input value={taxForm.note} onChange={(event) => setTaxForm({ ...taxForm, note: event.target.value })} placeholder="Nomor bukti potong, faktur, atau keterangan" /></label><div className="form-grid__wide procurement-submit"><span>Pajak tercatat sebagai transaksi siap ditinjau.</span><button className="button button--dark" disabled={addTax.isPending}><Plus size={15} /> Catat transaksi pajak</button></div></form></section><section className="panel table-panel"><SectionHeader eyebrow="Laporan masa" title={`Rekap pajak ${period}`} description="Jatuh tempo acuan sebagai pengingat; pelaporan resmi dilakukan melalui kanal DJP." /><div className="accounting-kpis"><div className="accounting-kpi"><span>Total pajak tercatat</span><strong>{money(reportQuery.data?.totalTax ?? 0)}</strong><small>Semua transaksi periode</small></div>{(reportQuery.data?.byType ?? []).slice(0, 2).map((row) => <div className="accounting-kpi" key={row.taxType}><span>{row.taxType}</span><strong>{money(row.taxAmount)}</strong><small>Jatuh tempo {new Intl.DateTimeFormat("id-ID").format(new Date(row.dueDate))}</small></div>)}</div><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Jenis</th><th>Lawan transaksi</th><th>Dasar</th><th>Tarif</th><th>Pajak</th><th>Status</th></tr></thead><tbody>{(reportQuery.data?.transactions ?? []).map((item) => <tr key={item.id}><td><strong>{item.taxType}</strong></td><td>{item.counterpartyName ?? "-"}</td><td>{money(item.taxBase)}</td><td>{(item.rateBps / 100).toFixed(2)}%</td><td><strong>{money(item.taxAmount)}</strong></td><td><StatusPill tone={item.status === "reported" ? "lime" : "orange"}>{item.status}</StatusPill></td></tr>)}{!(reportQuery.data?.transactions.length) && <tr><td colSpan={6}><div className="empty-table-state">Belum ada transaksi pajak pada periode ini.</div></td></tr>}</tbody></table></div></section></div>;
}

function PortalPage({ onNotify }: { onNotify: (message: string) => void }) {
  return <div className="page-stack"><SectionHeader eyebrow="Preview pengalaman murid" title="Portal murid / orang tua" description="Tampilan ringkas yang akan dilihat keluarga saat login." action="Kirim akses login" onAction={() => onNotify("Link akses portal siap dibagikan kepada orang tua Nadine.")} /><div className="portal-preview"><div className="portal-topbar"><div><BrandLogo compact /><span className="portal-greeting">Selamat sore, Ria Putri</span></div><Avatar initials="RP" tone="pink" /></div><div className="portal-child-card"><div className="portal-child-copy"><span className="eyebrow">Profil murid</span><h3>Nadine Putri</h3><p>Primary · Level 2 · Term 4</p><span className="status-pill status-pill--lime"><Check size={13} /> Aktif belajar</span></div><Avatar initials="NP" tone="pink" size="lg" /></div><div className="portal-cards"><div className="portal-info-card"><span className="portal-card-icon portal-card-icon--blue"><CalendarDays size={17} /></span><small>Kelas berikutnya</small><strong>Sabtu, 17 Okt</strong><span>10:00 · Primary B — P2</span></div><div className="portal-info-card"><span className="portal-card-icon portal-card-icon--lime"><BookOpenCheck size={17} /></span><small>Sisa sesi</small><strong>4 sesi</strong><span>Berlaku sampai 30 Nov 2026</span></div><div className="portal-info-card"><span className="portal-card-icon portal-card-icon--orange"><Receipt size={17} /></span><small>Tagihan aktif</small><strong>Rp 1.850.000</strong><span>Jatuh tempo 18 Okt 2026</span></div></div><div className="portal-lower"><div><div className="portal-section-heading"><strong>Absensi terakhir</strong><button onClick={() => onNotify("Riwayat absensi lengkap dibuka.")}>Lihat semua <ChevronRight size={14} /></button></div><div className="portal-attendance-list"><div><span className="attendance-check"><Check size={13} /></span><span><strong>10 Okt 2026</strong><small>Primary B — P2</small></span><StatusPill tone="lime">Hadir</StatusPill></div><div><span className="attendance-check"><Check size={13} /></span><span><strong>03 Okt 2026</strong><small>Primary B — P2</small></span><StatusPill tone="lime">Hadir</StatusPill></div></div></div><div className="portal-message"><MessageCircle size={18} /><strong>Butuh bantuan?</strong><span>Hubungi admin KIDDLES BSD</span><button onClick={() => onNotify("WhatsApp admin KIDDLES BSD dibuka.")}>Chat admin <ExternalLink size={13} /></button></div></div></div></div>;
}

function EmailAccountPanel({ onNotify }: { onNotify: (message: string) => void }) {
  const usersQuery = trpc.auth.listEmailUsers.useQuery(undefined, { retry: false });
  const setupAdmin = trpc.auth.setupEmailAdmin.useMutation({ onSuccess: () => { onNotify("Login email admin sanfinance2013@gmail.com berhasil diaktifkan."); void usersQuery.refetch(); }, onError: (error) => onNotify(error.message) });
  const createUser = trpc.auth.createEmailUser.useMutation({ onSuccess: (result) => { onNotify(`Akun ${result.email} berhasil dibuat.`); void usersQuery.refetch(); setForm({ email: "", name: "", password: "", role: "parent" }); }, onError: (error) => onNotify(error.message) });
  const [adminPassword, setAdminPassword] = useState("");
  const [form, setForm] = useState({ email: "", name: "", password: "", role: "parent" as "admin" | "teacher" | "parent" | "user" });
  return <section className="panel settings-profile"><div className="panel-title-row"><div><span className="eyebrow">Akses login</span><h3>Login email pengguna</h3><p>Email baru hanya dapat dibuat oleh akun Admin. Akun utama: <strong>sanfinance2013@gmail.com</strong>.</p></div><ShieldCheck size={19} /></div><form className="form-grid" onSubmit={(event) => { event.preventDefault(); setupAdmin.mutate({ password: adminPassword }); }}><label className="form-grid__wide"><span>Password admin utama (minimal 12 karakter)</span><input type="password" value={adminPassword} onChange={(event) => setAdminPassword(event.target.value)} placeholder="Buat password login email admin" required minLength={12} /></label><div className="form-grid__wide procurement-submit"><span>Password disimpan sebagai hash dan tidak dapat dilihat kembali.</span><button className="button button--dark" disabled={setupAdmin.isPending}>{setupAdmin.isPending ? "Menyimpan..." : "Aktifkan / ubah password admin"}</button></div></form><div className="settings-divider" /><form className="form-grid" onSubmit={(event) => { event.preventDefault(); createUser.mutate(form); }}><label><span>Nama pengguna</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label><span>Email pengguna</span><input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><label><span>Role</span><select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as typeof form.role })}><option value="parent">Murid / Orang Tua</option><option value="teacher">Guru</option><option value="admin">Admin</option><option value="user">Pengguna umum</option></select></label><label><span>Password sementara</span><input type="password" required minLength={12} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label><div className="form-grid__wide procurement-submit"><span>Bagikan password sementara melalui kanal aman.</span><button className="button button--soft" disabled={createUser.isPending}><Plus size={15} /> {createUser.isPending ? "Membuat..." : "Buat akun email"}</button></div></form><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Nama</th><th>Email</th><th>Role</th></tr></thead><tbody>{(usersQuery.data ?? []).map((item) => <tr key={item.id}><td>{item.name ?? "-"}</td><td>{item.email}</td><td><StatusPill tone="lime">{item.role}</StatusPill></td></tr>)}{!(usersQuery.data?.length) && <tr><td colSpan={3}><div className="empty-table-state">Belum ada akun email atau Anda belum memiliki izin admin.</div></td></tr>}</tbody></table></div></section>;
}

function SettingsPage({ onNotify, onClearDemo, canManageAccounts }: { onNotify: (message: string) => void; onClearDemo: () => void; canManageAccounts: boolean }) {
  return <div className="page-stack"><SectionHeader eyebrow="Workspace" title="Pengaturan cabang" description="Atur profil cabang, preferensi operasional, dan akses pengguna." /><div className="settings-grid"><section className="panel settings-profile"><div className="settings-profile-head"><div className="settings-logo"><img src={logoUrl} alt="Logo KIDDLES" /></div><div><span className="eyebrow">Brand cabang</span><h3>KIDDLES BSD</h3><p>Kids Learning Chinese · Franchise learning center</p></div><button className="button button--outline"><FileText size={15} /> Ganti logo</button></div><div className="form-grid"><label><span>Nama cabang</span><input defaultValue="KIDDLES BSD" /></label><label><span>Nomor WhatsApp admin</span><input defaultValue="+62 812 3456 7890" /></label><label className="form-grid__wide"><span>Alamat</span><textarea defaultValue="West Village Business Park 2, D-8\nJalan BSD Raya Pusat\nKabupaten Tangerang, Banten" /></label></div><div className="settings-save"><span><Check size={15} /> Perubahan tersimpan otomatis di draft</span><button className="button button--dark" onClick={() => onNotify("Profil cabang KIDDLES BSD berhasil disimpan.")}>Simpan perubahan</button></div></section><section className="panel settings-options"><div className="panel-title-row"><div><span className="eyebrow">Preferensi</span><h3>Pengaturan operasional</h3></div><Settings2 size={19} /></div><div className="setting-option"><span className="setting-option-icon setting-option-icon--blue"><Users size={17} /></span><span><strong>Role pengguna</strong><small>Owner, Admin, Guru, Murid/Orang Tua</small></span><ChevronRight size={16} /></div><div className="setting-option"><span className="setting-option-icon setting-option-icon--lime"><BookOpenCheck size={17} /></span><span><strong>Program & paket</strong><small>Kinder, Primary, Teens, Dewasa/HSK, Conversation</small></span><ChevronRight size={16} /></div><div className="setting-option"><span className="setting-option-icon setting-option-icon--orange"><BadgeDollarSign size={17} /></span><span><strong>Royalti franchise</strong><small>Belum diaktifkan · siapkan untuk Tahap 2</small></span><ChevronRight size={16} /></div><div className="setting-option"><span className="setting-option-icon setting-option-icon--pink"><Bell size={17} /></span><span><strong>Notifikasi jatuh tempo</strong><small>Template WhatsApp manual aktif</small></span><ChevronRight size={16} /></div></section>{canManageAccounts && <EmailAccountPanel onNotify={onNotify} />}<section className="panel demo-data-panel"><div className="panel-title-row"><div><span className="eyebrow">Testing mode</span><h3>Data contoh</h3><p>20 murid, 4 guru, 6 kelas, invoice, dan pengeluaran realistis untuk uji alur.</p></div><span className="demo-badge"><Sparkles size={14} /> Aktif</span></div><div className="demo-data-actions"><button className="button button--soft" onClick={() => onNotify("Data contoh tetap tersedia untuk sesi ini.")}><Download size={15} /> Ekspor data contoh</button><button className="button button--danger-outline" onClick={onClearDemo}>Hapus data contoh</button></div></section></div></div>;
}

function DemoEmptyState({ onRestore }: { onRestore: () => void }) {
  return <section className="panel demo-empty-state"><div className="demo-empty-icon"><Sparkles size={22} /></div><span className="eyebrow">Workspace bersih</span><h2>Data contoh sudah disembunyikan</h2><p>Gunakan Pengaturan untuk menampilkan kembali data demo atau mulai memasukkan data operasional KIDDLES BSD Anda sendiri.</p><button className="button button--dark" onClick={onRestore}><Sparkles size={15} /> Tampilkan data contoh</button></section>;
}

function StudentModal({ onClose, onSaved }: { onClose: () => void; onSaved: (message: string) => void }) {
  const utils = trpc.useUtils();
  const create = trpc.domain.students.create.useMutation({
    onSuccess: async (res) => { await utils.domain.students.list.invalidate(); onSaved(`Murid tersimpan (${res.studentNo}).`); },
    onError: (e) => onSaved(e.message),
  });
  const [form, setForm] = useState({ fullName: "", guardianName: "", guardianPhone: "", program: "Primary", remainingSessions: "8" });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({
      fullName: form.fullName,
      guardianName: form.guardianName,
      guardianPhone: form.guardianPhone || undefined,
      program: form.program,
      remainingSessions: Number(form.remainingSessions) || 0,
    });
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><div className="modal-card" role="dialog" onMouseDown={(ev) => ev.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">Murid</span><h2>Tambah murid</h2></div><button className="icon-button icon-button--large" onClick={onClose}><X size={19} /></button></div><form className="form-grid" onSubmit={submit}><label><span>Nama murid</span><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label><label><span>Nama wali</span><input required value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} /></label><label><span>WhatsApp wali</span><input value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} /></label><label><span>Program</span><select value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}><option>Primary</option><option>Kinder</option><option>Conversation</option></select></label><label><span>Sisa sesi</span><input type="number" min={0} value={form.remainingSessions} onChange={(e) => setForm({ ...form, remainingSessions: e.target.value })} /></label><div className="modal-foot form-grid__wide"><button type="button" className="button button--outline" onClick={onClose}>Batal</button><button type="submit" className="button button--dark" disabled={create.isPending}>Simpan</button></div></form></div></div>;
}

function ClassSessionModal({ onClose, onSaved }: { onClose: () => void; onSaved: (message: string) => void }) {
  const utils = trpc.useUtils();
  const createSession = trpc.domain.schedule.create.useMutation({
    onSuccess: async () => { await utils.domain.schedule.upcoming.invalidate(); onSaved("Sesi kelas berhasil disimpan."); },
    onError: (e) => onSaved(e.message || "Sesi belum tersimpan."),
  });
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const localInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const startDefault = new Date(now.getTime() - 10 * 60 * 1000);
  const endDefault = new Date(now.getTime() + 90 * 60 * 1000);
  const [form, setForm] = useState({
    className: "Primary A",
    program: "Primary",
    room: "Ruang 01",
    startsAt: localInput(startDefault),
    endsAt: localInput(endDefault),
    activateQr: true,
  });
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    createSession.mutate({
      className: form.className,
      program: form.program,
      room: form.room || undefined,
      startsAt: new Date(form.startsAt),
      endsAt: new Date(form.endsAt),
      activateQr: form.activateQr,
    });
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><div className="modal-card" role="dialog" onMouseDown={(e) => e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">Jadwal</span><h2>Buat sesi kelas</h2></div><button className="icon-button icon-button--large" onClick={onClose} aria-label="Tutup"><X size={19} /></button></div><form className="form-grid" onSubmit={submit}><label><span>Nama kelas</span><input required value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} /></label><label><span>Program</span><select value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}><option>Primary</option><option>Kinder</option><option>Conversation</option></select></label><label><span>Ruang</span><input value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} /></label><label><span>Mulai</span><input type="datetime-local" required value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} /></label><label><span>Selesai</span><input type="datetime-local" required value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} /></label><label className="form-grid__wide"><span><input type="checkbox" checked={form.activateQr} onChange={(e) => setForm({ ...form, activateQr: e.target.checked })} /> Aktifkan QR segera (untuk uji absensi)</span></label><div className="modal-foot form-grid__wide"><button type="button" className="button button--outline" onClick={onClose}>Batal</button><button type="submit" className="button button--dark" disabled={createSession.isPending}><Check size={16} /> {createSession.isPending ? "Menyimpan..." : "Simpan sesi"}</button></div></form></div></div>;
}

function LeadModal({ onClose, onSaved }: { onClose: () => void; onSaved: (message: string) => void }) {
  const createLead = trpc.domain.crm.create.useMutation({ onSuccess: () => onSaved("Lead baru berhasil ditambahkan ke pipeline."), onError: (error) => onSaved(error.message || "Lead belum dapat disimpan.") });
  const [form, setForm] = useState({ fullName: "", guardianName: "", guardianPhone: "", program: "Primary", source: "Instagram", trialAt: "", followUpAt: "", note: "" });
  const submit = (event: React.FormEvent) => { event.preventDefault(); createLead.mutate({ fullName: form.fullName, guardianName: form.guardianName, guardianPhone: form.guardianPhone || undefined, program: form.program, source: form.source, trialAt: form.trialAt ? new Date(`${form.trialAt}T10:00:00`) : undefined, followUpAt: form.followUpAt ? new Date(`${form.followUpAt}T10:00:00`) : undefined, note: form.note || undefined }); };
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="lead-modal-title" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">CRM</span><h2 id="lead-modal-title">Tambah calon murid</h2></div><button className="icon-button icon-button--large" onClick={onClose} aria-label="Tutup"><X size={19} /></button></div><form className="form-grid" onSubmit={submit}><label><span>Nama calon murid</span><input required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label><label><span>Nama orang tua/wali</span><input required value={form.guardianName} onChange={(event) => setForm({ ...form, guardianName: event.target.value })} /></label><label><span>Nomor WhatsApp</span><input value={form.guardianPhone} onChange={(event) => setForm({ ...form, guardianPhone: event.target.value })} /></label><label><span>Program</span><select value={form.program} onChange={(event) => setForm({ ...form, program: event.target.value })}><option>Kinder</option><option>Primary</option><option>Teens</option><option>Dewasa/HSK</option><option>Conversation Class</option></select></label><label><span>Sumber lead</span><select value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value })}><option>Instagram</option><option>WhatsApp</option><option>Referral</option><option>Walk-in</option><option>Lainnya</option></select></label><label><span>Jadwal trial</span><input type="date" value={form.trialAt} onChange={(event) => setForm({ ...form, trialAt: event.target.value })} /></label><label><span>Follow-up berikutnya</span><input type="date" value={form.followUpAt} onChange={(event) => setForm({ ...form, followUpAt: event.target.value })} /></label><label className="form-grid__wide"><span>Catatan</span><textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Kebutuhan belajar, preferensi jadwal, atau catatan komunikasi" /></label><div className="modal-foot form-grid__wide"><button type="button" className="button button--outline" onClick={onClose}>Batal</button><button type="submit" className="button button--dark" disabled={createLead.isPending}><Check size={16} /> {createLead.isPending ? "Menyimpan..." : "Simpan lead"}</button></div></form></div></div>;
}

function InvoiceModal({ onClose, onSaved }: { onClose: () => void; onSaved: (message: string) => void }) {
  const studentsQuery = trpc.domain.students.list.useQuery({ limit: 200 }, { retry: false });
  const packagesQuery = trpc.domain.billing.packages.useQuery(undefined, { retry: false });
  const createInvoice = trpc.domain.billing.createInvoice.useMutation({ onSuccess: (result) => { onSaved(`Invoice ${result.invoiceNumber} berhasil dibuat.`); }, onError: (error) => onSaved(error.message || "Invoice belum dapat dibuat.") });
  const [form, setForm] = useState({ studentId: "", packageId: "", discount: "0", adminFee: "0", tax: "0", dueDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 10).toISOString().slice(0, 10) });
  const selectedPackage = (packagesQuery.data ?? []).find((item) => item.id === Number(form.packageId));
  const subtotal = selectedPackage?.price ?? 0;
  const total = Math.max(0, subtotal - Number(form.discount || 0) + Number(form.adminFee || 0) + Number(form.tax || 0));
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!form.studentId || !form.packageId) { onSaved("Pilih murid dan paket terlebih dahulu."); return; } createInvoice.mutate({ studentId: Number(form.studentId), packageId: Number(form.packageId), subtotal, discount: Number(form.discount || 0), adminFee: Number(form.adminFee || 0), tax: Number(form.tax || 0), dueDate: new Date(`${form.dueDate}T23:59:59`) }); };
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><div className="modal-card invoice-modal-card" role="dialog" aria-modal="true" aria-labelledby="invoice-modal-title" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">Billing manual</span><h2 id="invoice-modal-title">Buat invoice untuk satu murid</h2></div><button className="icon-button icon-button--large" onClick={onClose} aria-label="Tutup"><X size={19} /></button></div><form className="form-grid" onSubmit={submit}><label className="form-grid__wide"><span>Murid</span><select value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })}><option value="">Pilih murid</option>{(studentsQuery.data ?? []).filter((student) => student.status === "active").map((student) => <option key={student.id} value={student.id}>{student.fullName} · {student.studentNo} · {student.classStatus === "active" ? "Kelas aktif" : "Kelas tidak aktif"}</option>)}</select></label><label className="form-grid__wide"><span>Paket</span><select value={form.packageId} onChange={(event) => setForm({ ...form, packageId: event.target.value })}><option value="">Pilih paket aktif</option>{(packagesQuery.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name} · {money(item.price)} · {item.sessionCount} sesi</option>)}</select></label><label><span>Jatuh tempo</span><input type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label><label><span>Diskon (Rp)</span><input type="number" min="0" value={form.discount} onChange={(event) => setForm({ ...form, discount: event.target.value })} /></label><label><span>Biaya admin (Rp)</span><input type="number" min="0" value={form.adminFee} onChange={(event) => setForm({ ...form, adminFee: event.target.value })} /></label><label><span>Pajak (Rp)</span><input type="number" min="0" value={form.tax} onChange={(event) => setForm({ ...form, tax: event.target.value })} /></label><div className="invoice-total-preview form-grid__wide"><span>Total invoice</span><strong>{money(total)}</strong><small>Subtotal paket: {money(subtotal)}</small></div><div className="modal-foot form-grid__wide"><button type="button" className="button button--outline" onClick={onClose}>Batal</button><button type="submit" className="button button--dark" disabled={createInvoice.isPending}><Check size={16} /> {createInvoice.isPending ? "Menyimpan..." : "Buat invoice"}</button></div></form></div></div>;
}

function Modal({ kind, onClose, onSave }: { kind: Exclude<ModalKey, null>; onClose: () => void; onSave: (message: string) => void }) {
  const config = {
    lead: { eyebrow: "CRM", title: "Tambah calon murid", button: "Simpan lead" },
    student: { eyebrow: "Data murid", title: "Tambah murid baru", button: "Simpan murid" },
    invoice: { eyebrow: "Billing", title: "Buat invoice baru", button: "Buat invoice" },
    expense: { eyebrow: "Keuangan", title: "Catat pengeluaran", button: "Simpan pengeluaran" },
    class: { eyebrow: "Jadwal", title: "Tambah kelas baru", button: "Simpan kelas" },
  }[kind];
  const fieldSets = {
    lead: ["Nama calon murid", "Nama orang tua/wali", "Nomor WhatsApp", "Program yang diminati"],
    student: ["Nama lengkap murid", "Nama orang tua/wali", "Program", "Tanggal lahir"],
    invoice: ["Pilih murid", "Pilih paket", "Jatuh tempo", "Catatan invoice"],
    expense: ["Deskripsi pengeluaran", "Kategori", "Nominal", "Tanggal"],
    class: ["Nama kelas", "Program", "Guru pengajar", "Hari & jam"],
  }[kind];
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">{config.eyebrow}</span><h2 id="modal-title">{config.title}</h2></div><button className="icon-button icon-button--large" onClick={onClose} aria-label="Tutup"><X size={19} /></button></div><div className="form-grid">{fieldSets.map((field, index) => <label key={field} className={index === fieldSets.length - 1 && kind === "lead" ? "form-grid__wide" : ""}><span>{field}</span>{field.includes("Catatan") || field.includes("Deskripsi") ? <textarea placeholder={`Masukkan ${field.toLowerCase()}`} /> : field.includes("Program") || field.includes("Kategori") || field.includes("Guru") || field.includes("Pilih") ? <select defaultValue=""><option value="" disabled>Pilih {field.toLowerCase()}</option><option>{field.includes("Program") ? "Primary" : field.includes("Kategori") ? "Honor guru" : field.includes("Guru") ? "Bu Agnes" : field.includes("paket") ? "Primary Term 4" : "Nadine Putri"}</option><option>{field.includes("Program") ? "Kinder" : field.includes("Kategori") ? "Marketing" : field.includes("Guru") ? "Kak Daniel" : field.includes("paket") ? "Kinder Term 4" : "William Hartono"}</option></select> : <input placeholder={`Masukkan ${field.toLowerCase()}`} />}</label>)}</div><div className="modal-foot"><button className="button button--outline" onClick={onClose}>Batal</button><button className="button button--dark" onClick={() => onSave(`${config.title} berhasil disimpan.`)}><Check size={16} /> {config.button}</button></div></div></div>;
}

function LoginGate({ loading = false }: { loading?: boolean }) {
  const utils = trpc.useUtils();
  const login = trpc.auth.loginEmail.useMutation({ onSuccess: async () => { await utils.auth.me.invalidate(); }, onError: (error) => setError(error.message) });
  const [email, setEmail] = useState("sanfinance2013@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  if (loading) return <div className="auth-gate"><div className="auth-gate-card"><img src={logoUrl} alt="Logo KIDDLES" /><span className="eyebrow">KIDDLES BSD · Workspace operasional</span><h1>Memeriksa sesi login...</h1><p>Sebentar, kami memeriksa akun dan role Anda.</p></div></div>;
  return <div className="auth-gate"><div className="auth-gate-card"><img src={logoUrl} alt="Logo KIDDLES" /><span className="eyebrow">KIDDLES BSD · Workspace operasional</span><h1>Login diperlukan</h1><p>Gunakan email akun yang dibuat oleh Admin KIDDLES BSD.</p><form className="form-grid" onSubmit={(event) => { event.preventDefault(); setError(""); login.mutate({ email, password }); }}><label className="form-grid__wide"><span>Email</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label className="form-grid__wide"><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{error && <p className="form-grid__wide auth-error">{error}</p>}<button className="button button--dark form-grid__wide" type="submit" disabled={login.isPending}>{login.isPending ? "Memeriksa..." : "Login dengan email"}</button></form><small>Email baru hanya dapat didaftarkan oleh akun Admin. Akun utama: sanfinance2013@gmail.com.</small></div></div>;
}

function OperationalHome() {
  const [location] = useLocation();
  const [activePage, setActivePage] = useState<PageKey>(() => pageFromPath(location));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<ModalKey>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [demoVisible, setDemoVisible] = useState(true);
  const { user, loading: authLoading } = useAuth();
  // Mode no-login: pakai user guest admin bila belum login
  const effectiveUser = user ?? {
    id: 0,
    openId: "guest:no-login",
    name: "Admin KIDDLES (No Login)",
    email: "sanfinance2013@gmail.com",
    role: "admin" as const,
  };

  useEffect(() => {
    setActivePage(pageFromPath(location));
  }, [location]);

  const pageTitle = useMemo(() => navSections.flatMap((section) => section.items).find((item) => item.key === activePage)?.label ?? "Dashboard", [activePage]);
  const role = effectiveUser.role === "admin" ? "Admin" : effectiveUser.role === "teacher" ? "Guru" : effectiveUser.role === "parent" ? "Murid/Orang Tua" : effectiveUser.role === "owner" ? "Owner" : "Murid/Orang Tua";
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 3200);
  };
  const openAction = (nextModal: Exclude<ModalKey, null>) => setModal(nextModal);
  const handleSave = (message: string) => {
    setModal(null);
    notify(message);
  };
  const navigate = (page: PageKey) => {
    setActivePage(page);
    setMobileOpen(false);
    setQuery("");
  };
  const clearDemo = () => {
    setDemoVisible(false);
    notify("Data contoh sudah disembunyikan dari workspace ini.");
  };

  // NO-LOGIN MODE: jangan tunggu auth & jangan tampilkan LoginGate
  // (set ALLOW_NO_LOGIN=0 + kembalikan gate ini bila ingin login wajib lagi)
  if (false && authLoading) return <LoginGate loading />;
  if (false && !user) return <LoginGate />;

  return <div className={`app-shell ${activePage === "dashboard" ? "app-shell--home" : ""}`}>
    <main className="main-shell">
      <header className="topbar"><div className="topbar-left"><button className="icon-button home-nav-button" onClick={() => navigate("dashboard")} aria-label="Kembali ke menu ikon"><House size={19} /></button><div className="breadcrumb"><span>KIDDLES BSD</span><ChevronRight size={14} /><strong>{pageTitle}</strong></div></div><div className="topbar-actions"><label className="global-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari murid, invoice, lead..." /><kbd>⌘ K</kbd></label><button className="icon-button notification-button" onClick={() => notify("Tidak ada notifikasi baru.")} aria-label="Notifikasi"><Bell size={18} /><i /></button><div className="role-select"><strong>{role}</strong><ChevronDown size={14} /></div><Avatar initials={(effectiveUser.name ?? "KIDDLES").split(" ").map((part) => part[0]).join("").slice(0, 2)} tone="pink" /></div></header>
      <div className="page-content"><div className="content-heading-mobile"><span className="eyebrow">Workspace KIDDLES BSD</span><h1>{pageTitle}</h1></div>{!demoVisible && <div className="demo-hidden-banner"><Sparkles size={16} /><span>Data contoh sedang disembunyikan. Anda dapat mengaktifkannya kembali di Pengaturan.</span><button onClick={() => { setDemoVisible(true); notify("Data contoh ditampilkan kembali."); }}>Tampilkan kembali</button></div>}{!demoVisible && activePage !== "settings" ? <DemoEmptyState onRestore={() => { setDemoVisible(true); notify("Data contoh ditampilkan kembali."); }} /> : <>{activePage === "dashboard" && <HomeIconBase role={role} userName={effectiveUser.name ?? "Pengguna KIDDLES"} onNavigate={navigate} onNotify={notify} onRoleChange={() => notify("Role ditentukan oleh akun login dan tidak dapat diganti dari mode demo.")} />}{activePage === "tasks" && <TasksPage role={role} onNavigate={navigate} onNotify={notify} />} {activePage === "crm" && <CrmPage onAction={openAction} onNotify={notify} query={query} />}{activePage === "schedule" && <SchedulePage onAction={openAction} onNotify={notify} />}{activePage === "attendance" && <AttendancePage onNotify={notify} />}{activePage === "scan" && <ScanQrPage onNotify={notify} />}{activePage === "staffAttendance" && <StaffAttendancePage onNotify={notify} />}{activePage === "students" && <StudentsPage onAction={openAction} onNotify={notify} query={query} />}{activePage === "billing" && <BillingPage onAction={openAction} onNotify={notify} query={query} />}{activePage === "procurement" && <ProcurementPage onNotify={notify} />}{activePage === "finance" && <FinancePage onAction={openAction} onNotify={notify} />}{activePage === "cashflow" && <CashflowTrackingPage onNotify={notify} />}{activePage === "reports" && <MonthlyReportsPage onNotify={notify} />}{activePage === "tax" && <TaxPage onNotify={notify} />}{activePage === "portal" && <PortalPage onNotify={notify} />}{activePage === "settings" && <SettingsPage onNotify={notify} onClearDemo={clearDemo} canManageAccounts={role === "Admin" || role === "Owner"} />}</>}</div>
    </main>
    {toast && <div className="toast"><span className="toast-check"><Check size={14} /></span><span>{toast}</span><button onClick={() => setToast(null)} aria-label="Tutup pesan"><X size={15} /></button></div>}
    {modal === "lead" ? <LeadModal onClose={() => setModal(null)} onSaved={handleSave} /> : modal === "invoice" ? <InvoiceModal onClose={() => setModal(null)} onSaved={handleSave} /> : modal === "class" ? <ClassSessionModal onClose={() => setModal(null)} onSaved={handleSave} /> : modal === "student" ? <StudentModal onClose={() => setModal(null)} onSaved={handleSave} /> : modal && <Modal kind={modal} onClose={() => setModal(null)} onSave={handleSave} />}
    <AdminAssistant role={role} page={pageTitle} />
  </div>;
}


function demoDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value));
}

function demoDateTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function demoStatusLabel(status: string) {
  const labels: Record<string, string> = {
    new: "Baru",
    contacted: "Dihubungi",
    trial_scheduled: "Trial dijadwalkan",
    trial_done: "Sudah trial",
    enrolled: "Daftar",
    lost: "Tidak jadi",
    unpaid: "Belum bayar",
    partial: "Sebagian",
    paid: "Lunas",
    overdue: "Jatuh tempo",
    review: "Menunggu review",
    ready: "Siap dibayar",
  };
  return labels[status] ?? status;
}

function printDemoInvoice(invoice: DemoInvoice) {
  return openPrintDocument(`Invoice ${invoice.invoiceNumber}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Kids Learning Chinese · Demo presentasi</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>INVOICE</strong><br>${escapeHtml(invoice.invoiceNumber)}<br>${escapeHtml(demoDate(invoice.dueDate))}</div></div><h1>Tagihan Program Belajar</h1><div class="box"><strong>Ditagihkan kepada</strong><br>${escapeHtml(invoice.studentName)}<br><span class="muted">Program ${escapeHtml(invoice.packageName)} · Data contoh</span></div><h2>Rincian pembayaran</h2><table><thead><tr><th>Deskripsi</th><th>Nominal</th></tr></thead><tbody><tr><td>${escapeHtml(invoice.packageName)}</td><td>${money(invoice.subtotal)}</td></tr><tr><td>Biaya administrasi</td><td>${money(invoice.adminFee)}</td></tr><tr><td>Pajak</td><td>${money(invoice.tax)}</td></tr><tr class="total"><td>Total tagihan</td><td>${money(invoice.total)}</td></tr></tbody></table><div class="box"><strong>Status: ${escapeHtml(demoStatusLabel(invoice.status))}</strong><br><span class="muted">Sudah dibayar: ${money(invoice.paidAmount)} · Jatuh tempo: ${escapeHtml(demoDate(invoice.dueDate))}</span></div><div class="footer">DOKUMEN DEMO — Data contoh untuk presentasi KIDDLES BSD. Simpan sebagai PDF melalui dialog Print browser.</div>`);
}

function printDemoPayroll(item: (typeof demoPayroll)[number]) {
  return openPrintDocument(`Slip Payroll ${item.teacherName}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Teacher payroll statement · Demo presentasi</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>SLIP HONOR</strong><br>Desember 2026</div></div><h1>Slip Honor Guru</h1><div class="box"><strong>${escapeHtml(item.teacherName)}</strong><br><span class="muted">Pengajar KIDDLES BSD · ${escapeHtml(demoStatusLabel(item.status))}</span></div><h2>Rincian honor</h2><table><tbody><tr><td>Sesi mengajar</td><td>${item.sessions} sesi</td></tr><tr><td>Honor kotor</td><td>${money(item.gross)}</td></tr><tr><td>PPh 21 / potongan pajak</td><td>-${money(item.tax)}</td></tr><tr><td>Potongan lain</td><td>-${money(item.deductions)}</td></tr><tr class="total"><td>Honor bersih</td><td>${money(item.net)}</td></tr></tbody></table><div class="signature"><span>Disiapkan Admin</span><span>Disetujui Owner</span></div><div class="footer">DOKUMEN DEMO — Slip payroll internal KIDDLES BSD.</div>`);
}

function printDemoReport() {
  const rows = demoReport.journals.map((entry) => `<tr><td>${escapeHtml(entry.entryNumber)}</td><td>${escapeHtml(entry.description)}</td><td>${escapeHtml(demoDate(entry.entryDate))}</td><td>${money(entry.amount)}</td></tr>`).join("");
  return openPrintDocument(`Laporan Keuangan ${demoReport.period}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Laporan keuangan bulanan · Data demo</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>PERIODE</strong><br>${escapeHtml(demoReport.period)}</div></div><h1>Laporan Keuangan Bulanan</h1><div class="box"><strong>Periode laporan: Desember 2026</strong><br><span class="muted">Ringkasan jurnal berstatus posted pada dataset demo.</span></div><h2>Ringkasan</h2><table><tbody><tr><td>Pendapatan</td><td>${money(demoReport.revenue)}</td></tr><tr><td>Beban</td><td>${money(demoReport.expense)}</td></tr><tr class="total"><td>Laba / (rugi) bersih</td><td>${money(demoReport.netIncome)}</td></tr><tr><td>Total aset</td><td>${money(demoReport.assets)}</td></tr><tr><td>Total liabilitas</td><td>${money(demoReport.liabilities)}</td></tr></tbody></table><h2>Jurnal periode berjalan</h2><table><thead><tr><th>No. jurnal</th><th>Uraian</th><th>Tanggal</th><th>Nominal</th></tr></thead><tbody>${rows}</tbody></table><div class="footer">DOKUMEN DEMO — Laporan internal KIDDLES BSD untuk presentasi, bukan pengganti SPT atau opini akuntan.</div>`);
}

function printDemoTax() {
  const rows = demoTaxRows.map((row) => `<tr><td>${escapeHtml(row.taxType)}</td><td>${money(row.taxBase)}</td><td>${escapeHtml(row.rate)}</td><td>${money(row.taxAmount)}</td><td>${escapeHtml(demoStatusLabel(row.status))}</td></tr>`).join("");
  const total = demoTaxRows.reduce((sum, row) => sum + row.taxAmount, 0);
  return openPrintDocument("Laporan Pajak KIDDLES BSD", `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Laporan pajak internal · Data demo</div></div><div class="meta"><strong>MASA PAJAK</strong><br>Desember 2026</div></div><h1>Laporan Pajak Masa</h1><div class="box"><strong>Profil pajak: KIDDLES BSD</strong><br><span class="muted">Dokumen kerja untuk rekonsiliasi sebelum pelaporan resmi DJP.</span></div><h2>Rekap per jenis pajak</h2><table><thead><tr><th>Jenis pajak</th><th>Dasar</th><th>Tarif</th><th>Pajak</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table><div class="box"><strong>Total pajak tercatat: ${money(total)}</strong></div><div class="footer">DOKUMEN DEMO — Tarif, status PKP, fasilitas, dan kewajiban pelaporan wajib diverifikasi sebelum pelaporan resmi.</div>`);
}

function printDemoAnnualReport() {
  const totalRevenue = demoMonthlyReports.reduce((sum, row) => sum + row.revenue, 0);
  const totalExpense = demoMonthlyReports.reduce((sum, row) => sum + row.expense, 0);
  const rows = demoMonthlyReports.map((row) => `<tr><td>${escapeHtml(row.label)}</td><td class="num">${money(row.revenue)}</td><td class="num">${money(row.expense)}</td><td class="num">${money(row.revenue - row.expense)}</td><td class="num">${row.invoices}</td><td class="num">${row.attendance}%</td></tr>`).join("");
  return openPrintDocument("Laporan Keuangan Tahunan KIDDLES BSD", `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Laporan operasional tahunan · Data dummy</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>TAHUN 2026</strong><br>12 bulan operasional</div></div><h1>Laporan Keuangan Tahunan</h1><div class="box"><strong>Asumsi demo</strong><br>Project berjalan Januari–Desember 2026 dengan data pendapatan, beban, invoice, dan kehadiran yang terisi setiap bulan.</div><table><thead><tr><th>Periode</th><th class="num">Pendapatan</th><th class="num">Beban</th><th class="num">Laba bersih</th><th class="num">Invoice</th><th class="num">Hadir</th></tr></thead><tbody>${rows}<tr class="total"><td>Total / rata-rata</td><td class="num">${money(totalRevenue)}</td><td class="num">${money(totalExpense)}</td><td class="num">${money(totalRevenue - totalExpense)}</td><td class="num">${demoMonthlyReports.reduce((sum, row) => sum + row.invoices, 0)}</td><td class="num">${Math.round(demoMonthlyReports.reduce((sum, row) => sum + row.attendance, 0) / demoMonthlyReports.length)}%</td></tr></tbody></table><h2>Catatan laporan</h2><ul class="check"><li>Angka hanya untuk simulasi presentasi dan pengujian alur aplikasi.</li><li>Nilai live akan berasal dari invoice, payroll, procurement, pembayaran, dan jurnal yang diposting.</li><li>Rekonsiliasi bank, pajak, dan penutupan buku tetap dilakukan sebelum laporan resmi.</li></ul><div class="footer">DOKUMEN DEMO — Laporan tahunan contoh KIDDLES BSD, bukan laporan resmi perusahaan.</div>`);
}

function printDemoAnnualOperations() {
  const ops = demoYearlyOperations;
  return openPrintDocument("Laporan Operasional Tahunan KIDDLES BSD", `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Ringkasan operasional tahunan · Data dummy</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>TAHUN 2026</strong><br>Owner Demo</div></div><h1>Laporan Operasional Tahunan</h1><div class="box"><strong>Asumsi</strong><br>KIDDLES BSD telah berjalan selama satu tahun. Data mencakup konsumen, murid, karyawan, kelas, billing, procurement, payroll, pajak, BPJS, dan dokumen yang dihasilkan.</div><h2>1. Konsumen dan CRM</h2><table><tr><td>Konsumen awal / baru / berhenti</td><td>${ops.customers.opening} / ${ops.customers.newCustomers} / ${ops.customers.stopped}</td></tr><tr><td>Konsumen akhir tahun</td><td>${ops.customers.closing} keluarga · ${ops.customers.active} aktif</td></tr><tr><td>Total lead dan konversi</td><td>${ops.crm.totalLeads} lead · ${ops.crm.enrolled} murid · ${ops.crm.conversion}%</td></tr></table><h2>2. Murid, kelas, dan staf</h2><table><tr><td>Murid terdaftar / aktif</td><td>${ops.students.totalRegistered} / ${ops.students.active}</td></tr><tr><td>Kelas aktif / sesi selesai</td><td>${ops.classes.activeClasses} / ${ops.classes.completedSessions}</td></tr><tr><td>Scan QR / rata-rata hadir</td><td>${ops.classes.qrScans.toLocaleString("id-ID")} / ${ops.classes.averageAttendance}%</td></tr><tr><td>Karyawan / guru / admin</td><td>${ops.staff.total} / ${ops.staff.teachers} / ${ops.staff.admin}</td></tr></table><h2>3. Billing, procurement, dan compliance</h2><table><tr><td>Invoice terbit / lunas / overdue</td><td>${ops.billing.invoicesIssued} / ${ops.billing.paid} / ${ops.billing.overdue}</td></tr><tr><td>Purchase order / pemasok</td><td>${ops.procurement.purchaseOrders} / ${ops.procurement.vendors}</td></tr><tr><td>Total procurement</td><td>${money(ops.procurement.totalSpend)}</td></tr><tr><td>PPh 21 / PPh Final UMKM</td><td>${money(ops.compliance.pph21)} / ${money(ops.compliance.umkmFinal)}</td></tr><tr><td>BPJS perusahaan / karyawan</td><td>${money(ops.compliance.bpjsCompany)} / ${money(ops.compliance.bpjsEmployee)}</td></tr></table><h2>4. Dokumen</h2><p>${ops.documents.invoices} invoice, ${ops.documents.payrollSlips} slip payroll, ${ops.documents.attendanceReports} rekap absensi, ${ops.documents.monthlyReports} laporan bulanan, ${ops.documents.taxReports} laporan pajak, dan ${ops.documents.procurementDocs} dokumen procurement.</p><div class="footer">DOKUMEN DEMO — Ringkasan operasional contoh untuk presentasi dan pengujian aplikasi.</div>`);
}

function printDemoReceipt(invoice: DemoInvoice) {
  return openPrintDocument(`Kuitansi ${invoice.invoiceNumber}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Kuitansi pembayaran · Data demo</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>KUITANSI</strong><br>${escapeHtml(invoice.invoiceNumber)}<br>${escapeHtml(demoDate(invoice.dueDate))}</div></div><h1>Bukti Penerimaan Pembayaran</h1><div class="box green"><strong>Telah diterima dari</strong><br>${escapeHtml(invoice.studentName)}<br><span class="muted">Program ${escapeHtml(invoice.packageName)}</span></div><table><tbody><tr><td>No. invoice</td><td>${escapeHtml(invoice.invoiceNumber)}</td></tr><tr><td>Total invoice</td><td>${money(invoice.total)}</td></tr><tr><td>Jumlah diterima</td><td>${money(invoice.paidAmount || invoice.total)}</td></tr><tr class="total"><td>Sisa tagihan</td><td>${money(Math.max(0, invoice.total - invoice.paidAmount))}</td></tr></tbody></table><div class="signature"><div>Dibuat oleh Admin<div class="line">KIDDLES BSD</div></div><div>Diterima oleh Orang Tua<div class="line">Tanda tangan</div></div></div><div class="footer">DOKUMEN DEMO — Kuitansi contoh untuk presentasi. Bukti pembayaran resmi mengikuti verifikasi transaksi.</div>`);
}

function printDemoProcurement(item = demoProcurements[0]) {
  return openPrintDocument(`Bukti Pembelian ${item.purchaseNumber}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Bukti procurement dan pencatatan akuntansi · Data demo</div><div class="muted">West Village Business Park 2, D-8 · Kabupaten Tangerang</div></div><div class="meta"><strong>BUKTI PEMBELIAN</strong><br>${escapeHtml(item.purchaseNumber)}<br>${escapeHtml(demoDate(item.purchaseDate))}</div></div><h1>Dokumen Pembelian</h1><div class="box"><strong>Pemasok</strong><br>${escapeHtml(item.vendorName)}<br><span class="muted">Metode pembayaran: ${escapeHtml(item.paymentMethod)}</span></div><table><tbody><tr><th>Barang / jasa</th><th>Kategori</th><th class="num">Nominal</th></tr><tr><td>${escapeHtml(item.itemName)}</td><td>${escapeHtml(item.category)}</td><td class="num">${money(item.subtotal)}</td></tr><tr><td colspan="2">Pajak</td><td class="num">${money(item.tax)}</td></tr><tr class="total"><td colspan="2">Total pembelian</td><td class="num">${money(item.total)}</td></tr></tbody></table><h2>Pemetaan jurnal</h2><p>Debit: ${escapeHtml(item.expenseAccount)} · Kredit: ${escapeHtml(item.paymentMethod === "Payable" ? "Utang usaha" : item.paymentMethod)}</p><div class="footer">DOKUMEN DEMO — Bukti pembelian dan jurnal contoh, bukan faktur pajak resmi.</div>`);
}

function printDemoAttendance() {
  const session = demoSessions[1];
  const rows = demoAttendance.filter((row) => row.sessionId === session.id).map((row) => `<tr><td>${escapeHtml(row.studentName)}</td><td>${escapeHtml(row.status)}</td><td>${escapeHtml(row.recordedAt)}</td><td>QR demo</td></tr>`).join("");
  return openPrintDocument(`Absensi ${session.className}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Rekap absensi kelas · Data demo</div></div><div class="meta"><strong>ABSENSI</strong><br>${escapeHtml(session.className)}<br>${escapeHtml(demoDate(session.startsAt))}</div></div><h1>Rekap Kehadiran Murid</h1><div class="box"><strong>${escapeHtml(session.className)}</strong><br>${escapeHtml(session.teacherName)} · ${escapeHtml(session.room)}<br><span class="muted">QR aktif · ${session.enrolled} dari ${session.capacity} kursi terisi</span></div><table><thead><tr><th>Murid</th><th>Status</th><th>Waktu</th><th>Sumber</th></tr></thead><tbody>${rows}</tbody></table><div class="footer">DOKUMEN DEMO — Rekap absensi contoh. Pada production, status hadir dapat mengurangi sisa course murid.</div>`);
}

function printDemoParentStatement() {
  const student = demoStudents[0];
  return openPrintDocument(`Laporan Murid ${student.fullName}`, `<div class="head"><div><div class="brand">KIDDLES BSD</div><div class="muted">Laporan perkembangan dan administrasi murid · Data demo</div></div><div class="meta"><strong>PORTAL ORANG TUA</strong><br>Desember 2026</div></div><h1>Ringkasan Murid</h1><div class="box"><strong>${escapeHtml(student.fullName)}</strong><br>No. induk: ${escapeHtml(student.studentNo)} · Program: ${escapeHtml(student.program)}<br>Wali: ${escapeHtml(student.guardianName)} · ${escapeHtml(student.guardianPhone)}</div><table><tbody><tr><td>Status murid</td><td>${student.status === "active" ? "Aktif" : "Cuti"}</td></tr><tr><td>Status kelas</td><td>${student.classStatus === "active" ? "Aktif" : "Tidak aktif"}</td></tr><tr><td>Sisa course</td><td>${student.remainingSessions} sesi</td></tr><tr><td>Kehadiran periode</td><td>96% · 24 dari 25 sesi</td></tr><tr class="total"><td>Invoice berikutnya</td><td>${money(demoInvoices[0].total)}</td></tr></tbody></table><div class="footer">DOKUMEN DEMO — Ringkasan untuk orang tua/wali. Data contoh untuk presentasi.</div>`);
}

const demoRevenueRows = [
  { label: "Kelas reguler dan term course", account: "4100 Pendapatan kursus", amount: 21400000 },
  { label: "Private, conversation, dan HSK", account: "4110 Pendapatan program khusus", amount: 7240000 },
];
const demoExpenseRows = [
  { label: "Honor guru dan payroll", account: "5300 Beban tenaga pengajar", amount: 8850000 },
  { label: "Bahan ajar dan worksheet", account: "5100 Beban bahan ajar", amount: 1250000 },
  { label: "Operasional dan kebersihan", account: "5200 Beban operasional", amount: 680000 },
  { label: "Administrasi bank dan layanan", account: "5250 Beban administrasi", amount: 46000 },
];
const demoBalanceRows = [
  { label: "Bank KIDDLES BSD", account: "1100 · Aset lancar", amount: 18250000 },
  { label: "Peralatan kantor dan QR stand", account: "1200 · Aset tetap", amount: 3996000 },
  { label: "Utang usaha procurement", account: "2100 · Liabilitas", amount: 3996000 },
  { label: "Modal dan laba ditahan", account: "3100 · Ekuitas", amount: 18254000 },
];

function DemoReportDetails() {
  const outstanding = demoInvoices.filter((invoice) => invoice.status !== "paid");
  return <div className="page-stack" style={{ marginTop: 18 }}><section className="panel"><SectionHeader eyebrow="Rincian laporan dummy" title="Laba-rugi dan neraca" description="Contoh data terisi agar calon buyer dapat melihat bentuk laporan sebelum memakai data operasional." /><div className="report-summary-grid"><section><h3>Pendapatan</h3><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Uraian</th><th>Akun</th><th>Nominal</th></tr></thead><tbody>{demoRevenueRows.map((row) => <tr key={row.label}><td>{row.label}</td><td>{row.account}</td><td><strong>{money(row.amount)}</strong></td></tr>)}<tr><td colSpan={2}><strong>Total pendapatan</strong></td><td><strong>{money(demoReport.revenue)}</strong></td></tr></tbody></table></div></section><section><h3>Beban</h3><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Uraian</th><th>Akun</th><th>Nominal</th></tr></thead><tbody>{demoExpenseRows.map((row) => <tr key={row.label}><td>{row.label}</td><td>{row.account}</td><td><strong>{money(row.amount)}</strong></td></tr>)}<tr><td colSpan={2}><strong>Total beban</strong></td><td><strong>{money(demoReport.expense)}</strong></td></tr></tbody></table></div></section></div></section><section className="panel"><SectionHeader eyebrow="Posisi keuangan" title="Neraca ringkas terisi" description="Aset, liabilitas, dan ekuitas pada akhir periode demo." /><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Uraian</th><th>Klasifikasi akun</th><th>Saldo</th></tr></thead><tbody>{demoBalanceRows.map((row) => <tr key={row.label}><td>{row.label}</td><td>{row.account}</td><td><strong>{money(row.amount)}</strong></td></tr>)}</tbody></table></div></section><section className="panel"><SectionHeader eyebrow="Piutang pelanggan" title="Invoice yang masih terbuka" description="Contoh daftar yang perlu ditindaklanjuti oleh Admin." /><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>No. invoice</th><th>Murid</th><th>Jatuh tempo</th><th>Status</th><th>Sisa</th></tr></thead><tbody>{outstanding.map((invoice) => <tr key={invoice.id}><td><strong>{invoice.invoiceNumber}</strong></td><td>{invoice.studentName}</td><td>{demoDate(invoice.dueDate)}</td><td><StatusPill tone="orange">{demoStatusLabel(invoice.status)}</StatusPill></td><td><strong>{money(invoice.total - invoice.paidAmount)}</strong></td></tr>)}<tr><td colSpan={4}><strong>Total piutang demo</strong></td><td><strong>{money(outstanding.reduce((sum, invoice) => sum + invoice.total - invoice.paidAmount, 0))}</strong></td></tr></tbody></table></div></section></div>;
}

function DemoAnnualReport() {
  const totalRevenue = demoMonthlyReports.reduce((sum, row) => sum + row.revenue, 0);
  const totalExpense = demoMonthlyReports.reduce((sum, row) => sum + row.expense, 0);
  const totalInvoices = demoMonthlyReports.reduce((sum, row) => sum + row.invoices, 0);
  const averageAttendance = Math.round(demoMonthlyReports.reduce((sum, row) => sum + row.attendance, 0) / demoMonthlyReports.length);
  return <section className="panel" style={{ marginTop: 18 }}><SectionHeader eyebrow="Simulasi 1 tahun" title="Performa operasional Januari–Desember 2026" description="Data dummy ini menggambarkan project yang sudah berjalan satu tahun dengan pendapatan dan beban setiap bulan." /><div className="accounting-kpis"><div className="panel accounting-kpi"><span>Total pendapatan 1 tahun</span><strong>{money(totalRevenue)}</strong><small>12 bulan terisi</small></div><div className="panel accounting-kpi"><span>Total beban 1 tahun</span><strong>{money(totalExpense)}</strong><small>Payroll dan operasional</small></div><div className="panel accounting-kpi"><span>Laba bersih 1 tahun</span><strong className="text-lime">{money(totalRevenue - totalExpense)}</strong><small>Sebelum penyesuaian pajak tahunan</small></div><div className="panel accounting-kpi"><span>Rata-rata kehadiran</span><strong>{averageAttendance}%</strong><small>{totalInvoices} invoice tercatat</small></div></div><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Periode</th><th>Pendapatan</th><th>Beban</th><th>Laba bersih</th><th>Invoice</th><th>Kehadiran</th></tr></thead><tbody>{demoMonthlyReports.map((row) => <tr key={row.period}><td><strong>{row.label}</strong></td><td>{money(row.revenue)}</td><td>{money(row.expense)}</td><td><strong className="text-lime">{money(row.revenue - row.expense)}</strong></td><td>{row.invoices}</td><td>{row.attendance}%</td></tr>)}<tr><td><strong>Total / rata-rata</strong></td><td><strong>{money(totalRevenue)}</strong></td><td><strong>{money(totalExpense)}</strong></td><td><strong className="text-lime">{money(totalRevenue - totalExpense)}</strong></td><td><strong>{totalInvoices}</strong></td><td><strong>{averageAttendance}%</strong></td></tr></tbody></table></div></section>;
}

function DemoAnnualOperations() {
  const ops = demoYearlyOperations;
  const sectionRows = [
    ["Konsumen awal tahun", `${ops.customers.opening} keluarga`],
    ["Konsumen baru", `${ops.customers.newCustomers} keluarga`],
    ["Konsumen berhenti", `${ops.customers.stopped} keluarga`],
    ["Konsumen akhir tahun", `${ops.customers.closing} keluarga`],
    ["Murid terdaftar", `${ops.students.totalRegistered} murid`],
    ["Murid aktif", `${ops.students.active} murid`],
    ["Sesi dibeli / digunakan", `${ops.students.sessionsPurchased} / ${ops.students.sessionsUsed} sesi`],
    ["Karyawan total", `${ops.staff.total} orang`],
    ["Guru aktif", `${ops.staff.teachers} orang`],
    ["Kelas aktif", `${ops.classes.activeClasses} kelas`],
    ["Sesi kelas selesai", `${ops.classes.completedSessions} sesi`],
    ["Scan QR absensi", `${ops.classes.qrScans.toLocaleString("id-ID")} scan`],
  ];
  return <section className="panel" style={{ marginTop: 18 }}><SectionHeader eyebrow="Ringkasan semua modul" title="Asumsi KIDDLES sudah berjalan satu tahun" description="Angka dummy ini menunjukkan informasi yang biasanya dikumpulkan aplikasi selama satu tahun operasional." /><div className="accounting-kpis"><div className="panel accounting-kpi"><span>Konsumen akhir tahun</span><strong>{ops.customers.closing}</strong><small>{ops.customers.active} aktif · retensi {ops.customers.retention}%</small></div><div className="panel accounting-kpi"><span>Lead menjadi murid</span><strong>{ops.crm.enrolled}</strong><small>{ops.crm.totalLeads} lead · konversi {ops.crm.conversion}%</small></div><div className="panel accounting-kpi"><span>Karyawan aktif</span><strong>{ops.staff.active}</strong><small>{ops.staff.teachers} guru · {ops.staff.admin} admin · {ops.staff.owner} owner</small></div><div className="panel accounting-kpi"><span>Invoice tertagih</span><strong>{ops.billing.collectionRate}%</strong><small>{ops.billing.paid} lunas · {ops.billing.overdue} overdue</small></div></div><div className="report-summary-grid"><section><h3>Operasional pelanggan dan kelas</h3><div className="snapshot-table-wrap"><table className="data-table"><tbody>{sectionRows.map(([label, value]) => <tr key={label}><td>{label}</td><td><strong>{value}</strong></td></tr>)}</tbody></table></div></section><section><h3>Billing, procurement, dan kepatuhan</h3><div className="snapshot-table-wrap"><table className="data-table"><tbody><tr><td>Invoice diterbitkan</td><td><strong>{ops.billing.invoicesIssued}</strong></td></tr><tr><td>Invoice sebagian / overdue</td><td><strong>{ops.billing.partial} / {ops.billing.overdue}</strong></td></tr><tr><td>Purchase order</td><td><strong>{ops.procurement.purchaseOrders}</strong></td></tr><tr><td>Pemasok</td><td><strong>{ops.procurement.vendors}</strong></td></tr><tr><td>Total procurement</td><td><strong>{money(ops.procurement.totalSpend)}</strong></td></tr><tr><td>Aset baru</td><td><strong>{money(ops.procurement.assetsAdded)}</strong></td></tr><tr><td>PPh 21 setahun</td><td><strong>{money(ops.compliance.pph21)}</strong></td></tr><tr><td>PPh Final UMKM</td><td><strong>{money(ops.compliance.umkmFinal)}</strong></td></tr><tr><td>Iuran BPJS perusahaan</td><td><strong>{money(ops.compliance.bpjsCompany)}</strong></td></tr></tbody></table></div></section></div><div className="panel" style={{ marginTop: 14 }}><h3>Dokumen yang dihasilkan selama satu tahun</h3><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Jenis dokumen</th><th>Jumlah dummy</th><th>Untuk siapa</th></tr></thead><tbody><tr><td>Invoice dan kuitansi</td><td><strong>{ops.documents.invoices} / {ops.documents.receipts}</strong></td><td>Orang tua / konsumen</td></tr><tr><td>Slip payroll</td><td><strong>{ops.documents.payrollSlips}</strong></td><td>Guru dan Admin</td></tr><tr><td>Rekap absensi</td><td><strong>{ops.documents.attendanceReports}</strong></td><td>Guru, Admin, Owner</td></tr><tr><td>Laporan bulanan dan tahunan</td><td><strong>{ops.documents.monthlyReports} / {ops.documents.annualReports}</strong></td><td>Owner dan akuntansi</td></tr><tr><td>Laporan pajak dan BPJS</td><td><strong>{ops.documents.taxReports} / {ops.compliance.bpjsReports}</strong></td><td>Admin, Owner, konsultan</td></tr><tr><td>Dokumen procurement</td><td><strong>{ops.documents.procurementDocs}</strong></td><td>Admin, Owner, pemasok</td></tr></tbody></table></div></div></section>;
}

function DemoCrmPage({ onNotify }: { onNotify: (message: string) => void }) {
  const [rows, setRows] = useState(demoLeads);
  const columns = [{ key: "new", label: "Baru", tone: "pink" as Tone }, { key: "contacted", label: "Dihubungi", tone: "blue" as Tone }, { key: "trial_scheduled", label: "Trial dijadwalkan", tone: "orange" as Tone }, { key: "trial_done", label: "Sudah trial", tone: "lime" as Tone }, { key: "enrolled", label: "Daftar", tone: "lime" as Tone }];
  const changeStatus = (id: number, status: DemoLeadStatus) => { setRows((current) => current.map((lead) => lead.id === id ? { ...lead, status } : lead)); onNotify("Status lead diperbarui di mode demo."); };
  return <div className="page-stack"><SectionHeader eyebrow="Demo CRM" title="Pipeline calon murid" description="Contoh alur dari lead masuk, trial, follow-up, sampai konversi menjadi murid." action="Tambah lead demo" onAction={() => onNotify("Lead demo baru siap ditambahkan; tidak ada data produksi yang diubah.")} /><div className="stats-strip"><div><span>Total lead</span><strong>{rows.length}</strong><small>Data contoh</small></div><div><span>Trial minggu ini</span><strong>{rows.filter((lead) => lead.trialAt).length}</strong><small>Perlu dipantau</small></div><div><span>Sudah daftar</span><strong>{rows.filter((lead) => lead.status === "enrolled").length}</strong><small>Konversi demo</small></div><div><span>Perlu follow-up</span><strong>{rows.filter((lead) => lead.followUpAt).length}</strong><small>Prioritas admin</small></div></div><div className="pipeline-grid">{columns.map((column) => <div className="pipeline-column" key={column.key}><div className="pipeline-heading"><span className={`pipeline-dot pipeline-dot--${column.tone}`} /><strong>{column.label}</strong><span>{rows.filter((lead) => lead.status === column.key).length}</span></div><div className="pipeline-cards">{rows.filter((lead) => lead.status === column.key).map((lead) => <div className="lead-card" key={lead.id}><div className="lead-card-top"><Avatar initials={lead.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2)} tone={column.tone} size="sm" /><select className="lead-status-select" value={lead.status} onChange={(event) => changeStatus(lead.id, event.target.value as DemoLeadStatus)} aria-label={`Status ${lead.fullName}`}>{columns.map((option) => <option key={option.key} value={option.key}>{option.label}</option>)}</select></div><strong>{lead.fullName}</strong><span className="lead-guardian">Orang tua: {lead.guardianName}</span><div className="lead-card-meta"><StatusPill tone={column.tone}>{lead.program}</StatusPill><span>{lead.trialAt ? demoDateTime(lead.trialAt) : "Trial belum dijadwalkan"}</span></div><div className="lead-card-footer"><span>{lead.source}</span><button onClick={() => changeStatus(lead.id, "enrolled")}>{lead.status === "enrolled" ? "Sudah jadi murid" : "Konversi demo"} <ChevronRight size={14} /></button></div></div>)}</div></div>)}</div></div>;
}

function DemoSchedulePage({ onNotify }: { onNotify: (message: string) => void }) {
  const [sessions, setSessions] = useState(demoSessions);
  const toggleQr = (id: number) => { setSessions((current) => current.map((item) => item.id === id ? { ...item, qrStatus: item.qrStatus === "active" ? "closed" : "active" } : item)); onNotify("Status QR kelas berubah di mode demo."); };
  return <div className="page-stack"><SectionHeader eyebrow="Demo operasional" title="Jadwal & kelas" description="Contoh jadwal, guru, kapasitas kelas, dan QR yang aktif pada jam pelajaran." action="Tambah kelas demo" onAction={() => onNotify("Kelas demo baru siap dibuat; database produksi tetap aman.")} /><section className="panel schedule-panel"><div className="schedule-list">{sessions.map((item) => <div className="schedule-row" key={item.id}><div className="schedule-time"><strong>{new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(item.startsAt))}</strong><span>{Math.round((new Date(item.endsAt).getTime() - new Date(item.startsAt).getTime()) / 60000)} mnt</span></div><div className="schedule-color schedule-color--blue" /><div className="schedule-main"><div><strong>{item.className}</strong><StatusPill tone={item.qrStatus === "active" ? "lime" : "blue"}>{item.program}</StatusPill></div><span>{item.teacherName} <i /> <span className="schedule-room">{item.room}</span></span></div><div className="schedule-capacity"><span>{item.enrolled}/{item.capacity} murid</span><small>{item.status === "active" ? "Sedang berjalan" : "Terjadwal"}</small></div><button className="button button--soft" onClick={() => toggleQr(item.id)}>{item.qrStatus === "active" ? "Tutup QR" : "Aktifkan QR"}</button></div>)}</div><div className="conflict-row"><AlertTriangle size={16} /><span><strong>Validasi demo:</strong> sistem menandai Primary B aktif dan menyediakan QR untuk absensi guru.</span></div></section></div>;
}

function DemoAttendancePage({ onNotify }: { onNotify: (message: string) => void }) {
  const [checked, setChecked] = useState<Record<number, string>>(() => Object.fromEntries(demoAttendance.map((row) => [row.studentId, row.status])));
  const activeStudents = demoStudents.filter((student) => student.status === "active").slice(0, 6);
  const choose = (studentId: number, status: string) => { setChecked((current) => ({ ...current, [studentId]: status })); onNotify(`${status} dicatat untuk demo. Sisa sesi hanya berubah pada database operasional, bukan pada demo.`); };
  const markAll = () => { setChecked(Object.fromEntries(activeStudents.map((student) => [student.id, "Hadir"]))); onNotify("Semua murid ditandai hadir di mode demo."); };
  return <div className="page-stack"><SectionHeader eyebrow="Demo absensi" title="Absensi Primary B — P2" description="Contoh pencatatan hadir, izin, sakit, dan alpa. Klik ulang tidak membuat data ganda pada alur produksi." action="Simpan absensi demo" onAction={() => onNotify("Absensi demo tersimpan hanya di browser ini.")} /><div className="attendance-overview"><div className="attendance-progress"><div className="progress-ring"><strong>{Object.keys(checked).length}</strong><span>/ {activeStudents.length} terisi</span></div><div><strong>{Object.keys(checked).length === activeStudents.length ? "Absensi lengkap" : "Absensi belum lengkap"}</strong><span>Guru: Kak Daniel · Ruang 03 · QR aktif</span></div></div><div className="attendance-stats"><div><span>Hadir</span><strong className="text-lime">{Object.values(checked).filter((value) => value === "Hadir").length}</strong></div><div><span>Izin</span><strong className="text-blue">{Object.values(checked).filter((value) => value === "Izin").length}</strong></div><div><span>Sakit</span><strong className="text-orange">{Object.values(checked).filter((value) => value === "Sakit").length}</strong></div><div><span>Alpa</span><strong className="text-pink">{Object.values(checked).filter((value) => value === "Alpa").length}</strong></div></div></div><section className="panel attendance-panel"><div className="attendance-head"><div><strong>Daftar murid aktif</strong><span>Data contoh — aman untuk presentasi kepada calon pembeli.</span></div><button className="button button--outline" onClick={markAll}><Check size={15} /> Tandai semua hadir</button></div><div className="attendance-list">{activeStudents.map((student) => <div className="attendance-row" key={student.id}><div className="person-cell"><Avatar initials={student.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2)} tone="pink" /><span><strong>{student.fullName}</strong><small>{student.program} · sisa {student.remainingSessions} sesi</small></span></div><div className="attendance-actions">{["Hadir", "Izin", "Sakit", "Alpa"].map((status) => <button key={status} className={`attendance-button attendance-button--${status.toLowerCase()} ${checked[student.id] === status ? "is-selected" : ""}`} onClick={() => choose(student.id, status)}>{checked[student.id] === status && <Check size={13} />}{status}</button>)}</div></div>)}</div></section></div>;
}

function DemoScanPage({ onNotify }: { onNotify: (message: string) => void }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState("Belum ada scan demo.");
  const simulate = () => { const value = code.trim() || "KBSQR-DEMO-202"; setCode(value); setResult("QR valid — Nadine Putri tercatat hadir pada Primary B — P2."); onNotify("Simulasi scan QR berhasil. Tidak ada database yang diubah."); };
  return <div className="page-stack scanner-page"><SectionHeader eyebrow="Demo absensi · QR" title="Scan QR Murid" description="Mode Cloudflare memakai simulasi QR agar calon pembeli dapat mencoba alurnya tanpa kamera dan tanpa database." /><div className="scanner-layout"><section className="scanner-card panel"><div className="scanner-video-wrap"><div className="scanner-placeholder"><ScanLine size={38} /><strong>Scanner demo siap digunakan</strong><small>Tekan simulasi scan atau masukkan token QR manual.</small></div><div className="scanner-frame"><span /><span /><span /><span /></div></div><div className="scanner-status"><span className="status-dot status-dot--live" /><span>{result}</span></div><div className="scanner-actions"><button className="button button--dark" onClick={simulate}>Simulasikan scan QR <ScanLine size={15} /></button><button className="button button--outline" onClick={() => { setCode(""); setResult("Belum ada scan demo."); }}>Reset</button></div></section><aside className="scanner-side"><section className="scanner-session panel"><div className="scanner-session-head"><span className="home-kicker"><ShieldCheck size={14} /> Sesi aktif</span><StatusPill tone="lime">QR aktif</StatusPill></div><strong>{demoSessions[1].className}</strong><p>{demoDateTime(demoSessions[1].startsAt)} · {demoSessions[1].room}</p><div className="scan-progress"><span><i style={{ width: "71%" }} /></span><small>5 dari 7 murid sudah hadir</small></div></section><section className="scanner-manual panel"><span className="eyebrow">Fallback</span><h3>Masukkan token QR manual</h3><p>Token demo tidak berisi data pribadi murid.</p><form onSubmit={(event) => { event.preventDefault(); simulate(); }}><input value={code} onChange={(event) => setCode(event.target.value)} placeholder="Contoh: KBSQR-DEMO-202" aria-label="Token QR demo" /><button className="button button--soft" type="submit">Validasi token</button></form></section></aside></div></div>;
}

function DemoStudentsPage() {
  return <div className="page-stack"><SectionHeader eyebrow="Demo data murid" title="Murid aktif" description="Contoh nomor induk, wali, program, status kelas, dan sisa course." action="Tambah murid demo" onAction={() => undefined} /><div className="stats-strip"><div><span>Total murid</span><strong>{demoStudents.length}</strong><small>Data contoh</small></div><div><span>Aktif</span><strong>{demoStudents.filter((student) => student.status === "active").length}</strong><small>Status belajar</small></div><div><span>Hampir habis</span><strong className="text-orange">{demoStudents.filter((student) => student.remainingSessions <= 3).length}</strong><small>Sisa sesi ≤ 3</small></div><div><span>Cuti</span><strong>{demoStudents.filter((student) => student.status === "leave").length}</strong><small>Perlu follow-up</small></div></div><section className="panel table-panel"><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Murid / No. induk</th><th>Program</th><th>Orang tua/wali</th><th>Sisa course</th><th>Status</th><th>Kelas</th></tr></thead><tbody>{demoStudents.map((student) => <tr key={student.id}><td><div className="person-cell"><Avatar initials={student.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2)} tone="pink" /><span><strong>{student.fullName}</strong><small>{student.studentNo}</small></span></div></td><td><StatusPill tone="blue">{student.program}</StatusPill></td><td>{student.guardianName}<small>{student.guardianPhone}</small></td><td><strong className={student.remainingSessions <= 3 ? "text-orange" : ""}>{student.remainingSessions}</strong> sesi<br /><small>{student.packageName}</small></td><td><StatusPill tone={student.status === "active" ? "lime" : "orange"}>{student.status === "active" ? "Aktif" : "Cuti"}</StatusPill></td><td><StatusPill tone={student.classStatus === "active" ? "lime" : "orange"}>{student.classStatus === "active" ? "Aktif" : "Tidak aktif"}</StatusPill></td></tr>)}</tbody></table></div></section></div>;
}

function DemoBillingPage({ onNotify }: { onNotify: (message: string) => void }) {
  const [rows, setRows] = useState(demoInvoices);
  const activeCount = demoStudents.filter((student) => student.status === "active" && student.classStatus === "active").length;
  const generate = () => { const nextId = 306; if (rows.some((row) => row.id === nextId)) { onNotify("Invoice demo untuk periode ini sudah pernah dibuat."); return; } const student = demoStudents.find((item) => item.id === 108) ?? demoStudents[0]; setRows((current) => [...current, { id: nextId, invoiceNumber: "INV-KBS-261206", studentId: student.id, studentName: student.fullName, packageName: "Primary Term 4", subtotal: 2200000, adminFee: 25000, tax: 0, total: 2225000, paidAmount: 0, dueDate: "2026-12-20", status: "unpaid" }]); onNotify(`1 invoice demo dibuat untuk ${student.fullName}.`); };
  return <div className="page-stack"><section className="panel payment-upload-panel"><div className="panel-title-row"><div><span className="eyebrow">Demo bukti pembayaran</span><h3>Upload transfer untuk diverifikasi</h3><p>Mode demo menerima simulasi file dan tidak mengunggah dokumen ke object storage produksi.</p></div><Upload size={19} /></div><div className="settings-save"><span>Contoh: bukti-transfer-demo.png</span><button className="button button--dark" onClick={() => onNotify("Bukti pembayaran demo masuk antrean verifikasi.")}><Upload size={15} /> Simulasikan upload</button></div></section><SectionHeader eyebrow="Demo keuangan" title="Invoice & pembayaran" description="Generate manual atau sekaligus untuk murid dengan kelas aktif, lalu cetak invoice profesional." action="Buat invoice demo" onAction={generate} /><section className="panel bulk-invoice-panel"><div className="bulk-invoice-copy"><span className="eyebrow">Generate otomatis</span><h3>Invoice semua kelas aktif</h3><p>Dalam data demo terdapat <strong>{activeCount} kandidat</strong>. Pada mode operasional, hanya murid aktif dengan kelas aktif yang diproses.</p><div className="bulk-invoice-count"><strong>{activeCount}</strong><span>kandidat kelas aktif</span></div></div><div className="bulk-invoice-form"><label><span>Paket invoice</span><select defaultValue="701"><option value="701">Kinder Term 4 · Rp 1.850.000 · 8 sesi</option><option value="702">Primary Term 4 · Rp 2.200.000 · 8 sesi</option></select></label><label><span>Jatuh tempo</span><input type="date" defaultValue="2026-12-20" /></label><div className="bulk-invoice-action"><span>Total contoh: {money(1850000)}</span><button className="button button--dark" onClick={() => { generate(); onNotify("Generate massal demo selesai — hanya simulasi."); }}><ReceiptText size={15} /> Generate demo</button></div></div></section><div className="stats-strip stats-strip--billing"><div><span>Outstanding</span><strong>{money(rows.filter((row) => row.status !== "paid").reduce((sum, row) => sum + row.total - row.paidAmount, 0))}</strong><small>{rows.filter((row) => row.status !== "paid").length} invoice terbuka</small></div><div><span>Sudah diterima</span><strong className="text-lime">{money(rows.reduce((sum, row) => sum + row.paidAmount, 0))}</strong><small>Desember 2026</small></div><div><span>Invoice demo</span><strong>{rows.length}</strong><small>Siap dicetak</small></div><div><span>Rasio pelunasan</span><strong>76%</strong><small>Data contoh</small></div></div><section className="panel table-panel"><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>No. invoice</th><th>Murid</th><th>Paket</th><th>Total</th><th>Jatuh tempo</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{rows.map((invoice) => <tr key={invoice.id}><td><strong className="invoice-id">{invoice.invoiceNumber}</strong></td><td>{invoice.studentName}</td><td>{invoice.packageName}</td><td><strong>{money(invoice.total)}</strong></td><td>{demoDate(invoice.dueDate)}</td><td><StatusPill tone={invoice.status === "paid" ? "lime" : invoice.status === "overdue" ? "pink" : "orange"}>{demoStatusLabel(invoice.status)}</StatusPill></td><td><button className="text-button" onClick={() => { if (!printDemoInvoice(invoice)) onNotify("Popup diblokir browser. Izinkan popup untuk mencetak invoice demo."); }}><Download size={14} /> PDF</button></td></tr>)}</tbody></table></div></section></div>;
}

function DemoProcurementPage({ onNotify }: { onNotify: (message: string) => void }) {
  const [rows, setRows] = useState(demoProcurements);
  const addPurchase = () => { if (rows.length > demoProcurements.length) { onNotify("Pembelian demo sudah ditambahkan."); return; } setRows((current) => [...current, { id: 404, purchaseNumber: "PO-KBS-DEMO", vendorName: "Toko Demo KIDDLES", itemName: "Buku latihan karakter Mandarin", category: "Bahan ajar", purchaseDate: "2026-12-08", subtotal: 450000, tax: 0, total: 450000, paymentMethod: "Bank", expenseAccount: "Beban bahan ajar", status: "posted" }]); onNotify("Pembelian demo diposting ke jurnal pasangan debit-kredit."); };
  return <div className="page-stack"><SectionHeader eyebrow="Demo keuangan" title="Procurement & akuntansi" description="Catat pembelian, petakan kategori ke akun, lalu lihat dampaknya pada buku besar, neraca, dan laba-rugi." action="Catat pembelian demo" onAction={addPurchase} /><div className="accounting-kpis"><div className="panel accounting-kpi"><span>Aset tercatat</span><strong>{money(demoReport.assets)}</strong><small>Kas, bank, peralatan</small></div><div className="panel accounting-kpi"><span>Utang usaha</span><strong>{money(demoReport.liabilities)}</strong><small>Belanja payable</small></div><div className="panel accounting-kpi"><span>Beban berjalan</span><strong>{money(demoReport.expense)}</strong><small>Masuk laba-rugi</small></div></div><section className="panel table-panel"><div className="panel-title-row"><div><span className="eyebrow">Transaksi pembelian</span><h3>Procurement terposting</h3><p>Data contoh menunjukkan pemasok, kategori, metode bayar, dan akun beban/aset.</p></div><ClipboardList size={19} /></div><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>No. pembelian</th><th>Pemasok / barang</th><th>Kategori</th><th>Total</th><th>Metode</th><th>Status</th></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><strong className="invoice-id">{item.purchaseNumber}</strong><small>{demoDate(item.purchaseDate)}</small></td><td><strong>{item.vendorName}</strong><small>{item.itemName}</small></td><td>{item.category}<small>{item.expenseAccount}</small></td><td><strong>{money(item.total)}</strong></td><td>{item.paymentMethod}</td><td><StatusPill tone="lime">Posted</StatusPill></td></tr>)}</tbody></table></div></section><section className="panel table-panel"><div className="panel-title-row"><div><span className="eyebrow">Buku besar</span><h3>Saldo akun demo</h3></div><BookOpen size={19} /></div><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Kode</th><th>Akun</th><th>Jenis</th><th>Saldo</th></tr></thead><tbody>{demoAccountBalances.map((account) => <tr key={account.code}><td>{account.code}</td><td>{account.name}</td><td>{account.type}</td><td><strong>{money(account.balance)}</strong></td></tr>)}</tbody></table></div></section></div>;
}

function DemoFinancePage({ onNotify }: { onNotify: (message: string) => void }) {
  return <div className="page-stack"><SectionHeader eyebrow="Demo owner" title="Keuangan, buku besar & payroll" description="Ringkasan omzet, beban, jurnal posted, dan slip honor guru." action="Ekspor laporan demo" onAction={() => onNotify("Ekspor demo siap dilakukan; tidak ada file produksi yang disentuh.")} /><div className="finance-hero"><div><span className="eyebrow eyebrow--light">Laba bersih bulan berjalan</span><strong>{money(demoReport.netIncome)}</strong><p>Margin 62,2% · data contoh Desember 2026</p></div><div className="finance-hero-bars">{[38, 52, 46, 68, 58, 84, 76].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div></div><div className="accounting-kpis"><div className="panel accounting-kpi"><span>Pendapatan</span><strong>{money(demoReport.revenue)}</strong><small>Invoice terbayar</small></div><div className="panel accounting-kpi"><span>Total beban</span><strong>{money(demoReport.expense)}</strong><small>Procurement & payroll</small></div><div className="panel accounting-kpi"><span>Net income</span><strong className="text-lime">{money(demoReport.netIncome)}</strong><small>Pendapatan dikurangi beban</small></div></div><section className="panel"><SectionHeader eyebrow="Payroll guru" title="Slip honor Desember" description="Klik PDF untuk membuka dokumen siap cetak." /><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Guru</th><th>Sesi</th><th>Honor kotor</th><th>Honor bersih</th><th>Status</th><th /></tr></thead><tbody>{demoPayroll.map((item) => <tr key={item.id}><td><strong>{item.teacherName}</strong></td><td>{item.sessions}</td><td>{money(item.gross)}</td><td><strong>{money(item.net)}</strong></td><td><StatusPill tone={item.status === "paid" ? "lime" : "orange"}>{demoStatusLabel(item.status)}</StatusPill></td><td><button className="text-button" onClick={() => { if (!printDemoPayroll(item)) onNotify("Popup diblokir browser. Izinkan popup untuk mencetak payroll demo."); }}><Download size={14} /> PDF</button></td></tr>)}</tbody></table></div></section><section className="panel"><SectionHeader eyebrow="Jurnal umum" title="Jurnal posted" description="Transaksi procurement dan pembayaran yang masuk ke laporan." /><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>No.</th><th>Tanggal</th><th>Uraian</th><th>Debit</th><th>Kredit</th><th>Nominal</th></tr></thead><tbody>{demoJournals.map((entry) => <tr key={entry.id}><td>{entry.entryNumber}</td><td>{demoDate(entry.entryDate)}</td><td>{entry.description}</td><td>{entry.debitAccount}</td><td>{entry.creditAccount}</td><td><strong>{money(entry.amount)}</strong></td></tr>)}</tbody></table></div></section></div>;
}

function DemoReportsPage({ onNotify }: { onNotify: (message: string) => void }) {
  return <div className="page-stack"><SectionHeader eyebrow="Demo owner report" title="Laporan keuangan bulanan" description="Contoh pendapatan, beban, laba-rugi, posisi keuangan, dan jurnal posted." action="Simpan PDF demo" onAction={() => { if (!printDemoReport()) onNotify("Popup diblokir browser. Izinkan popup untuk menyimpan laporan demo."); }} /><section className="report-toolbar panel"><label><span>Periode laporan</span><input type="month" value={demoReport.period} readOnly /></label><span className="report-note"><ShieldCheck size={15} /> Angka berasal dari jurnal demo berstatus posted.</span></section><div className="accounting-kpis"><div className="panel accounting-kpi"><span>Pendapatan</span><strong>{money(demoReport.revenue)}</strong><small>Jurnal pendapatan periode ini</small></div><div className="panel accounting-kpi"><span>Total beban</span><strong>{money(demoReport.expense)}</strong><small>Jurnal beban periode ini</small></div><div className="panel accounting-kpi"><span>Laba / (rugi) bersih</span><strong>{money(demoReport.netIncome)}</strong><small>Pendapatan dikurangi beban</small></div></div><div className="report-summary-grid"><section className="panel"><SectionHeader eyebrow="Neraca ringkas" title="Posisi keuangan" description="Saldo bersih berdasarkan jurnal demo." /><div className="report-stat-list"><div><span>Total aset</span><strong>{money(demoReport.assets)}</strong></div><div><span>Total liabilitas</span><strong>{money(demoReport.liabilities)}</strong></div><div><span>Jumlah jurnal</span><strong>{demoReport.journals.length}</strong></div></div></section><section className="panel"><SectionHeader eyebrow="Status dokumen" title="Siap ditinjau" description="Gunakan Simpan PDF untuk membuka dokumen siap cetak." /><div className="mini-insight"><Check size={14} />PDF berisi ringkasan laba-rugi, posisi aset/liabilitas, dan jurnal.</div><div className="mini-insight mini-insight--warning"><AlertTriangle size={14} />Data ini hanya contoh presentasi dan bukan laporan resmi.</div></section></div><section className="panel table-panel"><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>No. jurnal</th><th>Tanggal</th><th>Uraian</th><th>Status</th></tr></thead><tbody>{demoJournals.map((entry) => <tr key={entry.id}><td><strong>{entry.entryNumber}</strong></td><td>{demoDate(entry.entryDate)}</td><td>{entry.description}</td><td><StatusPill tone="lime">Posted</StatusPill></td></tr>)}</tbody></table></div></section></div>;
}

function DemoTaxPage({ onNotify }: { onNotify: (message: string) => void }) {
  const total = demoTaxRows.reduce((sum, row) => sum + row.taxAmount, 0);
  return <div className="page-stack"><SectionHeader eyebrow="Demo compliance Indonesia" title="Pajak Indonesia" description="Contoh PPh 21, PPh Final UMKM 0,5%, dan perlakuan PPN pendidikan dengan peringatan verifikasi." action="Simpan laporan pajak PDF" onAction={() => { if (!printDemoTax()) onNotify("Popup diblokir browser. Izinkan popup untuk menyimpan pajak demo."); }} /><section className="panel"><div className="panel-title-row"><div><span className="eyebrow">Profil pajak demo</span><h3>KIDDLES BSD · UMKM Final 0,5%</h3><p>PKP: belum diverifikasi · perlakuan PPN: pendidikan non-PPN, wajib dikonfirmasi dengan konsultan pajak.</p></div><ShieldCheck size={20} /></div></section><div className="accounting-kpis"><div className="panel accounting-kpi"><span>Total dasar pengenaan</span><strong>{money(demoTaxRows.reduce((sum, row) => sum + row.taxBase, 0))}</strong><small>Masa Desember 2026</small></div><div className="panel accounting-kpi"><span>Total pajak</span><strong>{money(total)}</strong><small>Perlu rekonsiliasi</small></div><div className="panel accounting-kpi"><span>Peringatan</span><strong>2</strong><small>Tarif dan status PKP</small></div></div><section className="panel table-panel"><div className="snapshot-table-wrap"><table className="data-table"><thead><tr><th>Jenis pajak</th><th>Dasar</th><th>Tarif</th><th>Pajak</th><th>Jatuh tempo</th><th>Status</th></tr></thead><tbody>{demoTaxRows.map((row) => <tr key={row.taxType}><td><strong>{row.taxType}</strong></td><td>{money(row.taxBase)}</td><td>{row.rate}</td><td>{money(row.taxAmount)}</td><td>{demoDate(row.dueDate)}</td><td><StatusPill tone={row.status === "ready" ? "lime" : "orange"}>{demoStatusLabel(row.status)}</StatusPill></td></tr>)}</tbody></table></div></section><div className="insight-banner"><AlertTriangle size={18} /><span><strong>Verifikasi wajib:</strong> pendidikan, status PKP, NPWP/NITKU, tarif PPh 21, dan aturan yang berlaku sebelum pelaporan resmi.</span></div></div>;
}

function DemoPortalPage() {
  const student = demoStudents[0];
  return <div className="page-stack"><SectionHeader eyebrow="Demo parent portal" title="Portal orang tua" description="Contoh tampilan jadwal anak, sisa course, absensi, invoice, dan pengumuman." /><div className="accounting-kpis"><div className="panel accounting-kpi"><span>Nama murid</span><strong>{student.fullName}</strong><small>{student.program}</small></div><div className="panel accounting-kpi"><span>Sisa course</span><strong>{student.remainingSessions} sesi</strong><small>{student.packageName}</small></div><div className="panel accounting-kpi"><span>Kehadiran</span><strong>96%</strong><small>24 dari 25 sesi</small></div></div><section className="panel"><SectionHeader eyebrow="Jadwal anak" title="Kelas berikutnya" description="Besok, 08:30 · Kinder A — K1 · Ruang 02" /><div className="mini-insight"><CalendarCheck size={15} /> Materi: greetings, numbers, dan karakter dasar Mandarin.</div><div className="mini-insight"><ReceiptText size={15} /> Invoice berikutnya: INV-KBS-261201 · {money(demoInvoices[0].total)} · jatuh tempo {demoDate(demoInvoices[0].dueDate)}.</div></section></div>;
}

function DemoSettingsPage({ onNotify }: { onNotify: (message: string) => void }) {
  return <div className="page-stack"><SectionHeader eyebrow="Demo publik" title="Pengaturan demo" description="Mode ini sengaja read-only agar aman untuk calon pembeli." action="" onAction={() => undefined} /><section className="panel settings-profile"><div className="settings-profile-head"><div className="settings-logo"><img src={logoUrl} alt="Logo KIDDLES" /></div><div><span className="eyebrow">Demo presentasi</span><h3>KIDDLES BSD</h3><p>Owner Demo · West Village Business Park 2, D-8 · Kabupaten Tangerang</p></div><StatusPill tone="lime">Data aman</StatusPill></div><div className="mini-insight"><Check size={14} /> Tidak ada login yang diperlukan pada domain Cloudflare Pages.</div><div className="mini-insight"><Check size={14} /> Semua angka, nama, invoice, jurnal, dan pajak adalah data contoh.</div><div className="mini-insight"><Check size={14} /> Tombol simpan, upload, generate, dan ubah status hanya mensimulasikan workflow di browser.</div><div className="settings-save"><span>URL demo: domain Cloudflare Pages + <strong>?demo=1</strong></span><button className="button button--dark" onClick={() => onNotify("Mode demo aktif. Operasional production tetap menggunakan login.")}>Coba workflow lagi</button></div></section></div>;
}

function DemoDocumentCenter({ onNotify }: { onNotify: (message: string) => void }) {
  const documents = [
    { title: "Invoice pelanggan", detail: "Tagihan program, admin, pajak, total, status, dan jatuh tempo.", action: () => printDemoInvoice(demoInvoices[0]) },
    { title: "Kuitansi pembayaran", detail: "Bukti penerimaan uang dan sisa tagihan untuk orang tua.", action: () => printDemoReceipt(demoInvoices[2]) },
    { title: "Slip gaji guru", detail: "Honor, BPJS karyawan, PPh 21, potongan, dan take-home pay.", action: () => printDemoPayroll(demoPayroll[1]) },
    { title: "Laporan BPJS", detail: "BPJS Kesehatan, JHT, JP, JKK, JKM, porsi perusahaan dan karyawan.", action: () => printDummyBpjsReport("Desember 2026") },
    { title: "Rekap PPh 21", detail: "Rekap bruto, PTKP, TER, PPh 21, dan catatan metode.", action: () => printDummyPph21Report("Desember 2026") },
    { title: "Laporan keuangan", detail: "Pendapatan, beban, laba-rugi, aset, liabilitas, dan jurnal.", action: () => printDemoReport() },
    { title: "Laporan keuangan 1 tahun", detail: "Rincian 12 bulan pendapatan, beban, laba bersih, invoice, dan kehadiran.", action: () => printDemoAnnualReport() },
    { title: "Laporan operasional 1 tahun", detail: "Konsumen, murid, karyawan, kelas, CRM, billing, compliance, dan dokumen.", action: () => printDemoAnnualOperations() },
    { title: "Laporan pajak", detail: "PPh 21, PPh Final UMKM 0,5%, dan PPN pendidikan.", action: () => printDemoTax() },
    { title: "Bukti procurement", detail: "Pemasok, barang, kategori, pajak, metode bayar, dan akun jurnal.", action: () => printDemoProcurement() },
    { title: "Rekap absensi kelas", detail: "Murid, status hadir, waktu scan QR, guru, dan ruang kelas.", action: () => printDemoAttendance() },
    { title: "Laporan untuk orang tua", detail: "Identitas murid, wali, sisa course, kehadiran, dan invoice.", action: () => printDemoParentStatement() },
  ];
  const print = (action: () => boolean) => { if (!action()) onNotify("Dokumen belum terbuka. Izinkan popup atau gunakan file HTML cadangan."); else onNotify("Dokumen demo siap dicetak atau disimpan sebagai PDF."); };
  return <section className="panel" style={{ marginTop: 18 }}><SectionHeader eyebrow="Pusat dokumen demo" title="Dokumen yang dapat diberikan kepada pihak terkait" description="Semua tombol memakai data dummy. Buka dokumen, lalu pilih Cetak atau Save as PDF dari browser." /><div className="pipeline-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>{documents.map((document) => <div className="lead-card" key={document.title}><div className="lead-card-top"><FileText size={18} /><StatusPill tone="lime">PDF / print</StatusPill></div><strong>{document.title}</strong><span className="lead-guardian">{document.detail}</span><div className="lead-card-footer"><span>Data dummy</span><button onClick={() => print(document.action)}><Download size={14} /> Buka dokumen</button></div></div>)}</div><div className="mini-insight mini-insight--warning" style={{ marginTop: 14 }}><AlertTriangle size={15} /> Dokumen pajak, BPJS, dan payroll di demo adalah template kerja. Dokumen resmi tetap mengikuti data live, validasi Admin, dan kanal resmi DJP/BPJS.</div></section>;
}

function demoAssistantAnswer(question: string) {
  const text = question.toLowerCase().trim();
  if (!text) return "Silakan tulis pertanyaan. Saya dapat menjelaskan menu dan alur demo KIDDLES.";
  if (text.includes("invoice") || text.includes("tagihan") || text.includes("bayar")) return "Invoice dibuat dari menu Invoice & Pembayaran. Pada demo, invoice hanya contoh. Klik PDF pada baris invoice untuk membuka dokumen, lalu pilih Print atau Save as PDF. Generate otomatis hanya menghitung murid yang aktif dan kelasnya aktif.";
  if (text.includes("absen") || text.includes("qr")) return "Buka Jadwal & Kelas untuk melihat kelas yang QR-nya aktif. Guru dapat memakai menu Scan QR. Pada demo, klik Simulasikan scan QR atau masukkan token KBSQR-DEMO-202. Data scan tidak masuk ke database production.";
  if (text.includes("murid") || text.includes("course") || text.includes("sesi")) return "Menu Murid menampilkan nomor induk, wali, program, status kelas, dan sisa course. Contoh: paket 8 pertemuan akan berkurang saat kehadiran dicatat pada aplikasi production.";
  if (text.includes("crm") || text.includes("lead") || text.includes("daftar")) return "CRM dipakai untuk mencatat calon murid. Statusnya dapat berpindah dari Baru, Dihubungi, Trial, sampai Daftar. Setelah calon murid mendaftar, Admin dapat membuat data murid dan invoice.";
  if (text.includes("procurement") || text.includes("pembelian") || text.includes("akunt")) return "Procurement mencatat pemasok, barang, kategori, cara bayar, dan akun. Contoh pembelian dipetakan ke jurnal debit-kredit, sehingga dampaknya terlihat pada buku besar, aset, utang, dan beban.";
  if (text.includes("laporan") || text.includes("pdf") || text.includes("cetak")) return "Untuk laporan, buka Laporan Bulanan lalu klik Simpan PDF. Dokumen akan dibuka di tab cetak. Di iPad, pilih Print atau Save as PDF. Jika popup diblokir, sistem menyediakan file HTML cadangan yang bisa dibuka dari Files.";
  if (text.includes("pajak") || text.includes("pph") || text.includes("ppn")) return "Menu Pajak menampilkan contoh PPh 21 honor guru, PPh Final UMKM 0,5%, dan PPN pendidikan. Angka demo harus diperiksa lagi berdasarkan profil pajak, status PKP, NPWP atau NITKU, dan aturan yang berlaku sebelum pelaporan resmi.";
  if (text.includes("payroll") || text.includes("gaji") || text.includes("honor")) return "Payroll guru ada di menu Keuangan. Pilih PDF pada baris guru untuk membuka slip honor. Slip demo berisi sesi, honor bruto, PPh 21, potongan, dan honor bersih.";
  if (text.includes("data") || text.includes("login") || text.includes("aman") || text.includes("production")) return "Halaman Cloudflare adalah demo publik. Nama, nominal, invoice, jurnal, dan pajak adalah data contoh. Demo tidak meminta login dan tidak membaca atau mengubah database production.";
  return "Saya bisa menjelaskan CRM, murid dan sisa course, jadwal dan QR, absensi, invoice, procurement, akuntansi, payroll, laporan PDF, dan pajak. Coba tulis: bagaimana cetak invoice?";
}

function DemoAssistant({ onNotify }: { onNotify: (message: string) => void }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<{ from: "user" | "assistant"; text: string }[]>([
    { from: "assistant", text: "Halo, saya Kak KIDDLES. Silakan bertanya dengan bahasa sehari-hari. Saya akan menjelaskan menu demo dengan singkat." },
  ]);
  const ask = (value = question) => {
    const clean = value.trim();
    if (!clean) return;
    setMessages((current) => [...current, { from: "user", text: clean }, { from: "assistant", text: demoAssistantAnswer(clean) }]);
    setQuestion("");
  };
  return <>
    <button className="button button--dark" style={{ position: "fixed", right: 22, bottom: 22, zIndex: 30, borderRadius: 999 }} onClick={() => setOpen((value) => !value)}><MessageCircle size={16} /> Tanya Kak KIDDLES</button>
    {open && <div className="panel" style={{ position: "fixed", right: 22, bottom: 76, width: "min(360px, calc(100vw - 32px))", zIndex: 30, boxShadow: "0 18px 48px rgba(23,32,43,.18)", padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "start" }}><div><span className="eyebrow">Kak KIDDLES · Demo</span><h3 style={{ margin: "4px 0 0" }}>Asisten KIDDLES</h3></div><button className="icon-button" onClick={() => setOpen(false)} aria-label="Tutup chat"><X size={16} /></button></div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "12px 0" }}>{["Cara cetak PDF?", "Cara scan QR?", "Apa itu procurement?"].map((item) => <button key={item} className="button button--soft" style={{ fontSize: 11, padding: "6px 8px" }} onClick={() => ask(item)}>{item}</button>)}</div>
      <div style={{ maxHeight: 240, overflowY: "auto", display: "grid", gap: 8, marginBottom: 10 }}>{messages.map((item, index) => <div key={`${item.from}-${index}`} style={{ background: item.from === "user" ? "#eef4fb" : "#f5f6f3", borderRadius: 10, padding: "8px 10px", fontSize: 12, lineHeight: 1.45, marginLeft: item.from === "user" ? 24 : 0 }}>{item.text}</div>)}</div>
      <form onSubmit={(event) => { event.preventDefault(); ask(); }} style={{ display: "flex", gap: 6 }}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Tulis pertanyaan..." aria-label="Pertanyaan untuk Kak KIDDLES" style={{ minWidth: 0, flex: 1 }} /><button className="button button--dark" type="submit" aria-label="Kirim pertanyaan"><Send size={15} /></button></form>
      <small style={{ display: "block", marginTop: 8, color: "#68717b" }}>Jawaban demo dibuat dari panduan fitur KIDDLES dan tidak mengakses data production.</small>
    </div>}
  </>;
}

function isPublicDemo() {
  if (typeof window === "undefined") return false;
  const hostname = window.location.hostname.toLowerCase();
  return hostname.endsWith(".pages.dev") || new URLSearchParams(window.location.search).get("demo") === "1";
}

function PublicDemoShell() {
  const [location, setLocation] = useState(() => typeof window === "undefined" ? "/" : window.location.pathname);
  const [activePage, setActivePage] = useState<PageKey>(() => pageFromPath(location));
  const [toast, setToast] = useState<string | null>(null);
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(null), 3200); };
  const navigate = (page: PageKey) => { const nextPath = pathByPage[page]; window.history.pushState({}, "", `${nextPath}?demo=1`); setLocation(nextPath); setActivePage(page); window.scrollTo({ top: 0, behavior: "smooth" }); };
  useEffect(() => { const onPopState = () => { const next = window.location.pathname; setLocation(next); setActivePage(pageFromPath(next)); }; window.addEventListener("popstate", onPopState); return () => window.removeEventListener("popstate", onPopState); }, []);
  const pageTitle = navSections.flatMap((section) => section.items).find((item) => item.key === activePage)?.label ?? "Dashboard";
  const content = activePage === "dashboard" ? <HomeIconBase role="Owner" userName={demoUser.name} onNavigate={navigate} onNotify={notify} onRoleChange={() => notify("Role demo dikunci sebagai Owner agar semua modul dapat dicoba.")} />
    : activePage === "tasks" ? <TasksPage role="Owner" onNavigate={navigate} onNotify={notify} />
      : activePage === "crm" ? <DemoCrmPage onNotify={notify} />
        : activePage === "schedule" ? <DemoSchedulePage onNotify={notify} />
          : activePage === "attendance" ? <DemoAttendancePage onNotify={notify} />
            : activePage === "scan" ? <DemoScanPage onNotify={notify} />
              : activePage === "students" ? <DemoStudentsPage />
                : activePage === "billing" ? <DemoBillingPage onNotify={notify} />
                  : activePage === "procurement" ? <DemoProcurementPage onNotify={notify} />
                      : activePage === "finance" ? <><DemoFinancePage onNotify={notify} /><DemoDocumentCenter onNotify={notify} /></>
                      : activePage === "reports" ? <><DemoReportsPage onNotify={notify} /><DemoReportDetails /><DemoAnnualReport /><DemoAnnualOperations /></>
                        : activePage === "tax" ? <DemoTaxPage onNotify={notify} />
                          : activePage === "portal" ? <DemoPortalPage />
                            : <DemoSettingsPage onNotify={notify} />;
  return <div className={`app-shell ${activePage === "dashboard" ? "app-shell--home" : ""}`}><div className="public-demo-banner"><Sparkles size={16} /><strong>MODE DEMO PUBLIK</strong><span>Data contoh · Tidak terhubung ke database produksi</span><button onClick={() => navigate("dashboard")}>Kembali ke dashboard</button></div><main className="main-shell">{activePage !== "dashboard" && <header className="topbar"><div className="topbar-left"><button className="icon-button home-nav-button" onClick={() => navigate("dashboard")} aria-label="Kembali ke menu ikon"><House size={19} /></button><div className="breadcrumb"><span>KIDDLES BSD</span><ChevronRight size={14} /><strong>{pageTitle}</strong></div></div><div className="topbar-actions"><div className="role-select"><strong>Owner Demo</strong></div><Avatar initials="OD" tone="pink" /></div></header>}<div className="page-content">{activePage !== "dashboard" && <div className="content-heading-mobile"><span className="eyebrow">Workspace demo KIDDLES BSD</span><h1>{pageTitle}</h1></div>}{content}</div></main>{toast && <div className="toast"><span className="toast-check"><Check size={14} /></span><span>{toast}</span><button onClick={() => setToast(null)} aria-label="Tutup pesan"><X size={15} /></button></div>}<DemoAssistant onNotify={notify} /></div>;
}

export default function Home() {
  return isPublicDemo() ? <PublicDemoShell /> : <OperationalHome />;
}
