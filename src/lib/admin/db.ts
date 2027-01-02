import "server-only";
import { Pool, types } from "pg";

// bigint (hasil sum/count) dibaca sebagai number: nominal rupiah jauh di bawah batas aman.
types.setTypeParser(types.builtins.INT8, Number);
// date dibiarkan sebagai teks "YYYY-MM-DD" supaya tidak bergeser zona waktu.
types.setTypeParser(types.builtins.DATE, (v) => v);

const URL_DB = process.env.DATABASE_URL || process.env.POSTGRES_URL;

export const DB_AKTIF = !!URL_DB;

// Tabel dibuat otomatis saat pertama dipakai. Kunci advisory mencegah dua server membuatnya bersamaan.
const SKEMA = `
BEGIN;
SELECT pg_advisory_xact_lock(715201);
CREATE TABLE IF NOT EXISTS sewa (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dibuat          timestamptz NOT NULL DEFAULT now(),
  sumber          text NOT NULL CHECK (sumber IN ('web', 'manual')),
  nama            text NOT NULL,
  no_hp           text NOT NULL DEFAULT '',
  username_ig     text NOT NULL DEFAULT '',
  instansi        text NOT NULL DEFAULT '',
  alamat          text NOT NULL DEFAULT '',
  no_hp_darurat   text NOT NULL DEFAULT '',
  kategori        text NOT NULL,
  jumlah          int  NOT NULL CHECK (jumlah > 0),
  durasi_hari     int  NOT NULL CHECK (durasi_hari > 0),
  tanggal_ambil   date NOT NULL,
  jam_ambil       text NOT NULL DEFAULT '',
  tanggal_kembali date NOT NULL,
  total           int  NOT NULL CHECK (total >= 0),
  rencana_bayar   text NOT NULL DEFAULT 'lunas' CHECK (rencana_bayar IN ('lunas', 'booking')),
  status          text NOT NULL CHECK (status IN ('baru', 'dibooking', 'disewa', 'selesai', 'batal')),
  catatan         text NOT NULL DEFAULT ''
);
ALTER TABLE sewa ADD COLUMN IF NOT EXISTS lanjut_wa boolean NOT NULL DEFAULT true;
CREATE TABLE IF NOT EXISTS kas (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dibuat    timestamptz NOT NULL DEFAULT now(),
  tanggal   date NOT NULL,
  jenis     text NOT NULL CHECK (jenis IN ('masuk', 'keluar')),
  kategori  text NOT NULL,
  nominal   int  NOT NULL CHECK (nominal > 0),
  metode    text NOT NULL DEFAULT '',
  catatan   text NOT NULL DEFAULT '',
  sewa_id   uuid REFERENCES sewa(id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS login_gagal (
  ip    text NOT NULL,
  waktu timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sewa_tanggal_idx ON sewa (tanggal_ambil DESC);
CREATE INDEX IF NOT EXISTS kas_tanggal_idx  ON kas (tanggal DESC);
CREATE INDEX IF NOT EXISTS kas_sewa_idx     ON kas (sewa_id);
COMMIT;
`;

let pool: Pool | undefined;
let siap: Promise<unknown> | undefined;

async function ambilPool(): Promise<Pool> {
  if (!URL_DB) throw new Error("Database belum disambungkan");
  if (!pool) {
    pool = new Pool({ connectionString: URL_DB, max: 3, connectionTimeoutMillis: 8000, idleTimeoutMillis: 10000 });
    pool.on("error", (e) => console.error("Koneksi database putus:", e.message));
  }
  siap ??= pool.query(SKEMA).catch((e) => {
    siap = undefined;
    throw e;
  });
  await siap;
  return pool;
}

export async function sql<T>(teks: string, nilai: unknown[] = []): Promise<T[]> {
  return (await (await ambilPool()).query(teks, nilai)).rows as T[];
}

/** Menjalankan beberapa perintah sebagai satu kesatuan: semua tersimpan atau tidak sama sekali. */
export async function transaksi<T>(kerja: (q: typeof sql) => Promise<T>): Promise<T> {
  const klien = await (await ambilPool()).connect();
  try {
    await klien.query("BEGIN");
    const hasil = await kerja(async <R,>(teks: string, nilai: unknown[] = []) => (await klien.query(teks, nilai)).rows as R[]);
    await klien.query("COMMIT");
    return hasil;
  } catch (e) {
    await klien.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    klien.release();
  }
}
