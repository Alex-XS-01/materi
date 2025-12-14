<?php
// Kalau suatu saat mau cek sesi di PHP, bisa dilakukan di sini.
// Untuk sekarang tidak perlu apa-apa.
?>
<!DOCTYPE html>
<html lang="id">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Sistem Materi Kuliah - Universitas</title>

	<!-- CSS utama -->
	<link rel="stylesheet" href="assets/css/style.css">
	<!-- Font Awesome -->
	<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
	<!-- Header -->
	<header id="header" class="hidden">
		<div class="container header-content">
			<div class="logo">
				<i class="fas fa-book-open"></i>
				Sistem Materi Kuliah
			</div>
			<nav>
				<ul>
					<li><a href="#" id="nav-beranda">Beranda</a></li>
					<li><a href="#" id="nav-semester">Semester</a></li>
					<li><a href="#" id="nav-tambah" class="hidden">Tambah Materi</a></li>
					<li><a href="#" id="nav-dashboard" class="hidden">Dashboard Dosen</a></li>
					<li><a href="#" id="nav-logout">Logout</a></li>
				</ul>
			</nav>
		</div>
	</header>

	<!-- Login Page -->
	<section id="login-page" class="auth-page">
		<div class="auth-container">
			<h2>Login ke Sistem</h2>
			<div class="user-type-selector">
				<button id="btn-mahasiswa" class="active">Mahasiswa</button>
				<button id="btn-dosen">Dosen</button>
			</div>
			<form id="form-login">
				<div class="form-group">
					<label for="login-nama">Nama</label>
					<div class="input-icon">
						<i class="fas fa-user"></i>
						<input type="text" id="login-nama" required>
					</div>
					<span class="error-message" id="error-login-nama"></span>
				</div>

				<div class="form-group">
					<label for="login-id" id="label-login-id">NPM</label>
					<div class="input-icon">
						<i class="fas fa-id-card"></i>
						<input type="text" id="login-id" required>
					</div>
					<span class="error-message" id="error-login-id"></span>
				</div>

				<div class="form-group">
					<label for="login-sandi">Sandi</label>
					<div class="input-icon">
						<i class="fas fa-lock"></i>
						<input type="password" id="login-sandi" required>
					</div>
					<span class="error-message" id="error-login-sandi"></span>
				</div>

				<div class="remember-me">
					<input type="checkbox" id="remember-me">
					<label for="remember-me">Ingat saya</label>
				</div>

				<button type="submit" class="btn" style="width: 100%;">
					<span id="login-text">Login</span>
					<span id="login-spinner" class="spinner hidden"></span>
				</button>

				<div class="auth-links">
					<a href="#" id="link-registrasi">Buat Akun Baru</a> |
					<a href="#" id="link-lupa-sandi">Lupa Sandi?</a>
				</div>
			</form>
		</div>
	</section>

	<!-- Registrasi Page -->
	<section id="registrasi-page" class="auth-page hidden">
		<div class="auth-container">
			<h2 id="registrasi-title">Buat Akun Baru</h2>

			<div class="database-validation">
				<h4><i class="fas fa-database"></i> Validasi Database</h4>
				<p>Nama dan <span id="label-validasi-id">NPM</span> harus sesuai dengan database universitas.</p>
			</div>

			<form id="form-registrasi">
				<div class="form-group">
					<label for="registrasi-nama">Nama Lengkap</label>
					<div class="input-icon">
						<i class="fas fa-user"></i>
						<input type="text" id="registrasi-nama" required>
					</div>
					<span class="error-message" id="error-registrasi-nama"></span>
				</div>

				<div class="form-group">
					<label for="registrasi-id" id="label-registrasi-id">NPM</label>
					<div class="input-icon">
						<i class="fas fa-id-card"></i>
						<input type="text" id="registrasi-id" required>
					</div>
					<span class="error-message" id="error-registrasi-id"></span>
				</div>

				<div class="form-group">
					<label for="registrasi-email">Email</label>
					<div class="input-icon">
						<i class="fas fa-envelope"></i>
						<input type="email" id="registrasi-email" required>
					</div>
					<span class="error-message" id="error-registrasi-email"></span>
				</div>

				<div class="form-group">
					<label for="registrasi-sandi">Sandi</label>
					<div class="input-icon">
						<i class="fas fa-lock"></i>
						<input type="password" id="registrasi-sandi" required>
					</div>
					<span class="error-message" id="error-registrasi-sandi"></span>
				</div>

				<div class="form-group">
					<label for="registrasi-konfirmasi-sandi">Konfirmasi Sandi</label>
					<div class="input-icon">
						<i class="fas fa-lock"></i>
						<input type="password" id="registrasi-konfirmasi-sandi" required>
					</div>
					<span class="error-message" id="error-registrasi-konfirmasi-sandi"></span>
				</div>

				<button type="submit" class="btn btn-success" style="width: 100%;">
					<span id="register-text">Daftar</span>
					<span id="register-spinner" class="spinner hidden"></span>
				</button>

				<div class="auth-links">
					<a href="#" id="link-login">Kembali ke Login</a>
				</div>
			</form>
		</div>
	</section>

	<!-- Lupa Sandi Page -->
	<section id="lupa-sandi-page" class="auth-page hidden">
		<div class="auth-container">
			<h2>Reset Sandi</h2>
			<form id="form-lupa-sandi">
				<div class="form-group">
					<label for="lupa-sandi-email">Email</label>
					<div class="input-icon">
						<i class="fas fa-envelope"></i>
						<input type="email" id="lupa-sandi-email" required>
					</div>
					<span class="error-message" id="error-lupa-sandi-email"></span>
				</div>

				<button type="submit" class="btn btn-success" style="width: 100%;">
					<span id="reset-text">Kirim Kode Reset</span>
					<span id="reset-spinner" class="spinner hidden"></span>
				</button>

				<div class="auth-links">
					<a href="#" id="link-login-2">Kembali ke Login</a>
				</div>
			</form>
		</div>
	</section>

	<!-- Verifikasi Kode Page -->
	<section id="verifikasi-page" class="auth-page hidden">
		<div class="auth-container verification-container">
			<h2>Verifikasi Kode</h2>
			<p>Kami telah mengirim kode verifikasi ke email Anda. Masukkan kode tersebut di bawah ini:</p>

			<form id="form-verifikasi">
				<div class="verification-code">
					<input type="text" maxlength="1" class="verification-digit">
					<input type="text" maxlength="1" class="verification-digit">
					<input type="text" maxlength="1" class="verification-digit">
					<input type="text" maxlength="1" class="verification-digit">
					<input type="text" maxlength="1" class="verification-digit">
					<input type="text" maxlength="1" class="verification-digit">
				</div>

				<div class="form-group">
					<label for="verifikasi-sandi-baru">Sandi Baru</label>
					<div class="input-icon">
						<i class="fas fa-lock"></i>
						<input type="password" id="verifikasi-sandi-baru" required>
					</div>
					<span class="error-message" id="error-verifikasi-sandi-baru"></span>
				</div>

				<div class="form-group">
					<label for="verifikasi-konfirmasi-sandi">Konfirmasi Sandi Baru</label>
					<div class="input-icon">
						<i class="fas fa-lock"></i>
						<input type="password" id="verifikasi-konfirmasi-sandi" required>
					</div>
					<span class="error-message" id="error-verifikasi-konfirmasi-sandi"></span>
				</div>

				<button type="submit" class="btn btn-success" style="width: 100%;">
					<span id="verify-text">Verifikasi</span>
					<span id="verify-spinner" class="spinner hidden"></span>
				</button>

				<div class="auth-links">
					<a href="#" id="kirim-ulang">Kirim ulang kode</a> |
					<a href="#" id="link-login-3">Kembali ke Login</a>
				</div>
			</form>
		</div>
	</section>

	<!-- Main App Content -->
	<div id="main-app" class="hidden">
		<!-- Hero Section -->
		<section class="hero" id="home">
			<div class="container hero-content">
				<h1>Sistem Materi Kuliah</h1>
				<p>Akses materi kuliah dari semester 1 hingga 8. Sistem terintegrasi dengan database universitas untuk keamanan dan validasi data.</p>
				<div class="hero-buttons">
					<a href="#semester-section" class="btn">Lihat Materi</a>
					<a href="#" class="btn btn-outline">Tentang Sistem</a>
				</div>
			</div>
		</section>

		<!-- Security Notice -->
		<section class="container">
			<div class="security-notice">
				<h4><i class="fas fa-shield-alt"></i> Keamanan Sistem</h4>
				<p>Sistem ini dilengkapi dengan enkripsi data, validasi ketat berdasarkan database universitas, dan proteksi terhadap serangan umum.</p>
			</div>
		</section>

		<!-- Semester Grid -->
		<section class="container" id="semester-section">
			<h2 class="text-center mt-2">Pilih Semester</h2>
			<p class="text-center mb-2">Pilih semester untuk melihat materi kuliah yang tersedia</p>
			<div class="semester-grid" id="semester-grid">
				<!-- Diisi oleh JavaScript -->
			</div>
		</section>

		<!-- Footer -->
		<footer>
			<div class="container footer-content">
				<div class="logo">
					<i class="fas fa-book-open"></i>
					Sistem Materi Kuliah
				</div>
				<div class="footer-links">
					<a href="#">Tentang Kami</a>
					<a href="#">Kebijakan Privasi</a>
					<a href="#">Syarat & Ketentuan</a>
					<a href="#">Kontak</a>
				</div>
				<p>© 2023 Sistem Materi Kuliah. Semua hak cipta dilindungi.</p>
				<p>Dibuat untuk Universitas dengan standar keamanan tinggi.</p>
			</div>
		</footer>
	</div>

	<!-- MODAL DETAIL MATERI -->
	<div id="modal-materi" class="modal hidden">
		<div class="modal-backdrop"></div>
		<div class="modal-content">
			<button class="modal-close" id="modal-close-btn">
				<i class="fas fa-times"></i>
			</button>
			<div class="modal-header">
				<h3 id="modal-materi-title">Materi Semester</h3>
				<p id="modal-materi-subtitle">Daftar mata kuliah dan materi</p>
			</div>
			<div class="modal-body">
				<div id="modal-materi-list" class="materi-list">
					<!-- Diisi via JS -->
				</div>
			</div>
			<div class="modal-footer">
				<button class="btn btn-secondary" id="modal-close-footer">
					Tutup
				</button>
			</div>
		</div>
	</div>

	<script src="assets/js/app.js"></script>
</body>
</html>