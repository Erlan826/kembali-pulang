<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('users')) {
            Schema::create('users', function (Blueprint $table) {
                $table->id();
                $table->string('name', 120);
                $table->string('email', 120)->unique();
                $table->timestamp('email_verified_at')->nullable();
                $table->string('password');
                $table->rememberToken();
                $table->timestamps();
            });
        }

        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'sso_id')) {
                $table->string('sso_id', 60)->nullable()->unique()->after('email');
            }
            if (! Schema::hasColumn('users', 'nim_or_nip')) {
                $table->string('nim_or_nip', 40)->nullable()->unique()->after('sso_id');
            }
            if (! Schema::hasColumn('users', 'phone')) {
                $table->string('phone', 30)->nullable()->after('nim_or_nip');
            }
            if (! Schema::hasColumn('users', 'program')) {
                $table->string('program', 120)->nullable()->after('phone');
            }
            if (! Schema::hasColumn('users', 'faculty')) {
                $table->string('faculty', 160)->nullable()->after('program');
            }
            if (! Schema::hasColumn('users', 'role')) {
                $table->enum('role', ['mahasiswa', 'koordinator', 'admin'])->default('mahasiswa')->after('faculty');
            }
            if (! Schema::hasColumn('users', 'status_label')) {
                $table->string('status_label', 80)->default('Mahasiswa Reguler Aktif')->after('role');
            }
            if (! Schema::hasColumn('users', 'integrity_score')) {
                $table->integer('integrity_score')->default(100)->after('status_label');
            }
        });

        Schema::create('found_items', function (Blueprint $table) {
            $table->string('id', 30)->primary();
            $table->string('title', 180);
            $table->enum('category', ['elektronik', 'identitas', 'kunci', 'buku', 'aksesoris', 'lainnya']);
            $table->string('category_label', 80);
            $table->string('location', 180);
            $table->string('storage_location', 180);
            $table->dateTime('found_at');
            $table->foreignId('finder_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('finder_name', 120);
            $table->string('finder_role', 80);
            $table->text('image_url')->nullable();
            $table->text('public_desc');
            $table->string('secret_clue_summary', 180)->default('Ciri Rahasia Disamarkan');
            $table->text('secret_clue_registered');
            $table->enum('status', ['dilaporkan', 'diverifikasi', 'dalam_klaim', 'siap_ambil', 'selesai'])->default('dilaporkan')->index();
            $table->string('status_label', 80);
            $table->text('verification_note')->nullable();
            $table->timestamps();
        });

        Schema::create('claims', function (Blueprint $table) {
            $table->string('id', 30)->primary();
            $table->string('item_id', 30);
            $table->foreignId('claimant_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('claimant_name', 120);
            $table->string('claimant_nim', 40)->nullable();
            $table->string('claimant_phone', 30)->nullable();
            $table->string('claimant_email', 120)->nullable();
            $table->string('claimant_major', 120)->nullable();
            $table->text('secret_answer');
            $table->enum('pickup_method', ['direct', 'proxy'])->default('direct');
            $table->unsignedTinyInteger('match_score')->default(0);
            $table->text('auditor_notes')->nullable();
            $table->string('pickup_code', 30)->nullable()->unique();
            $table->enum('status', ['menunggu', 'minta_bukti', 'disetujui', 'ditolak', 'selesai'])->default('menunggu')->index();
            $table->timestamps();

            $table->foreign('item_id')->references('id')->on('found_items')->cascadeOnDelete();
        });

        Schema::create('lost_reports', function (Blueprint $table) {
            $table->string('id', 30)->primary();
            $table->foreignId('reporter_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title', 180);
            $table->string('category', 50);
            $table->string('location', 80);
            $table->string('location_label', 160)->nullable();
            $table->dateTime('lost_at');
            $table->text('public_desc');
            $table->text('secret_clue');
            $table->string('contact_wa', 30);
            $table->string('contact_email', 120);
            $table->text('image_url')->nullable();
            $table->enum('status', ['menunggu', 'cocok', 'selesai'])->default('menunggu')->index();
            $table->string('status_label', 80)->default('Menunggu Pencocokan');
            $table->string('storage_or_note', 255)->nullable();
            $table->string('handler_note', 255)->nullable();
            $table->string('matched_item_id', 30)->nullable();
            $table->timestamps();

            $table->foreign('matched_item_id')->references('id')->on('found_items')->nullOnDelete();
        });

        Schema::create('handover_records', function (Blueprint $table) {
            $table->id();
            $table->string('bap_number', 60)->unique();
            $table->string('item_id', 30);
            $table->string('claim_id', 30)->nullable();
            $table->foreignId('officer_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('officer_name', 120);
            $table->string('recipient_name', 120);
            $table->string('recipient_nim', 40)->nullable();
            $table->string('recipient_major', 120)->nullable();
            $table->string('recipient_email', 120)->nullable();
            $table->boolean('check_identity')->default(false);
            $table->boolean('check_secret_clue')->default(false);
            $table->boolean('check_condition')->default(false);
            $table->longText('student_signature_url')->nullable();
            $table->longText('officer_signature_url')->nullable();
            $table->timestamp('handed_over_at')->useCurrent();

            $table->foreign('item_id')->references('id')->on('found_items')->cascadeOnDelete();
            $table->foreign('claim_id')->references('id')->on('claims')->nullOnDelete();
        });

        Schema::create('notification_reads', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('notif_key', 100);
            $table->timestamp('read_at')->useCurrent();
            $table->primary(['user_id', 'notif_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification_reads');
        Schema::dropIfExists('handover_records');
        Schema::dropIfExists('lost_reports');
        Schema::dropIfExists('claims');
        Schema::dropIfExists('found_items');
    }
};
