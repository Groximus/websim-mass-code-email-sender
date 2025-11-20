import emailjs from "@emailjs/browser";

const PUBLIC_KEY = "D1wAeKPuOtK-IL3wc";
const SERVICE_ID = "service_45r6lnt";
const TEMPLATE_ID = "template_0wy99ds";

emailjs.init(PUBLIC_KEY);

const gridRowsEl = document.getElementById("grid-rows");
const addRowBtn = document.getElementById("add-row");
const pasteRowsBtn = document.getElementById("paste-rows");
const sendAllBtn = document.getElementById("send-all");
const pasteArea = document.getElementById("paste-area");
const summaryEl = document.getElementById("summary");

function createRow(email = "", code = "") {
  const row = document.createElement("div");
  row.className = "grid-row";

  const emailCell = document.createElement("div");
  emailCell.className = "cell";

  const emailInput = document.createElement("input");
  emailInput.type = "email";
  emailInput.placeholder = "name@example.com";
  emailInput.className = "cell-input";
  emailInput.value = email;
  emailCell.appendChild(emailInput);

  const codeCell = document.createElement("div");
  codeCell.className = "cell";
  const codeInput = document.createElement("input");
  codeInput.type = "text";
  codeInput.placeholder = "code";
  codeInput.className = "cell-input";
  codeInput.value = code;
  codeCell.appendChild(codeInput);

  const statusCell = document.createElement("div");
  statusCell.className = "cell status pending";
  statusCell.textContent = "";

  row.appendChild(emailCell);
  row.appendChild(codeCell);
  row.appendChild(statusCell);

  return row;
}

function addEmptyRows(count) {
  for (let i = 0; i < count; i++) {
    gridRowsEl.appendChild(createRow());
  }
}

addEmptyRows(5);

addRowBtn.addEventListener("click", () => {
  gridRowsEl.appendChild(createRow());
  gridRowsEl.scrollTop = gridRowsEl.scrollHeight;
});

pasteRowsBtn.addEventListener("click", () => {
  const text = pasteArea.value.trim();
  if (!text) return;

  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const parts = trimmed.split(/[,;\t]/);
    const email = (parts[0] || "").trim();
    const code = (parts[1] || "").trim();
    if (email) {
      gridRowsEl.appendChild(createRow(email, code));
    }
  }
  pasteArea.value = "";
  summaryEl.textContent = "Rows added from paste.";
});

async function sendEmailForRow(row, email, code) {
  const statusEl = row.querySelector(".status");
  statusEl.className = "cell status sending";
  statusEl.textContent = "Sending...";

  const params = {
    to_email: email,
    code: code,
    message: `your code is: ${code}`
  };

  try {
    // Use correct EmailJS v4 signature: (serviceID, templateID, templateParams, publicKey)
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, params, PUBLIC_KEY);
    statusEl.className = "cell status success";
    statusEl.textContent = "Sent";
    return { success: true };
  } catch (err) {
    console.error("EmailJS send error:", err);
    statusEl.className = "cell status error";
    statusEl.textContent = "Error";
    return { success: false };
  }
}

sendAllBtn.addEventListener("click", async () => {
  const rows = Array.from(gridRowsEl.querySelectorAll(".grid-row"));
  if (!rows.length) return;

  sendAllBtn.disabled = true;
  addRowBtn.disabled = true;
  pasteRowsBtn.disabled = true;
  summaryEl.textContent = "Sending...";

  let total = 0;
  let successCount = 0;

  for (const row of rows) {
    const inputs = row.querySelectorAll("input");
    const email = inputs[0].value.trim();
    const code = inputs[1].value.trim();

    if (!email || !code) continue;

    total += 1;
    const result = await sendEmailForRow(row, email, code);
    if (result.success) successCount += 1;
  }

  sendAllBtn.disabled = false;
  addRowBtn.disabled = false;
  pasteRowsBtn.disabled = false;

  if (total === 0) {
    summaryEl.textContent = "No complete rows (email + code) to send.";
  } else {
    summaryEl.textContent = `Done: ${successCount}/${total} emails sent.`;
  }
});