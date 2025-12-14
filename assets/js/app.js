// assets/js/app.js
// Penjelasan singkat: menangani navigasi antar "halaman" (section) dan request auth.

document.addEventListener('DOMContentLoaded', () => {
  // Halaman / section
  const pages = {
    login: document.getElementById('login-page'),
    registrasi: document.getElementById('registrasi-page'),
    lupaSandi: document.getElementById('lupa-sandi-page'),
    verifikasi: document.getElementById('verifikasi-page'),
    mainApp: document.getElementById('main-app')
  };

  // Header
  const header = document.getElementById('header');

  // Link / tombol
  const linkRegistrasi = document.getElementById('link-registrasi');
  const linkLogin = document.getElementById('link-login');
  const linkLogin2 = document.getElementById('link-login-2');
  const linkLogin3 = document.getElementById('link-login-3');
  const linkLupaSandi = document.getElementById('link-lupa-sandi');
  const kirimUlangLink = document.getElementById('kirim-ulang');

  // Forms
  const formLogin = document.getElementById('form-login');
  const formRegister = document.getElementById('form-registrasi');
  const formLupaSandi = document.getElementById('form-lupa-sandi');
  const formVerifikasi = document.getElementById('form-verifikasi');
  const registrasiEmailInput = document.getElementById('registrasi-email');

  // User type buttons
  const btnMahasiswa = document.getElementById('btn-mahasiswa');
  const btnDosen = document.getElementById('btn-dosen');
  let currentRole = 'mahasiswa';

  // Helper: sembunyikan semua auth pages
  function hideAllAuth() {
    for (const k of ['login', 'registrasi', 'lupaSandi', 'verifikasi']) {
      pages[k].classList.add('hidden');
    }
  }

  // Tampilkan halaman tertentu
  function showPage(name) {
    hideAllAuth();
    if (name === 'main') {
      pages.mainApp.classList.remove('hidden');
      header.classList.remove('hidden');
      return;
    }

    pages.mainApp.classList.add('hidden');
    header.classList.add('hidden');

    if (pages[name]) pages[name].classList.remove('hidden');
  }

  // Inisialisasi: tampilkan login
  showPage('login');

  // Toggle role
  function setRole(role) {
    currentRole = role;
    const labelLoginId = document.getElementById('label-login-id');
    const labelRegistrasiId = document.getElementById('label-registrasi-id');
    const labelValidasiId = document.getElementById('label-validasi-id');
    const registrasiTitle = document.getElementById('registrasi-title');

    if (role === 'mahasiswa') {
      btnMahasiswa.classList.add('active');
      btnDosen.classList.remove('active');
      labelLoginId.textContent = 'NPM';
      labelRegistrasiId.textContent = 'NPM';
      labelValidasiId.textContent = 'NPM';
      registrasiTitle.textContent = 'Buat Akun Mahasiswa';
    } else {
      btnMahasiswa.classList.remove('active');
      btnDosen.classList.add('active');
      labelLoginId.textContent = 'NIDN';
      labelRegistrasiId.textContent = 'NIDN';
      labelValidasiId.textContent = 'NIDN';
      registrasiTitle.textContent = 'Buat Akun Dosen';
    }
  }

  btnMahasiswa?.addEventListener('click', () => setRole('mahasiswa'));
  btnDosen?.addEventListener('click', () => setRole('dosen'));

  // Link handlers
  linkRegistrasi?.addEventListener('click', (e) => { e.preventDefault(); showPage('registrasi'); });
  linkLogin?.addEventListener('click', (e) => { e.preventDefault(); showPage('login'); });
  linkLogin2?.addEventListener('click', (e) => { e.preventDefault(); showPage('login'); });
  linkLogin3?.addEventListener('click', (e) => { e.preventDefault(); showPage('login'); });
  linkLupaSandi?.addEventListener('click', (e) => { e.preventDefault(); showPage('lupaSandi'); });

  // Simple helper to show field error
  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg || '';
  }

  function clearLoginErrors() {
    showError('error-login-nama', '');
    showError('error-login-id', '');
    showError('error-login-sandi', '');
  }

  function clearRegisterErrors() {
    showError('error-registrasi-nama', '');
    showError('error-registrasi-id', '');
    showError('error-registrasi-email', '');
    showError('error-registrasi-sandi', '');
    showError('error-registrasi-konfirmasi-sandi', '');
  }

  // Debounce helper
  function debounce(fn, delay = 350) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  }

  let emailExists = false;
  async function checkEmailExists(email) {
    if (!email) return;
    try {
      const res = await fetch(`api/auth.php?action=check-email`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) throw data;
      emailExists = !!data.exists;
      if (emailExists) showError('error-registrasi-email', 'Email sudah terdaftar');
      else showError('error-registrasi-email', '');
    } catch (err) {
      // ignore transient check errors, but clear flag
      emailExists = false;
    }
  }

  registrasiEmailInput?.addEventListener('input', debounce((e) => {
    const v = e.target.value.trim();
    if (v && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) checkEmailExists(v);
  }, 400));

  // Login submit
  formLogin?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearLoginErrors();

    const nama = document.getElementById('login-nama').value.trim();
    const id = document.getElementById('login-id').value.trim();
    const sandi = document.getElementById('login-sandi').value;

    let hasError = false;
    if (!nama) { showError('error-login-nama', 'Nama wajib diisi'); hasError = true; }
    if (!id) { showError('error-login-id', 'ID wajib diisi'); hasError = true; }
    if (!sandi) { showError('error-login-sandi', 'Sandi wajib diisi'); hasError = true; }
    if (hasError) return;

    const loginBtnText = document.getElementById('login-text');
    const loginSpinner = document.getElementById('login-spinner');
    loginBtnText.textContent = 'Memproses...'; loginSpinner.classList.remove('hidden');

    try {
      const res = await fetch(`api/auth.php?action=login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, id, sandi, role: currentRole })
      });
      const data = await res.json();
      if (!res.ok) throw data;

      // sukses: simpan token dan tampilkan main app
      if (data.token) {
        localStorage.setItem('auth_token', data.token);
        // tampilkan konten utama
        showPage('main');
        // optionally load user info into header/navigation
      } else {
        alert('Login berhasil (tanpa token)');
        showPage('main');
      }
    } catch (err) {
      const msg = err?.error || err?.message || 'Login gagal';
      alert(msg);
    } finally {
      loginBtnText.textContent = 'Login'; loginSpinner.classList.add('hidden');
    }
  });

  // Register submit
  formRegister?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearRegisterErrors();

    const nama = document.getElementById('registrasi-nama').value.trim();
    const id = document.getElementById('registrasi-id').value.trim();
    const email = document.getElementById('registrasi-email').value.trim();
    const sandi = document.getElementById('registrasi-sandi').value;
    const konfirm = document.getElementById('registrasi-konfirmasi-sandi').value;

    let hasError = false;
    if (!nama) { showError('error-registrasi-nama', 'Nama wajib diisi'); hasError = true; }
    if (!id) { showError('error-registrasi-id', 'ID wajib diisi'); hasError = true; }
    if (!email) { showError('error-registrasi-email', 'Email wajib diisi'); hasError = true; }
    if (email && emailExists) { showError('error-registrasi-email', 'Email sudah terdaftar'); hasError = true; }
    if (!sandi) { showError('error-registrasi-sandi', 'Sandi wajib diisi'); hasError = true; }
    if (sandi !== konfirm) { showError('error-registrasi-konfirmasi-sandi', 'Konfirmasi sandi tidak cocok'); hasError = true; }
    if (hasError) return;

    const registerText = document.getElementById('register-text');
    const registerSpinner = document.getElementById('register-spinner');
    registerText.textContent = 'Memproses...'; registerSpinner.classList.remove('hidden');

    try {
      const res = await fetch(`api/auth.php?action=register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, id, email, sandi, role: currentRole })
      });
      const data = await res.json();
      if (!res.ok) throw data;

      alert(data.message || 'Registrasi berhasil. Silakan login.');
      // kembali ke halaman login
      showPage('login');
    } catch (err) {
      const msg = err?.error || err?.message || 'Registrasi gagal';
      alert(msg);
    } finally {
      registerText.textContent = 'Daftar'; registerSpinner.classList.add('hidden');
    }
  });

  // Lupa sandi (request) submit
  formLupaSandi?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('error-lupa-sandi-email', '');

    const email = document.getElementById('lupa-sandi-email').value.trim();
    if (!email) { showError('error-lupa-sandi-email', 'Email wajib diisi'); return; }

    const resetText = document.getElementById('reset-text');
    const resetSpinner = document.getElementById('reset-spinner');
    resetText.textContent = 'Mengirim...'; resetSpinner.classList.remove('hidden');

    try {
      const res = await fetch(`api/reset_password.php?action=request`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, userType: currentRole })
      });
      const data = await res.json();
      if (!res.ok) throw data;

      // Untuk dev, server mengembalikan code — tampilkan dan pindah ke halaman verifikasi
      alert(data.message + (data.code ? ('\nKode: ' + data.code) : ''));
      // isi email tersembunyi untuk verifikasi
      formVerifikasi.querySelector('input[name="verif-email"]')?.remove?.();
      const hidden = document.createElement('input'); hidden.type = 'hidden'; hidden.name = 'verif-email'; hidden.value = email;
      formVerifikasi.appendChild(hidden);
      // reset input kode
      document.querySelectorAll('.verification-digit').forEach(i => i.value = '');
      showPage('verifikasi');
      // fokus input pertama
      document.querySelector('.verification-digit')?.focus();
    } catch (err) {
      const msg = err?.error || err?.message || 'Gagal mengirim kode';
      alert(msg);
    } finally {
      resetText.textContent = 'Kirim Kode Reset'; resetSpinner.classList.add('hidden');
    }
  });

  // Verifikasi: bantu pengisian kode dan submit
  const verifDigits = Array.from(document.querySelectorAll('.verification-digit'));
  verifDigits.forEach((input, idx) => {
    input.addEventListener('input', (e) => {
      const v = e.target.value.replace(/[^0-9]/g, ''); e.target.value = v;
      if (v && idx < verifDigits.length - 1) verifDigits[idx + 1].focus();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !e.target.value && idx > 0) {
        verifDigits[idx - 1].focus();
      }
    });
  });

  formVerifikasi?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('error-verifikasi-sandi-baru', ''); showError('error-verifikasi-konfirmasi-sandi', '');

    const emailHidden = formVerifikasi.querySelector('input[name="verif-email"]');
    const email = emailHidden ? emailHidden.value : document.getElementById('lupa-sandi-email').value.trim();
    const code = verifDigits.map(i => i.value).join('');
    const sandiBaru = document.getElementById('verifikasi-sandi-baru').value;
    const konfirm = document.getElementById('verifikasi-konfirmasi-sandi').value;

    let hasError = false;
    if (!code || code.length !== verifDigits.length) { alert('Masukkan kode verifikasi lengkap'); hasError = true; }
    if (!sandiBaru) { showError('error-verifikasi-sandi-baru', 'Sandi wajib diisi'); hasError = true; }
    if (sandiBaru !== konfirm) { showError('error-verifikasi-konfirmasi-sandi', 'Konfirmasi sandi tidak cocok'); hasError = true; }
    if (hasError) return;

    const verifyText = document.getElementById('verify-text');
    const verifySpinner = document.getElementById('verify-spinner');
    verifyText.textContent = 'Memproses...'; verifySpinner.classList.remove('hidden');

    try {
      const res = await fetch(`api/reset_password.php?action=verify`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, code, password: sandiBaru })
      });
      const data = await res.json();
      if (!res.ok) throw data;

      alert(data.message || 'Sandi diubah. Silakan login.');
      showPage('login');
    } catch (err) {
      const msg = err?.error || err?.message || 'Gagal verifikasi';
      alert(msg);
    } finally {
      verifyText.textContent = 'Verifikasi'; verifySpinner.classList.add('hidden');
    }
  });

  // Kirim ulang kode
  kirimUlangLink?.addEventListener('click', async (e) => {
    e.preventDefault();
    const emailHidden = formVerifikasi.querySelector('input[name="verif-email"]');
    const email = emailHidden ? emailHidden.value : document.getElementById('lupa-sandi-email').value.trim();
    if (!email) { alert('Email tidak ditemukan untuk dikirim ulang'); return; }
    try {
      const res = await fetch(`api/reset_password.php?action=request`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, userType: currentRole }) });
      const data = await res.json(); if (!res.ok) throw data;
      alert('Kode terkirim ulang. ' + (data.code ? ('Kode: ' + data.code) : ''));
      document.querySelectorAll('.verification-digit').forEach(i => i.value = ''); document.querySelector('.verification-digit')?.focus();
    } catch (err) { alert(err?.error || 'Gagal kirim ulang'); }
  });

  // Jika sudah login (token ada), tampilkan app
  const token = localStorage.getItem('auth_token');
  if (token) {
    showPage('main');
  }

});
