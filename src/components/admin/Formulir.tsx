"use client";

import { useState, useTransition } from "react";
import { Minus, Plus, Trash2, Wallet } from "lucide-react";
import Lembar, { InputRupiah, Kolom, PilihanTombol } from "./Lembar";
import { gayaInput, tombolKedua, tombolUtama } from "./gaya";
import { catatBayar, catatKas, hapusKas, hapusSewa, simpanSewa, ubahStatus } from "@/app/admin/aksi";
import { JAM_OPTIONS, KATEGORI_INFO, KATEGORI_LIST, UANG_BOOKING, hitungHarga, type Kategori } from "@/lib/pricing";
import {
  KATEGORI_KELUAR, KATEGORI_MASUK, METODE, STATUS, hariIni, sisaBayar, tambahHari, tglLengkap, type Sewa, type Status,
} from "@/lib/admin/umum";

const metodePilihan = METODE.map((m) => [m, m] as [string, string]);

function Hitungan({ label, nilai, onNilai, name, maks }: { label: string; nilai: number; onNilai: (n: number) => void; name: string; maks: number }) {
  const tombol = "grid h-12 w-11 shrink-0 cursor-pointer place-items-center text-purple-700 hover:bg-purple-50 disabled:opacity-30";
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex overflow-hidden rounded-xl border border-purple-200">
        <button type="button" aria-label={`Kurangi ${label}`} disabled={nilai <= 1} onClick={() => onNilai(nilai - 1)} className={tombol}><Minus className="h-4 w-4" /></button>
        <input
          name={name} aria-label={label} inputMode="numeric" value={nilai || ""}
          onChange={(e) => onNilai(Math.min(maks, Number(e.target.value.replace(/\D/g, ""))))}
          className="h-12 w-full min-w-0 text-center text-base font-semibold tabular-nums focus:outline-2 focus:-outline-offset-2 focus:outline-purple-600"
        />
        <button type="button" aria-label={`Tambah ${label}`} disabled={nilai >= maks} onClick={() => onNilai(nilai + 1)} className={tombol}><Plus className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

const hargaOtomatis = (k: Kategori, durasi: number, jumlah: number) =>
  KATEGORI_INFO[k].hargaPerHari === null || !durasi || !jumlah ? 0 : hitungHarga(k, durasi) * jumlah;

function IsiSewa({ sewa }: { sewa?: Sewa }) {
  const [kategori, setKategori] = useState((sewa?.kategori ?? "starter") as Kategori);
  const [jumlah, setJumlah] = useState(sewa?.jumlah ?? 1);
  const [durasi, setDurasi] = useState(sewa?.durasi_hari ?? 3);
  const [ambil, setAmbil] = useState(sewa?.tanggal_ambil ?? hariIni());
  const [total, setTotal] = useState(sewa?.total ?? hargaOtomatis("starter", 3, 1));
  const [status, setStatus] = useState<string>(sewa?.status ?? "disewa");
  const [uang, setUang] = useState(0);
  const [metode, setMetode] = useState("QRIS");
  // Total mengikuti daftar harga, tapi tetap bisa diketik sendiri kalau ada harga khusus.
  const hitung = (k: Kategori, d: number, j: number) => setTotal(hargaOtomatis(k, d, j));
  return (
    <>
      {sewa && <input type="hidden" name="id" value={sewa.id} />}
      <Kolom label="Nama penyewa"><input name="nama" required maxLength={120} defaultValue={sewa?.nama} autoComplete="off" className={gayaInput} /></Kolom>
      <Kolom label="No. WhatsApp"><input name="no_hp" type="tel" maxLength={30} defaultValue={sewa?.no_hp} autoComplete="off" placeholder="08…" className={gayaInput} /></Kolom>
      <Kolom label="Jenis laptop">
        <select name="kategori" value={kategori} onChange={(e) => { const k = e.target.value as Kategori; setKategori(k); hitung(k, durasi, jumlah); }} className={gayaInput}>
          {KATEGORI_LIST.map((k) => <option key={k} value={k}>{KATEGORI_INFO[k].label}</option>)}
        </select>
      </Kolom>
      <div className="grid grid-cols-2 gap-3">
        <Hitungan label="Jumlah laptop" name="jumlah" maks={500} nilai={jumlah} onNilai={(n) => { setJumlah(n); hitung(kategori, durasi, n); }} />
        <Hitungan label="Lama (hari)" name="durasi" maks={365} nilai={durasi} onNilai={(n) => { setDurasi(n); hitung(kategori, n, jumlah); }} />
      </div>
      <div className="grid grid-cols-[1.4fr_1fr] gap-3">
        <Kolom label="Tanggal ambil" ket={ambil && durasi ? `Kembali ${tglLengkap(tambahHari(ambil, durasi))}` : undefined}>
          <input type="date" name="tanggal_ambil" required value={ambil} onChange={(e) => setAmbil(e.target.value)} className={gayaInput} />
        </Kolom>
        <Kolom label="Jam">
          <select name="jam_ambil" defaultValue={sewa?.jam_ambil ?? ""} className={gayaInput}>
            <option value="">–</option>
            {JAM_OPTIONS.map((j) => <option key={j}>{j}</option>)}
          </select>
        </Kolom>
      </div>
      <Kolom label="Total sewa" ket="Terisi dari daftar harga. Ubah kalau ada harga khusus.">
        <InputRupiah name="total" label="Total sewa" nilai={total} onNilai={setTotal} />
      </Kolom>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Status</span>
        <PilihanTombol
          name="status" nilai={status} onNilai={setStatus}
          pilihan={(Object.entries(STATUS) as [string, string][]).filter(([k]) => sewa || ["dibooking", "disewa", "selesai"].includes(k))}
        />
      </div>
      {!sewa && (
        <div className="flex flex-col gap-4 rounded-2xl bg-purple-50 p-4">
          <Kolom label="Uang yang sudah diterima" ket="Kosongkan kalau belum bayar."><InputRupiah name="nominal" label="Uang yang sudah diterima" nilai={uang} onNilai={setUang} /></Kolom>
          <div className="-mt-1 flex flex-wrap gap-2">
            {([["Lunas", total], ["Uang booking", UANG_BOOKING * jumlah]] as const).map(([l, n]) => (
              <button key={l} type="button" onClick={() => setUang(n)} className="h-10 cursor-pointer rounded-lg border border-purple-200 bg-white px-3 text-sm font-semibold text-purple-900 hover:bg-purple-100">{l}</button>
            ))}
          </div>
          {uang > 0 && (
            <>
              <Kolom label="Tanggal terima"><input type="date" name="tanggal" max={hariIni()} defaultValue={ambil && ambil < hariIni() ? ambil : hariIni()} className={gayaInput} /></Kolom>
              <PilihanTombol name="metode" pilihan={metodePilihan} nilai={metode} onNilai={setMetode} />
            </>
          )}
        </div>
      )}
      <details className="group" open={!!sewa}>
        <summary className="cursor-pointer py-1 text-sm font-semibold text-purple-700">Data tambahan (boleh kosong)</summary>
        <div className="mt-3 flex flex-col gap-4">
          <Kolom label="Instansi atau keperluan"><input name="instansi" maxLength={200} defaultValue={sewa?.instansi} className={gayaInput} /></Kolom>
          <Kolom label="Alamat"><textarea name="alamat" maxLength={500} rows={2} defaultValue={sewa?.alamat} className={`${gayaInput} h-auto py-3`} /></Kolom>
          <Kolom label="Catatan"><textarea name="catatan" maxLength={1000} rows={2} defaultValue={sewa?.catatan} placeholder="Misal: nomor unit, kondisi laptop" className={`${gayaInput} h-auto py-3`} /></Kolom>
        </div>
      </details>
    </>
  );
}

export function TombolSewa({ sewa, gaya }: { sewa?: Sewa; gaya?: string }) {
  return (
    <Lembar
      pemicu={sewa ? "Ubah data" : <><Plus className="h-5 w-5" /> Catat sewa</>}
      gaya={gaya ?? (sewa ? tombolKedua : tombolUtama)}
      judul={sewa ? "Ubah data sewa" : "Catat sewa baru"}
      simpan={sewa ? "Simpan perubahan" : "Simpan sewa"}
      aksi={simpanSewa}
    >
      <IsiSewa sewa={sewa} />
    </Lembar>
  );
}

function IsiBayar({ sewa }: { sewa: Sewa }) {
  const sisa = sisaBayar(sewa);
  const [jenis, setJenis] = useState(sisa > 0 ? "Sewa" : "Denda");
  const [nominal, setNominal] = useState(
    sewa.dibayar === 0 && sewa.rencana_bayar === "booking" ? Math.min(sisa, UANG_BOOKING * sewa.jumlah) : sisa);
  const [metode, setMetode] = useState("QRIS");
  return (
    <>
      <input type="hidden" name="sewa_id" value={sewa.id} />
      <PilihanTombol name="jenis" nilai={jenis} onNilai={(j) => { setJenis(j); setNominal(j === "Sewa" ? sisa : 0); }}
        pilihan={sisa > 0 ? [["Sewa", "Bayar sewa"], ["Denda", "Denda"]] : [["Denda", "Denda"]]} />
      <Kolom label="Nominal" ket={jenis === "Sewa" ? `Sisa yang harus dibayar Rp${sisa.toLocaleString("id-ID")}` : "Denda dicatat terpisah, tidak mengurangi tagihan sewa."}>
        <InputRupiah name="nominal" label="Nominal" nilai={nominal} onNilai={setNominal} />
      </Kolom>
      <Kolom label="Tanggal terima"><input type="date" name="tanggal" required max={hariIni()} defaultValue={hariIni()} className={gayaInput} /></Kolom>
      <div className="flex flex-col gap-1.5"><span className="text-sm font-semibold">Dibayar lewat</span><PilihanTombol name="metode" pilihan={metodePilihan} nilai={metode} onNilai={setMetode} /></div>
    </>
  );
}

export function TombolBayar({ sewa, utama }: { sewa: Sewa; utama: boolean }) {
  return (
    <Lembar pemicu={<><Wallet className="h-5 w-5" /> Catat uang masuk</>} gaya={utama ? tombolUtama : tombolKedua} judul="Catat uang masuk" simpan="Simpan pembayaran" aksi={catatBayar}>
      <IsiBayar sewa={sewa} />
    </Lembar>
  );
}

function IsiKas() {
  const [jenis, setJenis] = useState("keluar");
  const [kategori, setKategori] = useState(KATEGORI_KELUAR[0]);
  const [nominal, setNominal] = useState(0);
  const [metode, setMetode] = useState("Tunai");
  const daftar = jenis === "masuk" ? KATEGORI_MASUK : KATEGORI_KELUAR;
  return (
    <>
      <PilihanTombol name="jenis" nilai={jenis} pilihan={[["keluar", "Uang keluar"], ["masuk", "Uang masuk"]]}
        onNilai={(j) => { setJenis(j); setKategori(j === "masuk" ? "Lainnya" : KATEGORI_KELUAR[0]); }} />
      {jenis === "masuk" && <p className="-mt-2 text-sm text-purple-950/70">Untuk pembayaran penyewa, catat dari halaman sewanya supaya tagihannya ikut berkurang.</p>}
      <Kolom label="Untuk apa">
        <select name="kategori" value={kategori} onChange={(e) => setKategori(e.target.value)} className={gayaInput}>{daftar.map((k) => <option key={k}>{k}</option>)}</select>
      </Kolom>
      <Kolom label="Nominal"><InputRupiah name="nominal" label="Nominal" nilai={nominal} onNilai={setNominal} /></Kolom>
      <Kolom label="Tanggal"><input type="date" name="tanggal" required max={hariIni()} defaultValue={hariIni()} className={gayaInput} /></Kolom>
      <PilihanTombol name="metode" pilihan={metodePilihan} nilai={metode} onNilai={setMetode} />
      <Kolom label="Catatan"><input name="catatan" maxLength={300} placeholder="Misal: ganti keyboard" className={gayaInput} /></Kolom>
    </>
  );
}

export function TombolKas({ gaya }: { gaya?: string }) {
  return (
    <Lembar pemicu={<><Plus className="h-5 w-5" /> Catat uang</>} gaya={gaya ?? tombolUtama} judul="Catat uang" simpan="Simpan" aksi={catatKas}>
      <IsiKas />
    </Lembar>
  );
}

export function TombolStatus({ id, ke, label, utama, tanya }: { id: string; ke: Status; label: string; utama?: boolean; tanya?: string }) {
  const [sedang, mulai] = useTransition();
  const [error, setError] = useState("");
  return (
    <>
      <button
        type="button" disabled={sedang} className={utama ? tombolUtama : tombolKedua}
        onClick={() => { if (!tanya || confirm(tanya)) mulai(async () => setError((await ubahStatus(id, ke))?.error ?? "")); }}
      >{sedang ? "Menyimpan…" : label}</button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </>
  );
}

export function TombolHapus({ id, jenis, nama }: { id: string; jenis: "kas" | "sewa"; nama: string }) {
  const [sedang, mulai] = useTransition();
  const klik = () => {
    if (!confirm(`Hapus ${nama}? Ini tidak bisa dibatalkan.`)) return;
    mulai(async () => {
      const h = await (jenis === "kas" ? hapusKas(id) : hapusSewa(id));
      if (h?.error) alert(h.error);
    });
  };
  return jenis === "kas" ? (
    <button type="button" onClick={klik} disabled={sedang} aria-label={`Hapus ${nama}`} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-purple-950/50 hover:bg-red-50 hover:text-red-700 disabled:opacity-40">
      <Trash2 className="h-4 w-4" />
    </button>
  ) : (
    <button type="button" onClick={klik} disabled={sedang} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40">
      <Trash2 className="h-4 w-4" /> Hapus data sewa
    </button>
  );
}
