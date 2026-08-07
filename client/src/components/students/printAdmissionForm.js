const apiUrl = "http://localhost:3000/api/students";

const displayValue = (value) => {
    if (value === null || value === undefined || String(value).trim() === "") {
        return "-";
    }

    return String(value);
};

const escapeHtml = (value) => displayValue(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(date);
};

const detailCell = (label, value) => `
    <div class="detail">
        <span>${label}</span>
        <strong>${escapeHtml(value)}</strong>
    </div>`;

const section = (title, content) => `
    <section>
        <h2>${title}</h2>
        <div class="details">${content}</div>
    </section>`;

const createForm = (student) => {
    const studentName = [student.first_name, student.middle_name, student.last_name]
        .filter(Boolean)
        .join(" ");
    const parentName = student.father_name || student.student_father_name || "-";
    const photo = student.photo_url
        ? `<img class="photo" src="${escapeHtml(student.photo_url)}" alt="Student photograph" />`
        : '<div class="photo photo-placeholder">STUDENT<br />PHOTO</div>';

    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Admission Form - ${escapeHtml(student.admission_number)}</title>
<style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body { color: #172033; font-family: Arial, Helvetica, sans-serif; font-size: 10pt; line-height: 1.35; margin: 0; }
    .form { margin: 0 auto; max-width: 186mm; }
    .school { border-bottom: 3px solid #183b67; display: grid; gap: 8px; grid-template-columns: 1fr auto; padding: 0 0 12px; }
    .school-name { color: #183b67; font-size: 21pt; font-weight: 800; letter-spacing: .3px; margin: 0; }
    .school-meta { color: #536175; font-size: 9pt; margin: 3px 0 0; }
    .document-title { color: #183b67; font-size: 13pt; font-weight: 800; letter-spacing: 1.2px; margin: 15px 0 10px; text-align: center; }
    .photo { border: 1px solid #93a4b8; height: 38mm; object-fit: cover; width: 31mm; }
    .photo-placeholder { align-items: center; color: #6d7c90; display: flex; font-size: 8pt; font-weight: 700; justify-content: center; line-height: 1.35; text-align: center; }
    .summary { background: #edf4fb; border: 1px solid #b7cae0; display: grid; gap: 10px; grid-template-columns: repeat(3, 1fr); margin-bottom: 12px; padding: 9px 11px; }
    .summary span, .detail span { color: #59677a; display: block; font-size: 8pt; font-weight: 700; letter-spacing: .15px; margin-bottom: 2px; text-transform: uppercase; }
    .summary strong, .detail strong { color: #172033; font-size: 10pt; font-weight: 700; word-break: break-word; }
    section { border: 1px solid #c7d2df; break-inside: avoid; margin-bottom: 10px; }
    h2 { background: #183b67; color: #fff; font-size: 9pt; letter-spacing: .6px; margin: 0; padding: 6px 9px; text-transform: uppercase; }
    .details { display: grid; grid-template-columns: repeat(2, 1fr); }
    .detail { border-bottom: 1px solid #d8e0e9; min-height: 42px; padding: 7px 9px; }
    .detail:nth-child(odd) { border-right: 1px solid #d8e0e9; }
    .details .detail:last-child:nth-child(odd) { grid-column: span 2; }
    .signatures { display: grid; gap: 38mm; grid-template-columns: 1fr 1fr; margin-top: 31mm; page-break-inside: avoid; }
    .signature { border-top: 1px solid #40536b; color: #40536b; font-size: 8.5pt; padding-top: 6px; text-align: center; }
    footer { border-top: 1px solid #c7d2df; color: #657388; font-size: 7.5pt; margin-top: 12px; padding-top: 6px; text-align: center; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>
    <main class="form">
        <header class="school">
            <div>
                <h1 class="school-name">ST. JOSEPH PUBLIC SCHOOL</h1>
                <p class="school-meta">CBSE - Omalur | Salem - Bengaluru Highway, Omalur, Salem District</p>
                <p class="school-meta">Affiliated to CBSE, New Delhi - Affiliation No. 1931722</p>
            </div>
            ${photo}
        </header>
        <div class="document-title">STUDENT ADMISSION FORM</div>
        <div class="summary">
            ${detailCell("Admission Number", student.admission_number)}
            ${detailCell("Academic Year", student.academic_year)}
            ${detailCell("Status", student.student_status || "ACTIVE")}
        </div>
        ${section("Academic Details", [
            detailCell("Board", student.board_name), detailCell("Grade", student.grade_name),
            detailCell("Section", student.section_name), detailCell("Roll Number", student.roll_number),
        ].join(""))}
        ${section("Student Details", [
            detailCell("Student Name", studentName), detailCell("Date of Birth", formatDate(student.date_of_birth)),
            detailCell("Gender", student.gender), detailCell("Blood Group", student.blood_group),
            detailCell("UDISE Number", student.udise_number), detailCell("EMIS Number", student.emis_number),
        ].join(""))}
        ${section("Parent / Guardian Details", [
            detailCell("Father / Guardian Name", parentName), detailCell("Father / Guardian Mobile", student.father_mobile || student.parent_phone),
            detailCell("Mother's Name", student.mother_name || student.student_mother_name), detailCell("Mother's Mobile", student.mother_mobile),
            detailCell("Parent Email", student.parent_email || student.father_email || student.mother_email), detailCell("Residential Address", student.residential_address || student.address),
        ].join(""))}
        <div class="signatures">
            <div class="signature">Parent / Guardian Signature</div>
            <div class="signature">Principal / Authorized Signature</div>
        </div>
        <footer>Computer-generated admission form | APAS - Academic Performance & Analytics Suite</footer>
    </main>
</body>
</html>`;
};

export async function printAdmissionForm(studentId) {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
        throw new Error("Please allow pop-ups to print the admission form.");
    }

    printWindow.document.write("<title>Preparing admission form...</title><p style='font-family:Arial;padding:24px'>Preparing admission form...</p>");
    printWindow.document.close();

    try {
        const response = await fetch(`${apiUrl}/${studentId}`, { credentials: "include" });
        const payload = await response.json();
        if (!response.ok || !payload.success || !payload.data) {
            throw new Error(payload.message || "Unable to load the student record.");
        }

        const student = payload.data.student || payload.data;
        printWindow.document.open();
        printWindow.document.write(createForm(student));
        printWindow.document.close();
        printWindow.onload = () => {
            printWindow.focus();
            printWindow.print();
        };
    } catch (error) {
        printWindow.document.open();
        printWindow.document.write(`<p style="font-family:Arial;padding:24px">${escapeHtml(error.message)}</p>`);
        printWindow.document.close();
        throw error;
    }
}
