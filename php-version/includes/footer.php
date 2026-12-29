  </div>
</main>

<footer>
  <div class="container row-between">
    <span>&copy; <?= date('Y') ?> Kembali Pulang — Layanan Temuan Kampus (PHP + MySQL)</span>
    <div class="actions">
      <a class="btn btn-green btn-sm" target="_blank" rel="noopener noreferrer" href="<?= e(build_whatsapp_url(posko_whatsapp(), 'Halo Posko K3L Kembali Pulang, saya ingin menanyakan barang kampus.')) ?>">WhatsApp Posko</a>
      <a class="btn btn-soft btn-sm" href="<?= e(build_mailto_url(posko_email(), '[Kembali Pulang] Pertanyaan Posko K3L', 'Halo Petugas Posko K3L,\n\nSaya ingin menanyakan layanan barang kampus.')) ?>">Email Posko</a>
    </div>
  </div>
</footer>
</body>
</html>
