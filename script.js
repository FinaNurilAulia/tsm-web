const STORAGE_KEY = "stressMamdaniRecords";
const recordForm = document.getElementById("recordForm");
const studentName = document.getElementById("studentName");
const jamTidur = document.getElementById("jamTidur");
const bebanTugas = document.getElementById("bebanTugas");
const konsentrasi = document.getElementById("konsentrasi");
const jamTidurValue = document.getElementById("jamTidurValue");
const bebanTugasValue = document.getElementById("bebanTugasValue");
const konsentrasiValue = document.getElementById("konsentrasiValue");
const resultStatus = document.getElementById("resultStatus");
const resultDetail = document.getElementById("resultDetail");
const resultInsight = document.getElementById("resultInsight");
const grafik = document.getElementById("grafik");
const recordTableBody = document.getElementById("recordTableBody");
const saveRecordBtn = document.getElementById("saveRecordBtn");
const resetFormBtn = document.getElementById("resetFormBtn");
const downloadCsvBtn = document.getElementById("downloadCsvBtn");

let records = [];
let editingId = null;

function updateSliderLabel(input, label) {
  label.textContent = input.value;
}

function trapezoid(x, a, b, c, d) {
  if (b === a && x === a) return 1;
  if (c === d && x === d) return 1;
  if (x <= a || x >= d) return 0;
  if (x >= b && x <= c) return 1;
  if (x > a && x < b) return (x - a) / (b - a);
  return (d - x) / (d - c);
}

function triangle(x, a, b, c) {
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x > a && x < b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}

function outRendah(x) {
  return trapezoid(x, 0, 0, 30, 45);
}

function outSedang(x) {
  return triangle(x, 30, 50, 70);
}

function outTinggi(x) {
  return trapezoid(x, 55, 70, 100, 100);
}

function interpret(crisp) {
  if (crisp <= 35) return "Rendah";
  if (crisp <= 65) return "Sedang";
  return "Tinggi";
}

function getBadge(label) {
  const badge = document.createElement("span");
  badge.classList.add("badge");
  if (label === "Rendah") badge.classList.add("badge-low");
  if (label === "Sedang") badge.classList.add("badge-medium");
  if (label === "Tinggi") badge.classList.add("badge-high");
  badge.textContent = label;
  return badge;
}

function computeStress(jam, beban, konsen) {
  const input = {
    tidur: {
      sedikit: trapezoid(jam, 0, 0, 3.5, 6),
      cukup: triangle(jam, 5, 8, 11),
      banyak: trapezoid(jam, 9, 12, 24, 24),
    },
    beban: {
      ringan: trapezoid(beban, 0, 0, 4, 8),
      sedang: triangle(beban, 5, 10, 15),
      berat: trapezoid(beban, 12, 16, 20, 20),
    },
    konsentrasi: {
      rendah: trapezoid(konsen, 0, 0, 30, 55),
      sedang: triangle(konsen, 40, 60, 80),
      tinggi: trapezoid(konsen, 70, 85, 100, 100),
    },
  };

  const rules = [
    {
      description: "Tidur sedikit + Beban berat + Konsentrasi rendah",
      activation: Math.min(input.tidur.sedikit, input.beban.berat, input.konsentrasi.rendah),
      output: "Tinggi",
    },
    {
      description: "Tidur sedikit + Beban sedang + Konsentrasi rendah",
      activation: Math.min(input.tidur.sedikit, input.beban.sedang, input.konsentrasi.rendah),
      output: "Tinggi",
    },
    {
      description: "Tidur sedikit + Beban berat + Konsentrasi sedang",
      activation: Math.min(input.tidur.sedikit, input.beban.berat, input.konsentrasi.sedang),
      output: "Tinggi",
    },
    {
      description: "Tidur cukup + Beban berat + Konsentrasi rendah",
      activation: Math.min(input.tidur.cukup, input.beban.berat, input.konsentrasi.rendah),
      output: "Tinggi",
    },
    {
      description: "Tidur cukup + Beban sedang + Konsentrasi rendah",
      activation: Math.min(input.tidur.cukup, input.beban.sedang, input.konsentrasi.rendah),
      output: "Tinggi",
    },
    {
      description: "Tidur cukup + Beban sedang + Konsentrasi tinggi",
      activation: Math.min(input.tidur.cukup, input.beban.sedang, input.konsentrasi.tinggi),
      output: "Sedang",
    },
    {
      description: "Tidur banyak + Beban ringan + Konsentrasi tinggi",
      activation: Math.min(input.tidur.banyak, input.beban.ringan, input.konsentrasi.tinggi),
      output: "Rendah",
    },
    {
      description: "Tidur banyak + Beban sedang + Konsentrasi sedang",
      activation: Math.min(input.tidur.banyak, input.beban.sedang, input.konsentrasi.sedang),
      output: "Rendah",
    },
    {
      description: "Tidur banyak + Beban ringan + Konsentrasi sedang",
      activation: Math.min(input.tidur.banyak, input.beban.ringan, input.konsentrasi.sedang),
      output: "Rendah",
    },
    {
      description: "Tidur sedikit + Beban ringan + Konsentrasi tinggi",
      activation: Math.min(input.tidur.sedikit, input.beban.ringan, input.konsentrasi.tinggi),
      output: "Sedang",
    },
    {
      description: "Tidur cukup + Beban ringan + Konsentrasi rendah",
      activation: Math.min(input.tidur.cukup, input.beban.ringan, input.konsentrasi.rendah),
      output: "Sedang",
    },
  ];

  const aggregated = { Rendah: 0, Sedang: 0, Tinggi: 0 };
  rules.forEach((rule) => {
    aggregated[rule.output] = Math.max(aggregated[rule.output], rule.activation);
  });

  const step = 0.5;
  let numerator = 0;
  let denominator = 0;

  for (let x = 0; x <= 100; x += step) {
    const degree = Math.max(
      Math.min(aggregated.Rendah, outRendah(x)),
      Math.min(aggregated.Sedang, outSedang(x)),
      Math.min(aggregated.Tinggi, outTinggi(x))
    );

    numerator += x * degree;
    denominator += degree;
  }

  const crisp = denominator === 0 ? 0 : numerator / denominator;
  const category = interpret(crisp);

  return {
    crisp,
    category,
    input,
    rules,
    aggregated,
  };
}

function renderResult(result, name) {
  const advice = {
    Rendah: "Bagus! Tingkat stres rendah menunjukkan kontrol yang baik. Jaga ritme tidur dan tetap prioritaskan keseimbangan.",
    Sedang: "Awas! Stres sedang berarti Anda sebaiknya ambil jeda singkat dan atur ulang prioritas agar tetap produktif.",
    Tinggi: "Waspada! Stres tinggi membutuhkan istirahat, manajemen waktu, dan dukungan agar kondisi tetap terkendali.",
  };

  resultStatus.innerHTML = `Mahasiswa <strong>${name}</strong> berada pada tingkat <strong>${result.category}</strong> dengan skor <strong>${result.crisp.toFixed(1)}</strong>. `;
  resultStatus.appendChild(getBadge(result.category));

  resultDetail.textContent = advice[result.category];
  resultInsight.innerHTML = `
    <strong>Ringkasan inferensi:</strong>
    <ul>
      <li>Aktivasi rendah: ${result.aggregated.Rendah.toFixed(2)}</li>
      <li>Aktivasi sedang: ${result.aggregated.Sedang.toFixed(2)}</li>
      <li>Aktivasi tinggi: ${result.aggregated.Tinggi.toFixed(2)}</li>
      <li>Total aturan diproses: ${result.rules.length}</li>
    </ul>
  `;
  grafik.style.setProperty("--fill", `${Math.min(100, Math.max(0, result.crisp))}%`);
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function loadFromStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  records = saved ? JSON.parse(saved) : [];
}

function generateExcelXml(recordsToExport) {
  const escapeXml = (value) => {
    const text = String(value ?? "");
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  };

  const header = ["ID", "Nama", "Jam Tidur", "Beban", "Konsentrasi", "Skor", "Kategori", "Waktu"];
  const rows = recordsToExport.map((record) => [
    record.id,
    record.name,
    record.jam,
    record.beban,
    record.konsen,
    record.result.crisp.toFixed(1),
    record.result.category,
    record.updatedAt,
  ]);

  const xmlRows = [header, ...rows]
    .map((row) => {
      const cells = row
        .map((cell) => `<Cell><Data ss:Type="String">${escapeXml(cell)}</Data></Cell>`)
        .join("");
      return `<Row>${cells}</Row>`;
    })
    .join("");

  return `<?xml version="1.0"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
    xmlns:o="urn:schemas-microsoft-com:office:office"
    xmlns:x="urn:schemas-microsoft-com:office:excel"
    xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="Riwayat Rekor">
    <Table>
      ${xmlRows}
    </Table>
  </Worksheet>
</Workbook>`;
}

function downloadExcel(xmlText, fileName = "riwayat-stres-mahasiswa.xls") {
  const blob = new Blob([xmlText], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadHistoryCsv() {
  if (records.length === 0) {
    alert("Belum ada rekor untuk diunduh.");
    return;
  }
  const xml = generateExcelXml(records);
  downloadExcel(xml, "riwayat-stres-mahasiswa.xls");
}

function getRecordRow(record) {
  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${record.name}</td>
    <td>${record.jam} jam</td>
    <td>${record.beban}</td>
    <td>${record.konsen}%</td>
    <td></td>
    <td></td>
  `;

  row.children[4].appendChild(getBadge(record.result.category));

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "btn btn-secondary";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => editRecord(record.id));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-danger";
  deleteBtn.textContent = "Hapus";
  deleteBtn.addEventListener("click", () => deleteRecord(record.id));

  const actionCell = row.children[5];
  actionCell.style.display = "flex";
  actionCell.style.gap = "0.5rem";
  actionCell.appendChild(editBtn);
  actionCell.appendChild(deleteBtn);

  return row;
}

function renderRecords() {
  recordTableBody.innerHTML = "";

  if (records.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td colspan="6" style="padding: 1.5rem; text-align: center; color: #64748b;">Belum ada rekor tersimpan. Simpan rekor untuk melihat daftar.</td>
    `;
    recordTableBody.appendChild(row);
    return;
  }

  records.forEach((record) => {
    recordTableBody.appendChild(getRecordRow(record));
  });
}

function clearForm(keepResult = false) {
  editingId = null;
  recordForm.reset();
  jamTidur.value = 8;
  bebanTugas.value = 10;
  konsentrasi.value = 60;
  saveRecordBtn.textContent = "Simpan Rekor";
  updateSliderLabel(jamTidur, jamTidurValue);
  updateSliderLabel(bebanTugas, bebanTugasValue);
  updateSliderLabel(konsentrasi, konsentrasiValue);

  if (!keepResult) {
    resultStatus.textContent = "Atur data dan simpan rekor untuk melihat hasil.";
    resultDetail.textContent = "Tidak ada data.";
    resultInsight.textContent = "";
    grafik.style.setProperty("--fill", "0%");
  }
}

function editRecord(id) {
  const record = records.find((item) => item.id === id);
  if (!record) return;

  editingId = id;
  studentName.value = record.name;
  jamTidur.value = record.jam;
  bebanTugas.value = record.beban;
  konsentrasi.value = record.konsen;
  saveRecordBtn.textContent = "Perbarui Rekor";
  updateSliderLabel(jamTidur, jamTidurValue);
  updateSliderLabel(bebanTugas, bebanTugasValue);
  updateSliderLabel(konsentrasi, konsentrasiValue);
  renderResult(record.result, record.name);
}

function deleteRecord(id) {
  const choice = confirm("Apakah Anda yakin ingin menghapus rekor ini?");
  if (!choice) return;
  records = records.filter((record) => record.id !== id);
  saveToStorage();
  renderRecords();
}

function handleFormSubmit(event) {
  event.preventDefault();

  const name = studentName.value.trim();
  const jam = parseFloat(jamTidur.value);
  const beban = parseInt(bebanTugas.value, 10);
  const konsen = parseInt(konsentrasi.value, 10);

  if (!name) {
    studentName.focus();
    return;
  }

  const result = computeStress(jam, beban, konsen);
  const record = {
    id: editingId || Date.now().toString(),
    name,
    jam,
    beban,
    konsen,
    result,
    updatedAt: new Date().toISOString(),
  };

  if (editingId) {
    records = records.map((item) => (item.id === editingId ? record : item));
  } else {
    records.push(record);
  }

  saveToStorage();
  renderRecords();
  clearForm(true);
  renderResult(result, name);
}

function initialize() {
  loadFromStorage();
  renderRecords();
  updateSliderLabel(jamTidur, jamTidurValue);
  updateSliderLabel(bebanTugas, bebanTugasValue);
  updateSliderLabel(konsentrasi, konsentrasiValue);

  jamTidur.addEventListener("input", () => updateSliderLabel(jamTidur, jamTidurValue));
  bebanTugas.addEventListener("input", () => updateSliderLabel(bebanTugas, bebanTugasValue));
  konsentrasi.addEventListener("input", () => updateSliderLabel(konsentrasi, konsentrasiValue));
  recordForm.addEventListener("submit", handleFormSubmit);
  resetFormBtn.addEventListener("click", clearForm);
  downloadCsvBtn.addEventListener("click", downloadHistoryCsv);
}

initialize();
