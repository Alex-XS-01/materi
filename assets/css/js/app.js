// ===============================
// KONFIGURASI API
// ===============================
// Sesuaikan dengan lokasi folder api/
const API_BASE = 'http://localhost/si-materi-kuliah/api'; // contoh: http://localhost/si-materi-kuliah/api

// ===============================
// STATE & DOM
// ===============================
let currentUser = null;
let userType = 'mahasiswa';
let rememberMe = false;

const loginPage      = document.getElementById('login-page');
const registrasiPage = document.getElementById('registrasi-page');
const lupaSandiPage  = document.getElementById('lupa-sandi-page');
const verifikasiPage = document.getElementById('verifikasi-page');
const mainApp        = document.getElementById('main-app');
const header         = document.getElementById('header');
const navTambah      = document.getElementById('nav-tambah');
const navDashboard   = document.getElementById('nav-dashboard');
const semesterGrid   = document.getElementById('semester-grid');

// Modal
const modalMateri         = document.getElementById('modal-materi');
const modalBackdrop       = modalMateri.querySelector('.modal-backdrop');
const modalCloseBtn       = document.getElementById('modal-close-btn');
const modalCloseFooter    = document.getElementById('modal-close-footer');
const modalMateriTitle    = document.getElementById('modal-materi-title');
const modalMateriSubtitle = document.getElementById('modal-materi-subtitle');
const modalMateriList     = document.getElementById('modal-materi-list');

// Forms
const formLogin       = document.getElementById('form-login');
const formRegistrasi  = document.getElementById('form-registrasi');
const formLupaSandi   = document.getElementById('form-lupa-sandi');
const formVerifikasi  = document.getElementById('form-verifikasi');

// ===============================
// UTIL: ALERT, ERROR, LOADING
// ===============================
function showAlert(message, type = 'info') {
	const existingAlert = document.querySelector('.alert');
	if (existingAlert) existingAlert.remove();

	const alert = document.createElement('div');
	alert.className = `alert alert-${type}`;
	let icon = 'info-circle';
	if (type === 'success') icon = 'check-circle';
	if (type === 'danger')  icon = 'exclamation-circle';
	if (type === 'warning') icon = 'exclamation-triangle';

	alert.innerHTML = `<i class="fas fa-${icon}"></i> ${message}`;

	const currentPage =
		document.querySelector('.auth-page:not(.hidden)') ||
		document.querySelector('#main-app:not(.hidden)');

	if (currentPage) {
		currentPage.insertBefore(alert, currentPage.firstChild);
		setTimeout(() => {
			if (alert.parentNode) alert.remove();
		}, 5000);
	}
}

function showError(inputId, message) {
	const input = document.getElementById(inputId);
	const errorElement = document.getElementById(`error-${inputId}`);
	if (!input || !errorElement) return;
	input.classList.add('input-error');
	errorElement.textContent = message;
}

function clearError(inputId) {
	const input = document.getElementById(inputId);
	const errorElement = document.getElementById(`error-${inputId}`);
	if (!input || !errorElement) return;
	input.classList.remove('input-error');
	errorElement.textContent = '';
}

function clearFormErrors(formType) {
	const inputs = document.querySelectorAll(`#form-${formType} input`);
	inputs.forEach(input => clearError(input.id));
}

function toggleLoading(type, isLoading) {
	const textEl = {
		login:    document.getElementById('login-text'),
		register: document.getElementById('register-text'),
		reset:    document.getElementById('reset-text'),
		verify:   document.getElementById('verify-text')
	}[type];

	const spinnerEl = {
		login:    document.getElementById('login-spinner'),
		register: document.getElementById('register-spinner'),
		reset:    document.getElementById('reset-spinner'),
		verify:   document.getElementById('verify-spinner')
	}[type];

	if (!textEl || !spinnerEl) return;

	if (isLoading) {
		textEl.classList.add('hidden');
		spinnerEl.classList.remove('hidden');
	} else {
		textEl.classList.remove('hidden');
		spinnerEl.classList.add('hidden');
	}
}

// ===============================
// VALIDASI
// ===============================
function validateNama(nama) {
	const regex = /^[A-Za-z\s.,]{2,50}$/;
	return regex.test(nama);
}
function validateNPM(npm) {
	const regex = /^[0-9]{10,15}$/;
	return regex.test(npm);
}
function validateNIDN(nidn) {
	const regex = /^[0-9]{10}$/;
	return regex.test(nidn);
}
function validateEmail(email) {
	const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return regex.test(email);
}
function validateSandi(sandi) {
	return sandi.length >= 8;
}

function validateLoginInput(nama, id, sandi) {
	let isValid = true;

	if (!validateNama(nama)) {
		showError('login-nama', 'Nama harus terdiri dari huruf (2-50 karakter)');
		isValid = false;
	} else clearError('login-nama');

	if (userType === 'mahasiswa') {
		if (!validateNPM(id)) {
			showError('login-id', 'NPM harus 10-15 digit angka');
			isValid = false;
		} else clearError('login-id');
	} else {
		if (!validateNIDN(id)) {
			showError('login-id', 'NIDN harus 10 digit angka');
			isValid = false;
		} else clearError('login-id');
	}

	if (!validateSandi(sandi)) {
		showError('login-sandi', 'Sandi minimal 8 karakter');
		isValid = false;
	} else clearError('login-sandi');

	return isValid;
}

function validateRegistrasiInput(nama, id, email, sandi, konfirmasiSandi) {
	let isValid = true;

	if (!validateNama(nama)) {
		showError('registrasi-nama', 'Nama harus terdiri dari huruf (2-50 karakter)');
		isValid = false;
	}

	if (userType === 'mahasiswa') {
		if (!validateNPM(id)) {
			showError('registrasi-id', 'NPM harus 10-15 digit angka');
			isValid = false;
		}
	} else {
		if (!validateNIDN(id)) {
			showError('registrasi-id', 'NIDN harus 10 digit angka');
			isValid = false;
		}
	}

	if (!validateEmail(email)) {
		showError('registrasi-email', 'Format email tidak valid');
		isValid = false;
	}

	if (!validateSandi(sandi)) {
		showError('registrasi-sandi', 'Sandi minimal 8 karakter');
		isValid = false;
	}

	if (sandi !== konfirmasiSandi) {
		showError('registrasi-konfirmasi-sandi', 'Konfirmasi sandi tidak sesuai');
		isValid = false;
	}

	return isValid;
}

// ===============================
// HALAMAN & SECTION
// ===============================
function showPage(page) {
	loginPage.classList.add('hidden');
	registrasiPage.classList.add('hidden');
	lupaSandiPage.classList.add('hidden');
	verifikasiPage.classList.add('hidden');
	mainApp.classList.add('hidden');
	header.classList.add('hidden');

	if (page === 'login') {
		loginPage.classList.remove('hidden');
		formLogin.reset();
		clearFormErrors('login');
	} else if (page === 'registrasi') {
		registrasiPage.classList.remove('hidden');
		const title = userType === 'mahasiswa' ? 'Buat Akun Mahasiswa' : 'Buat Akun Dosen';
		document.getElementById('registrasi-title').textContent = title;
		formRegistrasi.reset();
		clearFormErrors('registrasi');
	} else if (page === 'lupa-sandi') {
		lupaSandiPage.classList.remove('hidden');
		formLupaSandi.reset();
		clearFormErrors('lupa-sandi');
	} else if (page === 'verifikasi') {
		verifikasiPage.classList.remove('hidden');
		formVerifikasi.reset();
		document.querySelectorAll('.verification-digit').forEach(i => i.value = '');
		clearFormErrors('verifikasi');
	} else if (page === 'main') {
		mainApp.classList.remove('hidden');
		header.classList.remove('hidden');
	}
}

function showSection(section) {
	document.querySelectorAll('#main-app > section').forEach(s => s.classList.add('hidden'));
	const el = document.getElementById(section);
	if (el) el.classList.remove('hidden');
}

// ===============================
// MODAL MATERI
// ===============================
function openModalMateri(semester, mataKuliahList) {
	modalMateriTitle.textContent = `Materi Semester ${semester}`;
	modalMateriSubtitle.textContent = `Daftar mata kuliah, bab, dan subbab materi untuk Semester ${semester}`;
	modalMateriList.innerHTML = '';

	if (!mataKuliahList || mataKuliahList.length === 0) {
		modalMateriList.innerHTML = `<p style="color: var(--gray);">Belum ada mata kuliah terdaftar untuk semester ini.</p>`;
	} else {
		mataKuliahList.forEach(mk => {
			const card = document.createElement('div');
			card.className = 'materi-card';

			const babHtml = (mk.bab && mk.bab.length)
				? mk.bab.map(bab => {
					const subHtml = (bab.subbab && bab.subbab.length)
						? bab.subbab.map(sub => `
							<li class="materi-subbab-item">
								<div class="materi-subbab-title">
									<i class="fas fa-file-alt"></i>
									<span>${sub.judul || 'Subbab'}</span>
								</div>
								${sub.file_materi || sub.link_materi ? `
									<a href="${sub.file_materi || sub.link_materi}"
									   target="_blank"
									   class="materi-link">
										<i class="fas fa-file-pdf"></i> Buka Materi
									</a>
								` : ''}
							</li>
						`).join('')
						: '<li class="materi-subbab-empty">Belum ada subbab.</li>';

					return `
						<div class="materi-bab">
							<div class="materi-bab-header">
								<span class="materi-bab-badge">Bab</span>
								<h4>${bab.judul || 'Bab Tanpa Judul'}</h4>
							</div>
							${bab.deskripsi ? `<p class="materi-bab-desc">${bab.deskripsi}</p>` : ''}
							<ul class="materi-subbab-list">
								${subHtml}
							</ul>
						</div>
					`;
				}).join('')
				: '<p class="materi-bab-empty">Belum ada bab materi.</p>';

			card.innerHTML = `
				<div class="materi-card-header">
					<div>
						<div class="materi-card-title">${mk.nama_mk || 'Mata Kuliah'}</div>
						<div class="materi-card-info">
							Kode: ${mk.kode_mk || '-'} • Dosen: ${mk.nama_dosen || '-'}
						</div>
					</div>
				</div>
				${mk.deskripsi ? `<p class="materi-card-desc">${mk.deskripsi}</p>` : ''}
				<div class="materi-bab-container">
					${babHtml}
				</div>
			`;

			modalMateriList.appendChild(card);
		});
	}

	modalMateri.classList.remove('hidden');
	document.body.style.overflow = 'hidden';
}

function closeModalMateri() {
	modalMateri.classList.add('hidden');
	document.body.style.overflow = '';
}

// ===============================
// AUTH: LOGIN / REGISTER / RESET
// ===============================
async function handleLogin() {
	const nama  = document.getElementById('login-nama').value.trim();
	const id    = document.getElementById('login-id').value.trim();
	const sandi = document.getElementById('login-sandi').value;

	if (!validateLoginInput(nama, id, sandi)) return;

	toggleLoading('login', true);

	try {
		const res = await fetch(`${API_BASE}/auth.php?action=login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				nama,
				id,
				sandi,
				role: userType
			})
		});

		const data = await res.json();

		if (!res.ok || data.error) {
			showAlert(data.error || 'Login gagal', 'danger');
		} else {
			const token = data.token;
			if (rememberMe) {
				localStorage.setItem('authToken', token);
			} else {
				sessionStorage.setItem('authToken', token);
			}
			currentUser = data.user || null;
			showMainApp();
			showAlert(data.message || 'Login berhasil!', 'success');
		}
	} catch (err) {
		console.error(err);
		showAlert('Terjadi kesalahan koneksi ke server', 'danger');
	} finally {
		toggleLoading('login', false);
	}
}

async function handleRegistrasi() {
	const nama            = document.getElementById('registrasi-nama').value.trim();
	const id              = document.getElementById('registrasi-id').value.trim();
	const email           = document.getElementById('registrasi-email').value.trim();
	const sandi           = document.getElementById('registrasi-sandi').value;
	const konfirmasiSandi = document.getElementById('registrasi-konfirmasi-sandi').value;

	if (!validateRegistrasiInput(nama, id, email, sandi, konfirmasiSandi)) return;

	toggleLoading('register', true);

	try {
		const res = await fetch(`${API_BASE}/auth.php?action=register`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				nama,
				id,
				email,
				sandi,
				role: userType
			})
		});

		const data = await res.json();
		if (!res.ok || data.error) {
			showAlert(data.error || 'Registrasi gagal', 'danger');
		} else {
			showAlert(data.message || 'Registrasi berhasil, silakan login', 'success');
			showPage('login');
		}
	} catch (err) {
		console.error(err);
		showAlert('Terjadi kesalahan koneksi ke server', 'danger');
	} finally {
		toggleLoading('register', false);
	}
}

async function handleLupaSandi() {
	const email = document.getElementById('lupa-sandi-email').value.trim();
	if (!validateEmail(email)) {
		showError('lupa-sandi-email', 'Format email tidak valid');
		return;
	}

	toggleLoading('reset', true);

	try {
		const res = await fetch(`${API_BASE}/reset_password.php?action=request`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				email,
				userType: userType
			})
		});

		const data = await res.json();
		if (!res.ok || data.error) {
			showAlert(data.error || 'Gagal membuat kode reset', 'danger');
		} else {
			console.log('Kode reset (dev):', data.code);
			sessionStorage.setItem('resetEmail', email);
			showAlert(data.message || 'Kode reset dikirim ke email Anda.', 'success');
			showPage('verifikasi');
		}
	} catch (err) {
		console.error(err);
		showAlert('Terjadi kesalahan koneksi ke server', 'danger');
	} finally {
		toggleLoading('reset', false);
	}
}

async function handleVerifikasi() {
	const verificationDigits = document.querySelectorAll('.verification-digit');
	const kode = Array.from(verificationDigits).map(i => i.value).join('');
	const sandiBaru       = document.getElementById('verifikasi-sandi-baru').value;
	const konfirmasiSandi = document.getElementById('verifikasi-konfirmasi-sandi').value;
	const email           = sessionStorage.getItem('resetEmail');

	if (kode.length !== 6) {
		showAlert('Masukkan kode verifikasi 6 digit dengan lengkap.', 'danger');
		return;
	}
	if (!validateSandi(sandiBaru)) {
		showError('verifikasi-sandi-baru', 'Sandi minimal 8 karakter');
		return;
	}
	if (sandiBaru !== konfirmasiSandi) {
		showError('verifikasi-konfirmasi-sandi', 'Konfirmasi sandi tidak sesuai');
		return;
	}

	toggleLoading('verify', true);

	try {
		const res = await fetch(`${API_BASE}/reset_password.php?action=verify`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				email,
				code: kode,
				password: sandiBaru
			})
		});

		const data = await res.json();
		if (!res.ok || data.error) {
			showAlert(data.error || 'Kode verifikasi tidak valid atau sudah kadaluarsa.', 'danger');
		} else {
			showAlert(data.message || 'Sandi berhasil direset, silakan login kembali', 'success');
			showPage('login');
		}
	} catch (err) {
		console.error(err);
		showAlert('Terjadi kesalahan koneksi ke server', 'danger');
	} finally {
		toggleLoading('verify', false);
	}
}

async function handleKirimUlang() {
	const email = sessionStorage.getItem('resetEmail');
	if (!email) {
		showAlert('Email tidak ditemukan. Silakan ulangi proses lupa sandi.', 'danger');
		return;
	}

	try {
		const res = await fetch(`${API_BASE}/reset_password.php?action=request`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				email,
				userType: userType
			})
		});
		const data = await res.json();
		if (!res.ok || data.error) {
			showAlert(data.error || 'Gagal mengirim ulang kode', 'danger');
		} else {
			console.log('Kode reset baru (dev):', data.code);
			showAlert(data.message || 'Kode verifikasi baru telah dikirim.', 'success');
		}
	} catch (err) {
		console.error(err);
		showAlert('Terjadi kesalahan koneksi ke server', 'danger');
	}
}

async function handleLogout() {
	const token =
		localStorage.getItem('authToken') ||
		sessionStorage.getItem('authToken');

	if (token) {
		try {
			await fetch(`${API_BASE}/auth.php?action=logout`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ token })
			});
		} catch (err) {
			console.error('Gagal logout di server:', err);
		}
	}

	localStorage.removeItem('authToken');
	sessionStorage.removeItem('authToken');
	currentUser = null;
	userType = 'mahasiswa';
	showPage('login');
	showAlert('Anda telah logout.', 'success');
}

// ===============================
// MATERI: FETCH DARI API
// ===============================
async function loadMateriSemester(sem) {
	try {
		const token =
			localStorage.getItem('authToken') ||
			sessionStorage.getItem('authToken') || '';

		const res = await fetch(`${API_BASE}/materi.php?semester=${sem}`, {
			method: 'GET',
			headers: {
				'Authorization': token ? `Bearer ${token}` : ''
			}
		});
		const data = await res.json();

		if (!res.ok || data.error) {
			showAlert(data.error || 'Gagal memuat materi', 'danger');
			return;
		}

		openModalMateri(sem, data.mata_kuliah || []);
	} catch (err) {
		console.error(err);
		showAlert('Terjadi kesalahan koneksi ke server', 'danger');
	}
}

// ===============================
// GRID SEMESTER
// ===============================
function renderSemesterGrid() {
	semesterGrid.innerHTML = '';
	for (let i = 1; i <= 8; i++) {
		const card = document.createElement('div');
		card.className = 'semester-card';
		card.dataset.semester = i;
		card.innerHTML = `
			<div class="semester-number">${i}</div>
			<h3>Semester ${i}</h3>
			<p>Materi kuliah tersedia</p>
			<button class="btn" data-semester="${i}">Lihat Materi</button>
		`;
		semesterGrid.appendChild(card);
	}
}

// ===============================
// EVENT LISTENERS
// ===============================
function setupEventListeners() {
	// tipe user
	document.getElementById('btn-mahasiswa').addEventListener('click', () => {
		userType = 'mahasiswa';
		document.getElementById('btn-mahasiswa').classList.add('active');
		document.getElementById('btn-dosen').classList.remove('active');
		document.getElementById('label-login-id').textContent      = 'NPM';
		document.getElementById('label-registrasi-id').textContent = 'NPM';
		document.getElementById('label-validasi-id').textContent   = 'NPM';
		clearFormErrors('login');
	});

	document.getElementById('btn-dosen').addEventListener('click', () => {
		userType = 'dosen';
		document.getElementById('btn-dosen').classList.add('active');
		document.getElementById('btn-mahasiswa').classList.remove('active');
		document.getElementById('label-login-id').textContent      = 'NIDN';
		document.getElementById('label-registrasi-id').textContent = 'NIDN';
		document.getElementById('label-validasi-id').textContent   = 'NIDN';
		clearFormErrors('login');
	});

	document.getElementById('remember-me').addEventListener('change', e => {
		rememberMe = e.target.checked;
	});

	// form submit
	formLogin.addEventListener('submit', e => {
		e.preventDefault();
		handleLogin();
	});
	formRegistrasi.addEventListener('submit', e => {
		e.preventDefault();
		handleRegistrasi();
	});
	formLupaSandi.addEventListener('submit', e => {
		e.preventDefault();
		handleLupaSandi();
	});
	formVerifikasi.addEventListener('submit', e => {
		e.preventDefault();
		handleVerifikasi();
	});

	// real-time validasi registrasi (opsional, seperti sebelumnya)
	document.getElementById('registrasi-nama').addEventListener('blur', () => {
		const nama = document.getElementById('registrasi-nama').value.trim();
		if (!validateNama(nama)) {
			showError('registrasi-nama', 'Nama harus terdiri dari huruf (2-50 karakter)');
		} else clearError('registrasi-nama');
	});

	document.getElementById('registrasi-id').addEventListener('blur', () => {
		const id = document.getElementById('registrasi-id').value.trim();
		let ok = userType === 'mahasiswa' ? validateNPM(id) : validateNIDN(id);
		if (!ok) {
			showError('registrasi-id', userType === 'mahasiswa'
				? 'NPM harus 10-15 digit angka'
				: 'NIDN harus 10 digit angka'
			);
		} else clearError('registrasi-id');
	});

	document.getElementById('registrasi-email').addEventListener('blur', () => {
		const email = document.getElementById('registrasi-email').value.trim();
		if (!validateEmail(email)) {
			showError('registrasi-email', 'Format email tidak valid');
		} else clearError('registrasi-email');
	});

	document.getElementById('registrasi-sandi').addEventListener('blur', () => {
		const sandi = document.getElementById('registrasi-sandi').value;
		if (!validateSandi(sandi)) {
			showError('registrasi-sandi', 'Sandi minimal 8 karakter');
		} else clearError('registrasi-sandi');
	});

	document.getElementById('registrasi-konfirmasi-sandi').addEventListener('blur', () => {
		const sandi = document.getElementById('registrasi-sandi').value;
		const konf  = document.getElementById('registrasi-konfirmasi-sandi').value;
		if (sandi !== konf) {
			showError('registrasi-konfirmasi-sandi', 'Konfirmasi sandi tidak sesuai');
		} else clearError('registrasi-konfirmasi-sandi');
	});

	// verifikasi digit input
	const verificationDigits = document.querySelectorAll('.verification-digit');
	verificationDigits.forEach((digit, index) => {
		digit.addEventListener('input', e => {
			if (e.target.value.length === 1 && index < verificationDigits.length - 1) {
				verificationDigits[index + 1].focus();
			}
		});
		digit.addEventListener('keydown', e => {
			if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
				verificationDigits[index - 1].focus();
			}
		});
	});

	// nav auth links
	document.getElementById('link-registrasi').addEventListener('click', e => {
		e.preventDefault();
		showPage('registrasi');
	});
	document.getElementById('link-lupa-sandi').addEventListener('click', e => {
		e.preventDefault();
		showPage('lupa-sandi');
	});
	document.getElementById('link-login').addEventListener('click', e => {
		e.preventDefault();
		showPage('login');
	});
	document.getElementById('link-login-2').addEventListener('click', e => {
		e.preventDefault();
		showPage('login');
	});
	document.getElementById('link-login-3').addEventListener('click', e => {
		e.preventDefault();
		showPage('login');
	});

	// nav utama
	document.getElementById('nav-beranda').addEventListener('click', () => {
		showSection('home');
	});
	document.getElementById('nav-semester').addEventListener('click', () => {
		showSection('semester-section');
	});
	document.getElementById('nav-logout').addEventListener('click', () => {
		handleLogout();
	});

	// klik semester card
	semesterGrid.addEventListener('click', e => {
		const btn = e.target.closest('button[data-semester]');
		if (!btn) return;
		const sem = btn.dataset.semester;
		loadMateriSemester(sem);
	});

	// modal
	modalCloseBtn.addEventListener('click', closeModalMateri);
	modalCloseFooter.addEventListener('click', closeModalMateri);
	modalBackdrop.addEventListener('click', closeModalMateri);
}

// ===============================
// MAIN INIT
// ===============================
function showMainApp() {
	showPage('main');
	if (userType === 'dosen') {
		navTambah.classList.remove('hidden');
		navDashboard.classList.remove('hidden');
	} else {
		navTambah.classList.add('hidden');
		navDashboard.classList.add('hidden');
	}
	showSection('home');
}

function initApp() {
	renderSemesterGrid();
	setupEventListeners();
	showPage('login');
}

document.addEventListener('DOMContentLoaded', initApp);