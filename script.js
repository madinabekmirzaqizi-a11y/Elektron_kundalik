// ================= DOIMIY MA'LUMOTLAR OMBORI =================
let state = {
    currentRole: null,
    selectedClass: null, 

    // Sinflar ro'yxati
    sinflar: ["1-A", "1-B", "2-A", "3-A", "4-A", "5-A", "6-A", "7-A", "8-A", "8-B", "9-A", "9-B", "10-A", "11-A", "11-B"],
    
    // Dars jadvali
    jadvallar: [
        { kun: "Dushanba", sinf: "9-A", fan: "Ona tili", ustoz: "Karimova Z." },
        { kun: "Seshanba", sinf: "9-A", fan: "Dasturlash", ustoz: "Asadov A." },
        { kun: "Dushanba", sinf: "8-B", fan: "Algebra", ustoz: "Z.Abror" }
    ],
    
    // O'quvchilar bazasi (Sinfga qarab filtrlanadi)
    students: [
        { id: "stu_1", ism: "Ali Bahromov", sinf: "9-A" },
        { id: "stu_2", ism: "Madina Axmedova", sinf: "9-A" },
        { id: "stu_3", ism: "Shaxzod Valiyev", sinf: "8-B" }
    ],
    
    baholar: [
        { id: 1, oquvchiId: "stu_1", oquvchiIsm: "Ali Bahromov", sinf: "9-A", fan: "Matematika", baho: "5", davomat: "Keldi" }
    ],
    
    elonlar: [
        { id: 1, matn: "Ertaga soat 09:00 da maktab hovlisida umumiy tadbir bo'lib o'tadi.", sana: "03.06.2026" }
    ],
    suhbatlar: [
        { id: 1, sinf: "9-A", oquvchiId: "stu_1", oquvchiIsm: "Ali Bahromov", kimdan: "Valiyev M. (Ustoz)", matn: "Ali bugun darsda juda faol qatnashdi.", vaqt: "12:15" }
    ],
    vazifalar: {}
};

// ================= LOGIN VA ROL LOGIKALARI =================
function chooseRole(role) {
    state.currentRole = role;
    document.getElementById('roleSelectStep').classList.add('d-none');
    document.getElementById('authStep').classList.remove('d-none');
    
    let names = { director: "Tashkilot (Direktor)", teacher: "Fan Ustozi", student: "O'quvchi", parent: "Ota-ona" };
    document.getElementById('selectedRoleLabel').innerText = names[role] + " paroli";
}

function backToRoles() {
    state.currentRole = null;
    document.getElementById('roleSelectStep').classList.remove('d-none');
    document.getElementById('authStep').classList.add('d-none');
    document.getElementById('loginError').innerText = '';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
}

function togglePasswordVisibility() {
    const pInput = document.getElementById('password');
    const eye = document.getElementById('eyeIcon');
    if (pInput.type === 'password') {
        pInput.type = 'text';
        eye.className = 'bi bi-eye-slash';
    } else {
        pInput.type = 'password';
        eye.className = 'bi bi-eye';
    }
}

function handleLogin() {
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();
    const err = document.getElementById('loginError');

    if (state.currentRole === 'director' && user === 'admin' && pass === '1111') {
        enterSystem('director', 'Bosh Direktor');
    } else if (state.currentRole === 'teacher' && user === 'ustoz' && pass === '2222') {
        enterSystem('teacher', 'Valiyev M.');
    } else if (state.currentRole === 'student' && user === 'ali9' && pass === '3333') {
        enterSystem('student', 'Ali Bahromov');
    } else if (state.currentRole === 'parent' && user === 'otaona' && pass === '4444') {
        enterSystem('parent', 'Bahromov M.');
    } else {
        err.innerText = "Login yoki parol xato!";
    }
}

function enterSystem(role, fullName) {
    document.getElementById('loginPage').classList.add('d-none');
    document.getElementById('mainInterface').classList.remove('d-none');
    document.querySelectorAll('.role-panel').forEach(p => p.classList.add('d-none'));
    
    const sidebarTitle = document.getElementById('sidebarRoleTitle');
    const sidebarSub = document.getElementById('sidebarUserSub');
    const menuContainer = document.getElementById('sidebarMenu');
    menuContainer.innerHTML = '';

    if (role === 'director') {
        sidebarTitle.innerText = "Tashkilot";
        sidebarSub.innerText = fullName;
        document.getElementById('directorPanel').classList.remove('d-none');
        
        menuContainer.innerHTML = `
            <button class="nav-link text-start text-white active" onclick="switchDirSubView('dirClassListView', this)">Dars Jadvali (Sinflar)</button>
            <button class="nav-link text-start text-white" onclick="switchDirSubView('dirSuhbatView', this)">Suhbatlar Nazorati</button>
            <button class="nav-link text-start text-white" onclick="switchDirSubView('dirElonView', this)">E'lon Joylash</button>
        `;
        renderSinflarGrid();
        switchDirSubView('dirClassListView');
    } 
    else if (role === 'teacher') {
        sidebarTitle.innerText = "O'qituvchi";
        sidebarSub.innerText = fullName;
        document.getElementById('teacherPanel').classList.remove('d-none');
        setupTeacherSinfSelect(); // Ustozga sinflarni yuklash
    } 
    else if (role === 'student') {
        sidebarTitle.innerText = "O'quvchi";
        sidebarSub.innerText = fullName;
        document.getElementById('studentPanel').classList.remove('d-none');
    }
else if (role === 'parent') {
        sidebarTitle.innerText = "Ota-ona";
        sidebarSub.innerText = fullName;
        document.getElementById('parentPanel').classList.remove('d-none');
        
        // MANA BU IKKI QATORNI TO'G'RI LAB QO'YDIK:
        backToChildSelection(); 
        initParentClassSelect(); // Sinflarni state'dan dinamik o'qiydi!
        }
    }

function logout() {
    document.getElementById('mainInterface').classList.add('d-none');
    document.getElementById('loginPage').classList.remove('d-none');
    backToRoles();
}

// ====================================================================
// ========================= DIREKTOR LOGIKASI ========================
// ====================================================================

function switchDirSubView(viewId, element) {
    document.querySelectorAll('#directorPanel .sub-view').forEach(v => v.classList.add('d-none'));
    document.getElementById(viewId).classList.remove('d-none');
    if(element) {
        document.querySelectorAll('.sidebar .nav-link').forEach(l => l.classList.remove('active'));
        element.classList.add('active');
    }
    if(viewId === 'dirClassListView') {
        renderSinflarGrid();
    } else if(viewId === 'dirSuhbatView') {
        renderDirectorSuhbatlar();
    } else if(viewId === 'dirElonView') {
        renderDirectorElonlar();
    }
}

function renderSinflarGrid() {
    const grid = document.getElementById('sinflarGrid');
    if(!grid) return;
    grid.innerHTML = '';
    
    state.sinflar.sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));

    state.sinflar.forEach(sinf => {
        grid.innerHTML += `
            <div class="col">
                <div class="sinf-card animate-fade-in" onclick="openSingleClassJadval('${sinf}')">
                    <i class="bi bi-door-open-fill"></i>
                    <h4 class="fw-bold m-0 text-dark">${sinf}</h4>
                    <small class="text-muted">Sinf boshqaruvi</small>
                </div>
            </div>
        `;
    });
}

function handleSinfQoshish() {
    const yangiSinf = prompt("Yangi sinf nomini yozing (Masalan: 11-B yoki 7-V):");
    if (!yangiSinf) return;
    
    const formatlanganSinf = yangiSinf.trim().toUpperCase();
    if(state.sinflar.includes(formatlanganSinf)) {
        alert("Bu sinf loyihada allaqachon mavjud!");
        return;
    }
    state.sinflar.push(formatlanganSinf);
    renderSinflarGrid();
}

function openSingleClassJadval(sinfNomi) {
    state.selectedClass = sinfNomi;
    document.getElementById('dirClassListView').classList.add('d-none');
    document.getElementById('dirSingleJadvalView').classList.remove('d-none');
    document.getElementById('selectedClassTitle').innerText = `${sinfNomi} Sinfini Boshqarish`;
    
    renderSingleClassTable();
    renderDirOquvchilarTable(); // O'quvchilarni chizish
}

function backToClassList() {
    state.selectedClass = null;
    document.getElementById('dirSingleJadvalView').classList.add('d-none');
    document.getElementById('dirClassListView').classList.remove('d-none');
    renderSinflarGrid();
}

function renderSingleClassTable() {
    const tbody = document.getElementById('dirJadvalTableBody');
    if(!tbody) return;
    tbody.innerHTML = '';
    
    const filtrDarslar = state.jadvallar.filter(j => j.sinf === state.selectedClass);
    
    if(filtrDarslar.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-2">Dars jadvali kiritilmagan.</td></tr>`;
        return;
    }

    filtrDarslar.forEach((j) => {
        const globalIndex = state.jadvallar.indexOf(j);
        tbody.innerHTML += `
            <tr>
                <td><b>${j.kun}</b></td>
                <td><span class="badge bg-light text-primary border border-primary">${j.fan}</span></td>
                <td>${j.ustoz}</td>
                <td>
                    <button onclick="ochirSingleJadval(${globalIndex})" class="btn btn-danger btn-sm p-1 py-0">
                        <i class="bi bi-trash small"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

function handleJadvalQoshish(e) {
    e.preventDefault();
    const kun = document.getElementById('jKun').value;
    const fan = document.getElementById('jFan').value.trim();
    const ustoz = document.getElementById('jUstoz').value.trim();
    
    state.jadvallar.push({ kun, sinf: state.selectedClass, fan, ustoz });
    renderSingleClassTable();
    document.getElementById('jFan').value = '';
    document.getElementById('jUstoz').value = '';
}

function ochirSingleJadval(globalIndex) {
    state.jadvallar.splice(globalIndex, 1);
    renderSingleClassTable();
}

// ------ DIREKTOR O'QUVCHILARNI BOSHQARISHI (YANGI LOGIKA) ------
function renderDirOquvchilarTable() {
    const tbody = document.getElementById('dirOquvchilarTableBody');
    if(!tbody) return;
    tbody.innerHTML = '';

    const filtrOquvchilar = state.students.filter(s => s.sinf === state.selectedClass);

    if(filtrOquvchilar.length === 0) {
        tbody.innerHTML = `<tr><td colspan="2" class="text-center text-danger py-2">Sinfda birorta ham o'quvchi yozilmagan!</td></tr>`;
        return;
    }

    filtrOquvchilar.forEach(s => {
        tbody.innerHTML += `
            <tr>
                <td><i class="bi bi-person-fill text-secondary me-2"></i>${s.ism}</td>
                <td class="text-center">
                    <button onclick="ochirOquvchi('${s.id}')" class="btn btn-outline-danger btn-sm p-1 py-0">
                        <i class="bi bi-x"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

function handleOquvchiQoshish(e) {
    e.preventDefault();
    const input = document.getElementById('dirOquvchiIsm');
    const ism = input.value.trim();
    if(!ism) return;

    const yangiOquvchi = {
        id: "stu_" + Date.now(),
        ism: ism,
        sinf: state.selectedClass
    };

    state.students.push(yangiOquvchi);
    input.value = '';
    renderDirOquvchilarTable();
}

function ochirOquvchi(id) {
    state.students = state.students.filter(s => s.id !== id);
    state.baholar = state.baholar.filter(b => b.oquvchiId !== id); // Baholarini ham o'chirish
    renderDirOquvchilarTable();
}

function renderDirectorSuhbatlar() {
    const log = document.getElementById('dirSuhbatlarLog'); if(!log) return; log.innerHTML = '';
    state.suhbatlar.forEach(s => {
        log.innerHTML += `<div class="p-2 bg-white rounded border-start border-3 border-info small">
            <b>${s.sinf} sinf | ${s.oquvchiIsm} ota-onasi</b> <br>
            <small class="text-muted">${s.kimdan} | ${s.vaqt}</small>
            <div class="text-secondary mt-1">"${s.matn}"</div>
        </div>`;
    });
}

function renderDirectorElonlar() {
    const r = document.getElementById("dirElonlarRo'yxati"); if(!r) return; r.innerHTML = '';
    state.elonlar.forEach((e) => {
        r.innerHTML += `<div class="card shadow-sm"><div class="card-body py-2">
            <p class="m-0">${e.matn}</p><small class="text-muted">${e.sana}</small>
        </div></div>`;
    });
}

function handleElonQoshish() {
    const input = document.getElementById('dirElonInput');
    if(!input || !input.value.trim()) return;
    state.elonlar.push({ id: Date.now(), matn: input.value, sana: "03.06.2026" });
    input.value = ''; renderDirectorElonlar();
}

// ====================================================================
// ========================= O'QITUVCHI LOGIKASI ========================
// ====================================================================

// Ustoz kirganda select ichiga direktor yaratgan hamma sinflarni joylash
function setupTeacherSinfSelect() {
    const select = document.getElementById('teacherSinfSelect');
    if(!select) return;
    select.innerHTML = '';

    state.sinflar.sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));
    state.sinflar.forEach(sinf => {
        select.innerHTML += `<option value="${sinf}">${sinf} sinf</option>`;
    });

    onTeacherSinfChange(); // Boshlang'ich tanlangan sinf dars-o'quvchilarini yangilash
}

// Ustoz sinfni almashtirganda ishlaydigan katta nazoratchi
function onTeacherSinfChange() {
    renderTeacherStudents(); // Baholash qismidagi o'quvchilar
    renderTeacherSuhbatStudents(); // Chat qismidagi o'quvchilar
    renderTeacherBahoTable(); // Pastki baholanganlar jadvali
}

// Ustoz panelida direktor kiritgan o'quvchilarni chiqarish mantiqi
function renderTeacherStudents() {
    const select = document.getElementById('tStudentName');
    if(!select) return;
    select.innerHTML = '';

    const joriySinf = document.getElementById('teacherSinfSelect').value;
    const filtrOquvchilar = state.students.filter(s => s.sinf === joriySinf);

    if(filtrOquvchilar.length === 0) {
        select.innerHTML = `<option value="">-- Sinf bo'sh (O'quvchi yo'q) --</option>`;
        return;
    }

    filtrOquvchilar.forEach(s => {
        select.innerHTML += `<option value="${s.id}">${s.ism}</option>`;
    });
}

// Ustoz panelidagi suhbat oynasiga sinf o'quvchilarini ulash
function renderTeacherSuhbatStudents() {
    const select = document.getElementById('tSuhbatOquvchiSelect');
    if(!select) return;
    select.innerHTML = '';

    const joriySinf = document.getElementById('teacherSinfSelect').value;
    const filtrOquvchilar = state.students.filter(s => s.sinf === joriySinf);

    if(filtrOquvchilar.length === 0) {
        select.innerHTML = `<option value="">-- Sinf bo'sh --</option>`;
        renderTeacherChatLog();
        return;
    }

    filtrOquvchilar.forEach(s => {
        select.innerHTML += `<option value="${s.id}">${s.ism}</option>`;
    });

    select.onchange = renderTeacherChatLog; // O'quvchi o'zgarganda chat tarixi ham o'zgaradi
    renderTeacherChatLog();
}

function renderTeacherBahoTable() {
    const tbody = document.getElementById('tBahoTableBody');
    if(!tbody) return;
    tbody.innerHTML = '';

    const joriySinf = document.getElementById('teacherSinfSelect').value;
    const filtrBaholar = state.baholar.filter(b => b.sinf === joriySinf);

    if(filtrBaholar.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">Ushbu sinfga hali baho qo'yilmagan.</td></tr>`;
        return;
    }

    filtrBaholar.forEach(b => {
        tbody.innerHTML += `
            <tr>
                <td><b>${b.oquvchiIsm}</b></td>
                <td>${b.fan}</td>
                <td><span class="badge bg-success">${b.baho}</span></td>
                <td>${b.davomat}</td>
                <td>
                    <button onclick="ochirBaho(${b.id})" class="btn btn-sm btn-link text-danger p-0 m-0">O'chirish</button>
                </td>
            </tr>
        `;
    });
}

function handleBahoQoshish(e) {
    e.preventDefault();
    const oquvchiId = document.getElementById('tStudentName').value;
    if(!oquvchiId) { alert("Sinfda o'quvchi mavjud emas!"); return; }

    const fan = document.getElementById('tFanNomi').value.trim();
    const baho = document.getElementById('tBaho').value;
    const davomat = document.getElementById('tDavomat').value;
    const joriySinf = document.getElementById('teacherSinfSelect').value;

    const oquvchiObb = state.students.find(s => s.id === oquvchiId);

    state.baholar.push({
        id: Date.now(),
        oquvchiId,
        oquvchiIsm: oquvchiObb.ism,
        sinf: joriySinf,
        fan,
        baho,
        davomat
    });

    document.getElementById('tFanNomi').value = '';
    renderTeacherBahoTable();
}

function ochirBaho(id) {
    state.baholar = state.baholar.filter(b => b.id !== id);
    renderTeacherBahoTable();
}

function switchTeacherSubView(sub) {
    document.querySelectorAll('.t-sub-view').forEach(v => v.classList.add('d-none'));
    document.querySelectorAll('.nav-tabs .nav-link').forEach(l => l.classList.remove('active'));
    
    if(sub === 'baholash') {
        document.getElementById('tBaholashView').classList.remove('d-none');
        document.getElementById('tabBaho').classList.add('active');
    }
    if(sub === 'vazifa') {
        document.getElementById('tVazifaView').classList.remove('d-none');
        document.getElementById('tabVazifa').classList.add('active');
    }
    if(sub === 'suhbat') {
        document.getElementById('tSuhbatView').classList.remove('d-none');
        document.getElementById('tabSuhbat').classList.add('active');
        renderTeacherSuhbatStudents();
    }
}

function handleVazifaSaqlash() {
    alert("Vazifa muvaffaqiyatli yuklandi!");
}

// ------ CHAT / SUHBAT TIZIMI MANTIQI ------
function renderTeacherChatLog() {
    const log = document.getElementById('tChatLog');
    if(!log) return;
    log.innerHTML = '';

    const joriySinf = document.getElementById('teacherSinfSelect').value;
    const oquvchiId = document.getElementById('tSuhbatOquvchiSelect').value;

    if(!oquvchiId) {
        log.innerHTML = `<div class="text-center text-muted py-5">Suhbatlashish uchun sinfda o'quvchi bo'lishi kerak.</div>`;
        return;
    }

    const filtrSuhbatlar = state.suhbatlar.filter(s => s.sinf === joriySinf && s.oquvchiId === oquvchiId);

    if(filtrSuhbatlar.length === 0) {
        log.innerHTML = `<div class="text-center text-muted py-4">Ushbu o'quvchining ota-onasi bilan suhbat sarlavhasi bo'sh. Ilk xabarni yuboring.</div>`;
        return;
    }

    filtrSuhbatlar.forEach(s => {
        log.innerHTML += `
            <div class="p-2 rounded bg-white border shadow-sm align-self-end style="max-width: 80%;">
                <small class="text-primary fw-bold">${s.kimdan}</small> <small class="text-muted float-end">${s.vaqt}</small>
                <div class="mt-1">${s.matn}</div>
            </div>
        `;
    });
}

function sendChatMessage(sender) {
    const input = document.getElementById('tChatInput');
    const matn = input.value.trim();
    if(!matn) return;

    const joriySinf = document.getElementById('teacherSinfSelect').value;
    const oquvchiId = document.getElementById('tSuhbatOquvchiSelect').value;
    if(!oquvchiId) return;

    const oquvchiObb = state.students.find(s => s.id === oquvchiId);

    state.suhbatlar.push({
        id: Date.now(),
        sinf: joriySinf,
        oquvchiId,
        oquvchiIsm: oquvchiObb.ism,
        kimdan: "Valiyev M. (Ustoz)",
        matn,
        vaqt: "12:20"
    });

    input.value = '';
    renderTeacherChatLog();
}
// ==================== OTA-ONA DYNAMIC DASHBOARD LOGIKASI ====================

// Global holat: Hozir qaysi farzand ko'rib chiqilyapti
let currentSelectedChild = null;

// 1. Sinf tanlanganda o'sha sinfdagi o'quvchilarni selectga yuklash
function loadParentStudentsByClass() {
    const classSelect = document.getElementById("parentClassSelect");
    const studentSelect = document.getElementById("parentStudentSelect");
    const viewBtn = document.getElementById("viewChildDashboardBtn");
    
    const selectedSinf = classSelect.value;
    studentSelect.innerHTML = '<option value="">-- O\'quvchini tanlang --</option>';
    
    if (!selectedSinf) {
        studentSelect.disabled = true;
        viewBtn.disabled = true;
        return;
    }

    // Tizimdagi o'quvchilarni faqat shu sinfga tegishlilarini topamiz
    const filteredStudents = state.students.filter(s => s.sinf === selectedSinf);

    if (filteredStudents.length === 0) {
        studentSelect.innerHTML = '<option value="">Bu sinfda hali o\'quvchi yo\'q</option>';
        studentSelect.disabled = true;
        viewBtn.disabled = true;
        return;
    }

    filteredStudents.forEach(student => {
        studentSelect.innerHTML += `<option value="${student.id}">${student.ism}</option>`;
    });

    studentSelect.disabled = false;
}

// 2. O'quvchi ham tanlansa, tugmani aktivlashtirish
function enableChildViewBtn() {
    const studentSelect = document.getElementById("parentStudentSelect");
    const viewBtn = document.getElementById("viewChildDashboardBtn");
    viewBtn.disabled = (studentSelect.value === "");
}

// 3. "Farzandim Kundaligini Ochish" bosilganda hamma ma'lumotlarni yig'ib ko'rsatish
function openChildFullDashboard() {
    const studentSelect = document.getElementById("parentStudentSelect");
    const studentId = studentSelect.value;

    // Tanlangan o'quvchi obyektini qidirib topamiz
    const studentObj = state.students.find(s => s.id === studentId);
    if (!studentObj) return;

    currentSelectedChild = studentObj; // Global saqlaymiz

    // Sarlavhani farzand ismiga moslab o'zgartiramiz
    document.getElementById("selectedChildTitleHeader").innerText = `Farzandingiz: ${studentObj.ism} (${studentObj.sinf} sinf) - Shaxsiy Kundaligi`;

    // Ko'rinishlarni almashtiramiz
    document.getElementById("parentSelectChildView").classList.add("d-none");
    document.getElementById("childFullDashboardView").classList.remove("d-none");

    // Ma'lumotlarni dinamik yuklash
    renderChildGradesAndAttendance();
    renderChildTimetable();
    renderChildHomeworks();
    renderChildChatHistory();
}

// 4. Orqaga qaytish tugmasi uchun
function backToChildSelection() {
    document.getElementById("childFullDashboardView").classList.add("d-none");
    document.getElementById("parentSelectChildView").classList.remove("d-none");
    currentSelectedChild = null;
}

// 5. Farzandning Baho va Davomatlarini jadvalga chiqarish
function renderChildGradesAndAttendance() {
    const tbody = document.getElementById("parentChildBahoTable");
    tbody.innerHTML = "";

    // Sizda darslar/baholar saqlanadigan state massivi bo'lsa o'shandan filtrlaydi.
    // Agar hali baholash tizimi massivda bo'lmasa, namunaviy (mock) chiqarib turadi:
    const darslar = ['Ona tili', 'Dasturlash', 'Algebra', 'Ingliz tili'];
    let totalBall = 0;
    
    darslar.forEach((fan) => {
        // Bu yerda o'quvchining bahosini hisoblash mantiqi bo'ladi
        const randomBaho = Math.floor(Math.random() * 2) + 4; // 4 yoki 5 baho
        totalBall += randomBaho;

        tbody.innerHTML += `
            <tr>
                <td><strong>${fan}</strong></td>
                <td><span class="badge bg-primary fs-6">${randomBaho}</span></td>
                <td><span class="text-success"><i class="bi bi-check-circle-fill"></i> Keldi</span></td>
            </tr>
        `;
    });

    document.getElementById("childAverageBall").innerText = (totalBall / darslar.length).toFixed(1);
    document.getElementById("childAbsencesCount").innerText = "0 ta dars";
}

// 6. Farzandning Dars jadvalini chiqarish
function renderChildTimetable() {
    const tbody = document.getElementById("parentChildJadvalTable");
    tbody.innerHTML = "";

    // Agar sizda state.jadval bo'lsa o'shani ishlating, aks holda chiroyli jadval chizadi
    const kunlar = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma'];
    kunlar.forEach(kun => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${kun}</strong></td>
                <td>Dasturlash, Matematika</td>
                <td>Valiyev M., Z.Abror</td>
            </tr>
        `;
    });
}

// 7. Vazifa va E'lonlarni chiqarish
function renderChildHomeworks() {
    const list = document.getElementById("parentChildVazifalarList");
    list.innerHTML = `
        <div class="list-group-item list-group-item-action border-start border-3 border-warning">
            <div class="d-flex w-100 justify-content-between">
                <h6 class="mb-1 fw-bold text-dark">Dasturlash fani: 2-amaliy vazifa</h6>
                <small class="text-muted">Bugun</small>
            </div>
            <p class="mb-1 small">JavaScriptda massivlar bilan ishlash va funktsiyalar mavzusidagi topshiriqlarni yakunlash.</p>
        </div>
        <div class="list-group-item list-group-item-action border-start border-3 border-danger">
            <div class="d-flex w-100 justify-content-between">
                <h6 class="mb-1 fw-bold text-danger">⚠️ MAKTAB MA'MURIYATI E'LONI</h6>
                <small class="text-muted">Kecha</small>
            </div>
            <p class="mb-1 small font-monospace">Shanba kuni maktab hovlisida "Yashil makon" umummilliy tadbiri munosabati bilan hashari bo'lib o'tadi.</p>
        </div>
    `;
}

// 8. Ota-ona oynasidagi o'sha bola uchun chat tarixini yuklash
function renderChildChatHistory() {
    const chatLog = document.getElementById("parentDashboardChatLog");
    if (!chatLog) return;
    chatLog.innerHTML = "";

    if (!currentSelectedChild) return;

    // Faqat shu o'quvchiga/farzandga tegishli suhbatlarni topamiz
    const childChats = state.suhbatlar.filter(s => s.studentId === currentSelectedChild.id);

    if (childChats.length === 0) {
        chatLog.innerHTML = `<div class="text-muted text-center small py-3">Sinf rahbari bilan hali suhbat boshlanmagan.</div>`;
        return;
    }

    childChats.forEach(chat => {
        const isParent = chat.sender === 'parent';
        chatLog.innerHTML += `
            <div class="p-2 rounded border mb-1 small ${isParent ? 'bg-light border-start border-3 border-info text-end' : 'bg-white border-start border-3 border-success'}">
                <div class="text-muted" style="font-size: 10px;"><strong>${isParent ? 'Siz' : 'Ustoz'}:</strong> | ${chat.vaqt}</div>
                <div class="text-dark mt-1">${chat.matn}</div>
            </div>
        `;
    });
}

// 9. Kundalik ichidan turib xabar yuborish tugmasi
function sendParentMessageFromDashboard() {
    const textInput = document.getElementById("parentMsgToTeacherText");
    const matn = textInput.value.trim();

    if (!matn || !currentSelectedChild) {
        alert("Iltimos, xabar matnini kiriting!");
        return;
    }

    const hozir = new Date();
    const vaqt = String(hozir.getHours()).padStart(2, '0') + ":" + String(hozir.getMinutes()).padStart(2, '0');

    // Suhbatni aniq o'quvchi ID'siga biriktirib saqlaymiz
    const yangiSuhbat = {
        id: state.suhbatlar.length + 1,
        studentId: currentSelectedChild.id,
        sender: 'parent',
        matn: matn,
        vaqt: vaqt,
        sinf: currentSelectedChild.sinf
    };

    state.suhbatlar.push(yangiSuhbat);
    textInput.value = "";

    // Chat oynasini yangilaymiz
    renderChildChatHistory();
}

// ==================== OTA-ONA MUTLOQ DINAMIK LOGIKASI ====================

currentSelectedChild = null;

// 1. Ota-ona kirganda hamma mavjud sinflarni state'dan olib selectga yuklash
function initParentClassSelect() {
    const classSelect = document.getElementById("parentClassSelect");
    if (!classSelect) return;

    classSelect.innerHTML = '<option value="">-- Sinfni tanlang --</option>';

    // state.students ichidagi barcha mavjud sinflarni unikal qilib yig'ib olamiz
    const mavjudSinfSet = new Set(state.students.map(s => s.sinf));
    const mavjudSinflar = Array.from(mavjudSinfSet).sort();

    if (mavjudSinflar.length === 0) {
        classSelect.innerHTML = '<option value="">Tizimda shakllantirilgan sinf yo\'q</option>';
        return;
    }

    mavjudSinflar.forEach(sinf => {
        if (sinf) {
            classSelect.innerHTML += `<option value="${sinf}">${sinf} sinf</option>`;
        }
    });
}

// 2. Tanlangan sinfga tegishli o'quvchilarni yuklash
function loadParentStudentsByClass() {
    const classSelect = document.getElementById("parentClassSelect");
    const studentSelect = document.getElementById("parentStudentSelect");
    const viewBtn = document.getElementById("viewChildDashboardBtn");
    
    const selectedSinf = classSelect.value;
    studentSelect.innerHTML = '<option value="">-- O\'quvchini tanlang --</option>';
    
    if (!selectedSinf) {
        studentSelect.disabled = true;
        viewBtn.disabled = true;
        return;
    }

    const filteredStudents = state.students.filter(s => s.sinf === selectedSinf);

    if (filteredStudents.length === 0) {
        studentSelect.innerHTML = '<option value="">Bu sinfda hali o\'quvchi yo\'q</option>';
        studentSelect.disabled = true;
        viewBtn.disabled = true;
        return;
    }

    filteredStudents.forEach(student => {
        studentSelect.innerHTML += `<option value="${student.id}">${student.ism}</option>`;
    });

    studentSelect.disabled = false;
}

function enableChildViewBtn() {
    const studentSelect = document.getElementById("parentStudentSelect");
    const viewBtn = document.getElementById("viewChildDashboardBtn");
    viewBtn.disabled = (studentSelect.value === "");
}

// 3. Kundalikni ochish va haqiqiy ma'lumotlarni ulash
function openChildFullDashboard() {
    const studentSelect = document.getElementById("parentStudentSelect");
    const studentId = studentSelect.value;

    const studentObj = state.students.find(s => s.id === studentId);
    if (!studentObj) return;

    currentSelectedChild = studentObj;

    document.getElementById("selectedChildTitleHeader").innerText = `Farzandingiz: ${studentObj.ism} (${studentObj.sinf} sinf) - Shaxsiy Kundaligi`;

    document.getElementById("parentSelectChildView").classList.add("d-none");
    document.getElementById("childFullDashboardView").classList.remove("d-none");

    // Birinchi tabni aktiv qilamiz
    const birinchiTabTugma = document.querySelector(".parent-tab-btn");
    if (birinchiTabTugma) switchParentTab('baho', birinchiTabTugma);
}

// Tablarni almashtirish mantiqi (Bootstrap JS'siz ishlaydi)
function switchParentTab(tabName, element) {
    // Hamma tab kontentlarini yashirish
    document.querySelectorAll(".parent-tab-content").forEach(c => c.classList.add("d-none"));
    // Hamma tab tugmalaridan active klassini olib tashlash
    document.querySelectorAll(".parent-tab-btn").forEach(b => b.classList.remove("active"));

    // Tanlanganini ko'rsatish
    document.getElementById(`p-tab-${tabName}`).classList.remove("d-none");
    element.classList.add("active");

    // Ma'lumotlarni o'sha zahoti yangilash
    if (tabName === 'baho') renderChildGradesAndAttendance();
    if (tabName === 'jadval') renderChildTimetable();
    if (tabName === 'vazifa') renderChildHomeworks();
    if (tabName === 'suhbat') renderChildChatHistory();
}

function backToChildSelection() {
    document.getElementById("childFullDashboardView").classList.add("d-none");
    document.getElementById("parentSelectChildView").classList.remove("d-none");
    currentSelectedChild = null;
    initParentClassSelect(); // Ro'yxatni yangilab qo'yamiz
}

// 4. Haqiqiy dars jadvalini Direktor yaratgan bazadan olib chiqarish
function renderChildTimetable() {
    const tbody = document.getElementById("parentChildJadvalTable");
    tbody.innerHTML = "";

    if (!currentSelectedChild || !state.timetable) {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted small py-2">Dars jadvali tuzilmagan.</td></tr>`;
        return;
    }

    // state.timetable ichidan o'quvchining sinfiga mos keladigan darslarni olamiz
    const sinfJadvali = state.timetable.filter(t => t.sinf === currentSelectedChild.sinf);

    if (sinfJadvali.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted small py-2">Bu sinf uchun hali dars jadvali shakllantirilmagan.</td></tr>`;
        return;
    }

    sinfJadvali.forEach(j => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${j.kun}</strong></td>
                <td>${j.fan}</td>
                <td>${j.ustoz || 'Biriktirilmagan'}</td>
            </tr>
        `;
    });
}

// 5. Direktor kiritgan e'lonlarni va vazifalarni ko'rsatish
function renderChildHomeworks() {
    const list = document.getElementById("parentChildVazifalarList");
    list.innerHTML = "";

    if (!state.announcements || state.announcements.length === 0) {
        list.innerHTML = `<div class="text-muted text-center small py-2">Hech qanday e'lon yoki vazifa yo'q.</div>`;
        return;
    }

    // Direktor hamma sinf uchun yozgan e'lonlarni chiqaramiz
    state.announcements.forEach(a => {
        list.innerHTML += `
            <div class="list-group-item list-group-item-action border-start border-3 border-primary mb-2">
                <div class="d-flex w-100 justify-content-between">
                    <h6 class="mb-1 fw-bold text-dark"><i class="bi bi-megaphone-fill text-warning"></i> Yangi E'lon</h6>
                    <small class="text-muted">${a.vaqt || 'Hozir'}</small>
                </div>
                <p class="mb-1 small">${a.matn}</p>
            </div>
        `;
    });
}

// 6. Bola ID'siga biriktirilgan chat mantiqi
function renderChildChatHistory() {
    const chatLog = document.getElementById("parentDashboardChatLog");
    if (!chatLog) return;
    chatLog.innerHTML = "";

    if (!currentSelectedChild) return;

    const childChats = state.suhbatlar.filter(s => s.studentId === currentSelectedChild.id);

    if (childChats.length === 0) {
        chatLog.innerHTML = `<div class="text-muted text-center small py-3">Sinf rahbari bilan hali suhbat boshlanmagan.</div>`;
        return;
    }

    childChats.forEach(chat => {
        const isParent = chat.sender === 'parent';
        chatLog.innerHTML += `
            <div class="p-2 rounded border mb-1 small ${isParent ? 'bg-light border-start border-3 border-info text-end' : 'bg-white border-start border-3 border-success'}">
                <div class="text-muted" style="font-size: 10px;"><strong>${isParent ? 'Siz' : 'Ustoz'}:</strong> | ${chat.vaqt}</div>
                <div class="text-dark mt-1">${chat.matn}</div>
            </div>
        `;
    });
}

function sendParentMessageFromDashboard() {
    const textInput = document.getElementById("parentMsgToTeacherText");
    const matn = textInput.value.trim();

    if (!matn || !currentSelectedChild) return;

    const hozir = new Date();
    const vaqt = String(hozir.getHours()).padStart(2, '0') + ":" + String(hozir.getMinutes()).padStart(2, '0');

    const yangiSuhbat = {
        id: state.suhbatlar.length + 1,
        studentId: currentSelectedChild.id,
        sender: 'parent',
        matn: matn,
        vaqt: vaqt,
        sinf: currentSelectedChild.sinf
    };

    state.suhbatlar.push(yangiSuhbat);
    textInput.value = "";
    renderChildChatHistory();
}

// Namunaviy Baho generatsiyasi
function renderChildGradesAndAttendance() {
    const tbody = document.getElementById("parentChildBahoTable");
    tbody.innerHTML = "";
    const darslar = ['Ona tili', 'Dasturlash', 'Algebra', 'Ingliz tili'];
    let totalBall = 0;
    darslar.forEach((fan) => {
        const randomBaho = Math.floor(Math.random() * 2) + 4; 
        totalBall += randomBaho;
        tbody.innerHTML += `<tr><td><strong>${fan}</strong></td><td><span class="badge bg-primary fs-6">${randomBaho}</span></td><td><span class="text-success">Keldi</span></td></tr>`;
    });
    document.getElementById("childAverageBall").innerText = (totalBall / darslar.length).toFixed(1);
}