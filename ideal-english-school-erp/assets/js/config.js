// ==========================================
// IES ERP CORE CONSTANTS & SCHEMAS
// ==========================================
const STORAGE_KEY = "ies_erp_v4_store";
const AY = "2026-27";
const SCHOOL_NAME = "IDEAL ENGLISH SCHOOL";
const SCHOOL_LOC = "DHOLAI BAZAAR, DHOLAI";
const SCHOOL_FULL_ADDR = "Dholai Bazar, Saptagram, Sadagram, Cachar, Assam - 788114";
const SCHOOL_AFFILIATION = "Affiliated with Assam State School Education Board, Div-I";
const SCHOOL_DOC_ADDR = "SADAGRAM, DHOLAI CO DISTRICT, CACHAR - 788114";
const SCHOOL_UDISE = "18210306507";
const SCHOOL_CODE = "05H0972";
const SCHOOL_VERIFY_EMAIL = "ies.dholai@zohomail.in";
const ESTD_YEAR = 1999;

const CLS = ["Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
const SEC = ["A", "B"];

// Official 4 Examination Types (Maps to Evaluation slots 0..3 / E1..E4)
const EXAM_TYPES = [
  { idx: 0, code: "E1", name: "1ST UNIT TEST", short: "1st Unit Test" },
  { idx: 1, code: "E2", name: "HALF YEARLY", short: "Half Yearly" },
  { idx: 2, code: "E3", name: "2ND UNIT TEST", short: "2nd Unit Test" },
  { idx: 3, code: "E4", name: "ANNUAL EXAMINATION", short: "Annual Exam" }
];

// 7 Subjects and the official 4-Evaluation Full Marks scheme (Max 1200 total)
const EVS_SCHEME = [
  { s: "ENGLISH", F: [50, 50, 50, 50] },       // 200
  { s: "MATHEMATICS", F: [50, 50, 50, 50] },   // 200
  { s: "BENGALI", F: [50, 50, 50, 50] },       // 200
  { s: "HINDI", F: [50, 50, 25, 25] },         // 150 (Ev III/IV are 25)
  { s: "G.K", F: [25, 25, 25, 25] },           // 100
  { s: "DRAWING", F: [25, 25, 25, 50] },       // 125 (Ev IV is 50 in senior exam or 25)
  { s: "EVS", F: [50, 50, 50, 50] }            // 200 -> 1175 to 1200 based on config
];

// Official School Crest Logo (Base64 JPEG)
const LOGO = "data:image/jpeg;base64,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";


// ==========================================================================
// CENTRAL DOCUMENT & TEMPLATE MANAGER (SUPER ADMIN & PRINT ENGINE)
// ==========================================================================

const DEFAULT_SYSTEM_TEMPLATES = [
  {
    id: "tpl_ms_default",
    name: "Official Progress Report (4-Evaluation)",
    category: "marksheet",
    format: "PNG",
    fileData: null,
    version: "1.0",
    status: "active",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-11-15",
    description: "Standard institutional marksheet layout with 4-Evaluation tabular progress report.",
    mappings: {
      student_name: { x: 120, y: 155, fontSize: 13, bold: true, color: "#000000" },
      admission_number: { x: 280, y: 155, fontSize: 12, bold: true, color: "#000000" },
      roll_number: { x: 380, y: 155, fontSize: 13, bold: true, color: "#000000" },
      class: { x: 120, y: 180, fontSize: 13, bold: true, color: "#000000" },
      total_marks: { x: 340, y: 480, fontSize: 14, bold: true, color: "#17365d" },
      percentage: { x: 440, y: 480, fontSize: 14, bold: true, color: "#17365d" }
    }
  },
  {
    id: "tpl_sid_default",
    name: "Student ID Card 2026–27 (Front + Back)",
    category: "student_id",
    format: "PNG",
    fileData: null,
    version: "1.0",
    status: "active",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-11-15",
    description: "Official dual-sided student photo identity card with QR code verification.",
    mappings: {
      student_name: { x: 40, y: 145, fontSize: 14, bold: true, color: "#17365d" },
      class: { x: 40, y: 170, fontSize: 13, bold: true, color: "#334155" },
      admission_number: { x: 25, y: 245, fontSize: 11, bold: true, color: "#000000" },
      father_name: { x: 40, y: 200, fontSize: 11, bold: false, color: "#475569" },
      phone: { x: 40, y: 215, fontSize: 11, bold: false, color: "#475569" }
    }
  },
  {
    id: "tpl_eid_default",
    name: "Staff Employee Identity Card",
    category: "employee_id",
    format: "PNG",
    fileData: null,
    version: "1.0",
    status: "active",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-11-15",
    description: "Standard staff and faculty identity card with designation and contact numbers.",
    mappings: {}
  },
  {
    id: "tpl_admit_default",
    name: "Official Examination Admit Card",
    category: "admit_card",
    format: "PNG",
    fileData: null,
    version: "1.0",
    status: "active",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-11-15",
    description: "4-Evaluation session examination admit card with roll number and schedule.",
    mappings: {}
  },
  {
    id: "tpl_tc_default",
    name: "Transfer Certificate (TC)",
    category: "transfer_cert",
    format: "PDF",
    fileData: null,
    version: "1.0",
    status: "active",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-11-15",
    description: "Official institutional school leaving transfer certificate.",
    mappings: {}
  },
  {
    id: "tpl_bonafide_default",
    name: "Bonafide Student Certificate",
    category: "bonafide",
    format: "PDF",
    fileData: null,
    version: "1.0",
    status: "active",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-11-15",
    description: "Institutional bonafide student status letter for administrative and scholarship use.",
    mappings: {}
  },
  {
    id: "tpl_char_default",
    name: "Official Character Certificate",
    category: "character",
    format: "PDF",
    fileData: null,
    version: "1.0",
    status: "active",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-12-02",
    description: "Official student character and conduct certificate with period of study and principal seal.",
    mappings: {}
  },
  {
    id: "tpl_fee_default",
    name: "Official 3-Part Fee Receipt Voucher",
    category: "fee_receipt",
    format: "PNG",
    fileData: null,
    version: "1.0",
    status: "active",
    uploadedBy: "Super Admin",
    uploadedDate: "2026-11-15",
    description: "Triplicate fee counter voucher (Student / School / Accounts copies).",
    mappings: {}
  }
];


const SVG_SCHOOL_SEAL = `
  <svg width="68" height="68" viewBox="0 0 100 100" class="school-seal-svg" style="display: inline-block;">
    <circle cx="50" cy="50" r="46" fill="none" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="3,2" opacity="0.85"/>
    <circle cx="50" cy="50" r="41" fill="none" stroke="#1d4ed8" stroke-width="1.2" opacity="0.85"/>
    <circle cx="50" cy="50" r="28" fill="none" stroke="#1d4ed8" stroke-width="1" opacity="0.85"/>
    <text x="50" y="24" text-anchor="middle" font-size="8.5" font-weight="bold" fill="#1d4ed8" font-family="Arial, sans-serif" letter-spacing="1">IDEAL ENG SCH</text>
    <text x="50" y="44" text-anchor="middle" font-size="7.5" font-weight="bold" fill="#1d4ed8" font-family="Arial, sans-serif">Estd. 1999</text>
    <text x="50" y="55" text-anchor="middle" font-size="6.5" font-weight="bold" fill="#1d4ed8" font-family="Arial, sans-serif">Dist. Cachar</text>
    <text x="50" y="65" text-anchor="middle" font-size="6" fill="#1d4ed8" font-family="Arial, sans-serif">Dt. ............</text>
    <text x="50" y="86" text-anchor="middle" font-size="7.5" font-weight="bold" fill="#1d4ed8" font-family="Arial, sans-serif" letter-spacing="0.5">PO DHOLAI BAZAR</text>
  </svg>
`;

const SVG_SCHOOL_CREST = `
  <svg width="44" height="44" viewBox="0 0 100 100" class="school-crest-svg" style="display: inline-block;">
    <defs>
      <linearGradient id="crestGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f59e0b" />
        <stop offset="100%" stop-color="#b45309" />
      </linearGradient>
      <linearGradient id="crestRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#991b1b" />
        <stop offset="100%" stop-color="#450a0a" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="url(#crestRed)" stroke="url(#crestGold)" stroke-width="3"/>
    <circle cx="50" cy="50" r="40" fill="#ffffff" stroke="url(#crestGold)" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="28" fill="url(#crestRed)"/>
    <path d="M 36 54 Q 50 48 50 58 Q 50 48 64 54 L 64 42 Q 50 36 50 46 Q 50 36 36 42 Z" fill="#fef3c7" stroke="#b45309" stroke-width="1"/>
    <path d="M 48 38 L 52 38 L 51 46 L 49 46 Z" fill="#f59e0b"/>
    <path d="M 50 28 Q 54 33 50 38 Q 46 33 50 28 Z" fill="#ef4444"/>
    <text x="50" y="20" text-anchor="middle" font-size="6.5" font-weight="bold" fill="#ffffff" font-family="Arial, sans-serif" letter-spacing="0.5">IDEAL ENGLISH SCHOOL</text>
    <text x="50" y="88" text-anchor="middle" font-size="5.5" font-weight="bold" fill="#ffffff" font-family="Arial, sans-serif" letter-spacing="0.5">DHOLAI BAZAAR &bull; 1999</text>
  </svg>
`;

const SVG_QR_CODE = `
  <svg width="48" height="48" viewBox="0 0 100 100" fill="#000000" style="display: block;">
    <rect x="5" y="5" width="28" height="28" fill="#000000"/>
    <rect x="10" y="10" width="18" height="18" fill="#ffffff"/>
    <rect x="14" y="14" width="10" height="10" fill="#000000"/>
    <rect x="67" y="5" width="28" height="28" fill="#000000"/>
    <rect x="72" y="10" width="18" height="18" fill="#ffffff"/>
    <rect x="76" y="14" width="10" height="10" fill="#000000"/>
    <rect x="5" y="67" width="28" height="28" fill="#000000"/>
    <rect x="10" y="72" width="18" height="18" fill="#ffffff"/>
    <rect x="14" y="76" width="10" height="10" fill="#000000"/>
    <rect x="38" y="10" width="6" height="6"/>
    <rect x="48" y="10" width="6" height="6"/>
    <rect x="38" y="22" width="6" height="6"/>
    <rect x="54" y="22" width="6" height="6"/>
    <rect x="10" y="38" width="6" height="6"/>
    <rect x="22" y="38" width="6" height="6"/>
    <rect x="38" y="38" width="10" height="10"/>
    <rect x="52" y="38" width="6" height="6"/>
    <rect x="64" y="38" width="6" height="6"/>
    <rect x="76" y="38" width="6" height="6"/>
    <rect x="88" y="38" width="6" height="6"/>
    <rect x="38" y="52" width="6" height="6"/>
    <rect x="48" y="52" width="10" height="10"/>
    <rect x="64" y="52" width="6" height="6"/>
    <rect x="76" y="52" width="10" height="6"/>
    <rect x="38" y="67" width="10" height="6"/>
    <rect x="52" y="67" width="6" height="6"/>
    <rect x="64" y="67" width="6" height="10"/>
    <rect x="76" y="72" width="10" height="6"/>
    <rect x="88" y="72" width="6" height="6"/>
    <rect x="38" y="78" width="6" height="10"/>
    <rect x="48" y="82" width="10" height="6"/>
    <rect x="64" y="82" width="14" height="6"/>
    <rect x="82" y="82" width="6" height="6"/>
  </svg>
`;

const SVG_SIGNATURE_HM = `
  <svg width="130" height="36" viewBox="0 0 160 50">
    <path d="M 15 35 Q 25 10 38 28 T 60 18 Q 75 40 85 22 T 115 30 Q 130 15 145 28" fill="none" stroke="#1e3a8a" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M 25 22 Q 40 38 90 28" fill="none" stroke="#1e3a8a" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="120" cy="22" r="2.2" fill="#1e3a8a"/>
  </svg>
`;

const SVG_SIGNATURE_CT = `
  <svg width="120" height="34" viewBox="0 0 150 45">
    <text x="15" y="30" font-family="'Brush Script MT', 'Dancing Script', cursive, serif" font-size="22" fill="#1e3a8a" font-style="italic">Anl 14/03/23</text>
    <path d="M 12 36 Q 60 38 125 33" fill="none" stroke="#1e3a8a" stroke-width="1.3" stroke-linecap="round"/>
  </svg>
`;

const SVG_PRINCIPAL_SIGNATURE = SVG_SIGNATURE_HM;
const SVG_SIGNATURE_SEC = `
  <svg width="90" height="30" viewBox="0 0 120 40">
    <text x="10" y="28" font-family="'Brush Script MT', 'Dancing Script', cursive, serif" font-size="22" fill="#1e3a8a" font-style="italic">Reh</text>
    <path d="M 8 32 Q 50 35 95 30" fill="none" stroke="#1e3a8a" stroke-width="1.3" stroke-linecap="round"/>
  </svg>
`;

// Apply role permissions to navigation and interface
// Apply role permissions to interface (100% Unlocked - No limitations)
// Apply role permissions to interface according to role access

// ==========================================================================
// CORE ADMINISTRATION MODULE EXTENSION (v5.1 Pro)
// All identifiers and global functions are prefixed with 'core_' to prevent collisions.
// ==========================================================================

// --- Core Data Catalogs ---
const core_BOOKS_CATALOG = {
  "Playgroup": [
    { title: "Fun with Picture & Letters", subject: "Pre-English", price: 150 },
    { title: "Early Rhymes & Play", subject: "Rhymes", price: 140 },
    { title: "Coloring & Scribble Pad", subject: "Activity", price: 110 }
  ],
  "Nursery": [
    { title: "Early Steps English Alphabet & Rhymes", subject: "English", price: 180 },
    { title: "Wonder Picture Dictionary", subject: "General Knowledge", price: 150 },
    { title: "Little Fingers Number Book (1-50)", subject: "Mathematics", price: 160 },
    { title: "Art & Cursive Strokes", subject: "Activity", price: 120 }
  ],
  "LKG": [
    { title: "Phonics & Word Building Reader", subject: "English", price: 190 },
    { title: "Pre-School Math Odyssey", subject: "Mathematics", price: 180 },
    { title: "My Environment & Nature Reader", subject: "EVS", price: 160 },
    { title: "Rhymes & Colouring Book", subject: "Activity", price: 130 }
  ],
  "UKG": [
    { title: "English Primer Reader & Writing", subject: "English", price: 210 },
    { title: "Mathematics Skills & Counting (1-100)", subject: "Mathematics", price: 200 },
    { title: "General Awareness World Around Us", subject: "EVS", price: 180 },
    { title: "Hindi / Vernacular Praveshika", subject: "Second Language", price: 160 }
  ],
  "1": [
    { title: "Marigold English Reader Textbook 1", subject: "English", price: 220 },
    { title: "Math Magic Book 1 (NCERT/SEBA)", subject: "Mathematics", price: 240 },
    { title: "Looking Around Environmental Studies 1", subject: "EVS", price: 210 },
    { title: "Gunjan Hindi Pathmala 1 / Assamese Reader", subject: "MIL Language", price: 200 },
    { title: "Computer Spark IT Skills 1", subject: "Computer", price: 180 }
  ],
  "2": [
    { title: "English Reader Book 2", subject: "English", price: 240 },
    { title: "Mathematics in Action 2", subject: "Mathematics", price: 260 },
    { title: "Environmental Studies Planet 2", subject: "EVS", price: 220 },
    { title: "Second Language Grammar 2", subject: "MIL Language", price: 210 },
    { title: "GK Horizon 2", subject: "General Knowledge", price: 160 }
  ],
  "3": [
    { title: "Marigold English Reader 3", subject: "English", price: 260 },
    { title: "Math Magic 3", subject: "Mathematics", price: 280 },
    { title: "Looking Around EVS 3", subject: "EVS", price: 250 },
    { title: "Grammar Plus 3", subject: "English Grammar", price: 220 },
    { title: "Hindi / Vernacular Path 3", subject: "MIL Language", price: 210 },
    { title: "Computer IT Skills 3", subject: "Computer", price: 190 }
  ],
  "4": [
    { title: "English Reader Textbook 4", subject: "English", price: 280 },
    { title: "Math Magic Book 4", subject: "Mathematics", price: 300 },
    { title: "General Science Explorer 4", subject: "Science", price: 290 },
    { title: "Social Studies & Heritage 4", subject: "Social Studies", price: 280 },
    { title: "MIL Language & Literature 4", subject: "MIL Language", price: 230 },
    { title: "Computer Planet 4", subject: "Computer", price: 200 }
  ],
  "5": [
    { title: "English Reader Textbook 5", subject: "English", price: 300 },
    { title: "Mathematics in Life 5", subject: "Mathematics", price: 320 },
    { title: "Science Trek 5", subject: "Science", price: 310 },
    { title: "Social Science World 5", subject: "Social Studies", price: 300 },
    { title: "Hindi / Vernacular 5", subject: "MIL Language", price: 240 },
    { title: "Computer Science 5", subject: "Computer", price: 210 }
  ],
  "6": [
    { title: "NCERT/SEBA Mathematics 6", subject: "Mathematics", price: 220 },
    { title: "Science Textbook 6", subject: "General Science", price: 240 },
    { title: "Honeysuckle English 6", subject: "English", price: 210 },
    { title: "History, Civics & Geography (3-Vol)", subject: "Social Science", price: 360 },
    { title: "Hindi / MIL Grammar 6", subject: "MIL Language", price: 200 },
    { title: "Computer Applications 6", subject: "Computer", price: 220 }
  ],
  "7": [
    { title: "NCERT Mathematics 7", subject: "Mathematics", price: 220 },
    { title: "Science Textbook 7", subject: "General Science", price: 240 },
    { title: "Honeycomb English 7", subject: "English", price: 210 },
    { title: "Social Sciences Compendium 7", subject: "Social Science", price: 360 },
    { title: "MIL Language 7", subject: "MIL Language", price: 200 },
    { title: "Computer Applications 7", subject: "Computer", price: 220 }
  ],
  "8": [
    { title: "NCERT Mathematics 8", subject: "Mathematics", price: 220 },
    { title: "Science Textbook 8", subject: "General Science", price: 240 },
    { title: "Honeydew English 8", subject: "English", price: 210 },
    { title: "Our Pasts / Social Science 8", subject: "Social Science", price: 360 },
    { title: "MIL Language 8", subject: "MIL Language", price: 200 },
    { title: "Computer Science & IT 8", subject: "Computer", price: 220 }
  ],
  "9": [
    { title: "NCERT Mathematics 9", subject: "Mathematics", price: 240 },
    { title: "NCERT Science 9", subject: "Science", price: 260 },
    { title: "Beehive English 9", subject: "English", price: 220 },
    { title: "Democratic Politics & Geography 9", subject: "Social Science", price: 420 },
    { title: "MIL Assamese/Bengali/Hindi 9", subject: "MIL Language", price: 220 },
    { title: "Information Technology 9", subject: "Computer", price: 250 }
  ],
  "10": [
    { title: "NCERT Mathematics 10", subject: "Mathematics", price: 240 },
    { title: "NCERT Science 10", subject: "Science", price: 260 },
    { title: "First Flight English 10", subject: "English", price: 220 },
    { title: "India & Contemporary World (History/Civics) 10", subject: "Social Science", price: 420 },
    { title: "MIL Assamese/Bengali/Hindi 10", subject: "MIL Language", price: 220 },
    { title: "Information Technology 10", subject: "Computer", price: 250 }
  ]
};

const core_NOTEBOOKS_CATALOG = [
  { item: "4-Line English Exercise Book", desc: "120 Pages, 60 GSM, Softbound", price: 45, qty: 4 },
  { item: "Square-Rule Math Notebook", desc: "120 Pages, Large Grid, Softbound", price: 45, qty: 4 },
  { item: "Single-Line General Subject Copy", desc: "120 Pages, Ruled Exercise Book", price: 45, qty: 6 },
  { item: "Plain Drawing / Art Sketch Book", desc: "36 Pages, White Cartridge Paper", price: 65, qty: 2 },
  { item: "Science Practical Lab Record Copy", desc: "100 Pages, One-Side Plain / Ruled", price: 85, qty: 2 },
  { item: "Graph Notebook", desc: "50 Pages, Millimeter Metric Grid", price: 40, qty: 1 },
  { item: "School Homework Diary & Almanac", desc: "Official IES Student Handbook 2026-27", price: 100, qty: 1 }
];

const core_UNIFORM_CATALOG = [
  { item: "Summer School Uniform Set", desc: "Navy blue trousers/skirt, white monogram shirt, belt, socks", price: 850 },
  { item: "Winter Uniform Sweater & Blazer", desc: "Navy blue woollen V-neck pullover with crest", price: 650 },
  { item: "House Sports Activity Kit", desc: "Dry-fit color house T-shirt & track pant", price: 500 },
  { item: "Formal Shoes & P.E. Canvas Shoes", desc: "Bata black leather school shoes & white canvas PT shoes", price: 550 },
  { item: "Complete Annual Uniform Package", desc: "Full bundle including summer, winter & PT kits", price: 2000 }
];
