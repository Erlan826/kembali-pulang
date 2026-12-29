-- Skema Database Kembali Pulang (MySQL 8+ / MariaDB 10.4+ XAMPP)
-- Jalankan di database: kembali_pulang (utf8mb4_unicode_ci)

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(40) PRIMARY KEY,
  sso_id VARCHAR(60) UNIQUE,
  nim_or_nip VARCHAR(40) UNIQUE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT '',
  program VARCHAR(120) DEFAULT '',
  faculty VARCHAR(160) DEFAULT '',
  role ENUM('mahasiswa', 'koordinator', 'admin') NOT NULL DEFAULT 'mahasiswa',
  status_label VARCHAR(80) DEFAULT 'Mahasiswa Reguler Aktif',
  integrity_score INT DEFAULT 100,
  preferred_posko VARCHAR(60) DEFAULT 'perpus-pusat',
  mask_public_name TINYINT(1) DEFAULT 1,
  notif_whatsapp TINYINT(1) DEFAULT 1,
  notif_email TINYINT(1) DEFAULT 1,
  notif_retention TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS found_items (
  id VARCHAR(30) PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category ENUM('elektronik', 'identitas', 'kunci', 'buku', 'aksesoris', 'lainnya') NOT NULL,
  category_label VARCHAR(80) NOT NULL,
  location VARCHAR(180) NOT NULL,
  storage_location VARCHAR(180) NOT NULL,
  found_at DATETIME NOT NULL,
  finder_user_id VARCHAR(40) NULL,
  finder_name VARCHAR(120) NOT NULL,
  finder_role VARCHAR(80) NOT NULL,
  image_url TEXT,
  image_alt VARCHAR(180) DEFAULT '',
  public_desc TEXT NOT NULL,
  secret_clue_summary VARCHAR(180) DEFAULT 'Ciri Rahasia Disamarkan',
  secret_clue_registered TEXT NOT NULL,
  status ENUM('dilaporkan', 'diverifikasi', 'dalam_klaim', 'siap_ambil', 'selesai') NOT NULL DEFAULT 'dilaporkan',
  status_label VARCHAR(80) NOT NULL,
  verification_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_found_status (status),
  INDEX idx_found_category (category),
  CONSTRAINT fk_found_finder FOREIGN KEY (finder_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS claims (
  id VARCHAR(30) PRIMARY KEY,
  item_id VARCHAR(30) NOT NULL,
  claimant_user_id VARCHAR(40) NULL,
  claimant_name VARCHAR(120) NOT NULL,
  claimant_nim VARCHAR(40) DEFAULT '',
  claimant_phone VARCHAR(30) DEFAULT '',
  claimant_email VARCHAR(120) DEFAULT '',
  claimant_major VARCHAR(120) DEFAULT '',
  secret_answer TEXT NOT NULL,
  evidence_files LONGTEXT,
  pickup_method ENUM('direct', 'proxy') DEFAULT 'direct',
  is_second_hand TINYINT(1) DEFAULT 0,
  match_score TINYINT UNSIGNED DEFAULT 0,
  auditor_notes TEXT,
  pickup_code VARCHAR(30) UNIQUE,
  status ENUM('menunggu', 'minta_bukti', 'disetujui', 'ditolak', 'selesai') NOT NULL DEFAULT 'menunggu',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_claims_pickup (pickup_code),
  INDEX idx_claims_status (status),
  CONSTRAINT fk_claims_item FOREIGN KEY (item_id) REFERENCES found_items(id) ON DELETE CASCADE,
  CONSTRAINT fk_claims_user FOREIGN KEY (claimant_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lost_reports (
  id VARCHAR(30) PRIMARY KEY,
  reporter_user_id VARCHAR(40) NULL,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(50) NOT NULL,
  location VARCHAR(80) NOT NULL,
  location_label VARCHAR(160) DEFAULT '',
  lost_at DATETIME NOT NULL,
  public_desc TEXT NOT NULL,
  secret_clue TEXT NOT NULL,
  contact_wa VARCHAR(30) NOT NULL,
  contact_email VARCHAR(120) NOT NULL,
  image_url TEXT,
  status ENUM('menunggu', 'cocok', 'selesai') NOT NULL DEFAULT 'menunggu',
  status_label VARCHAR(80) DEFAULT 'Menunggu Pencocokan',
  storage_or_note VARCHAR(255) DEFAULT '',
  handler_note VARCHAR(255) DEFAULT '',
  matched_item_id VARCHAR(30) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_lost_status (status),
  CONSTRAINT fk_lost_reporter FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_lost_matched FOREIGN KEY (matched_item_id) REFERENCES found_items(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS handover_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bap_number VARCHAR(60) NOT NULL UNIQUE,
  item_id VARCHAR(30) NOT NULL,
  claim_id VARCHAR(30) NULL,
  officer_user_id VARCHAR(40) NULL,
  officer_name VARCHAR(120) NOT NULL,
  recipient_name VARCHAR(120) NOT NULL,
  recipient_nim VARCHAR(40) DEFAULT '',
  recipient_major VARCHAR(120) DEFAULT '',
  recipient_email VARCHAR(120) DEFAULT '',
  check_identity TINYINT(1) NOT NULL DEFAULT 0,
  check_secret_clue TINYINT(1) NOT NULL DEFAULT 0,
  check_condition TINYINT(1) NOT NULL DEFAULT 0,
  student_signature_url LONGTEXT,
  officer_signature_url LONGTEXT,
  handed_over_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_handover_item FOREIGN KEY (item_id) REFERENCES found_items(id) ON DELETE CASCADE,
  CONSTRAINT fk_handover_claim FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE SET NULL,
  CONSTRAINT fk_handover_officer FOREIGN KEY (officer_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notification_reads (
  user_id VARCHAR(40) NOT NULL,
  notif_key VARCHAR(100) NOT NULL,
  read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, notif_key),
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
