import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { KeteranganKas, Label, Nominal, kartu } from "@/components/admin/Bagian";
import { TombolBayar, TombolHapus, TombolSewa, TombolStatus } from "@/components/admin/Formulir";
import { tombolKedua } from "@/components/admin/gaya";
import { ambilSewa } from "@/lib/admin/data";
import { linkWA, sisaBayar, tglLengkap } from "@/lib/admin/umum";
import { KATEGORI_INFO, formatRupiah, type Kategori } from "@/lib/pricing";

export default async function DetailSewa({ params }: PageProps<"/admin/sewa/[id]">) {
  const data = await ambilSewa((await params).id);
  if (!data) notFound();
  const { sewa: s, kas } = data;
  const sisa = sisaBayar(s);
  const belumWA = s.status === "baru" && !s.lanjut_wa;
  const wa = linkWA(s.no_hp, belumWA
    ? `Halo Kak ${s.nama}, ini Teman Laptop. Kami lihat Kakak sudah isi booking ${s.jumlah} laptop untuk tanggal ${tglLengkap(s.tanggal_ambil)}. Jadi dilanjutkan, Kak? Kalau ada kendala, kami bantu ya.`
    : "");
  const rincian: [string, string][] = [
    ["Laptop", `${s.jumlah} ${KATEGORI_INFO[s.kategori as Kategori]?.label ?? s.kategori}`],
    ["Diambil", `${tglLengkap(s.tanggal_ambil)}${s.jam_ambil ? `, ${s.jam_ambil} WIB` : ""}`],
    ["Kembali", `${tglLengkap(s.tanggal_kembali)}${s.jam_ambil ? `, ${s.jam_ambil} WIB` : ""}`],
    ["Lama sewa", `${s.durasi_hari} hari`],
    ["No. WhatsApp", s.no_hp],
    ["HP darurat", s.no_hp_darurat],
    ["Instagram", s.username_ig && `@${s.username_ig.replace(/^@/, "")}`],
    ["Instansi / keperluan", s.instansi],
    ["Alamat", s.alamat],
    ["Catatan", s.catatan],
    ["Dicatat dari", s.sumber === "web" ? "Booking di website" : "Dicatat sendiri"],
  ];
  return (
    <>
      <Link href="/admin/sewa" className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-purple-700 hover:bg-purple-50"><ArrowLeft className="h-4 w-4" /> Semua sewa</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3"><h1 className="min-w-0 break-words font-heading text-3xl font-bold">{s.nama}</h1><Label sewa={s} /></div>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[1fr_1.15fr]">
        <section className={`${kartu} p-5`}>
          <p className="text-sm text-purple-950/65">{s.status === "batal" ? "Uang yang sudah diterima" : sisa ? "Sisa yang harus dibayar" : "Sudah lunas"}</p>
          <p className="mt-0.5 text-3xl font-semibold tracking-tight">{formatRupiah(s.status === "batal" ? s.dibayar : sisa || s.total)}</p>
          {s.status !== "batal" && (
            <>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-purple-100" role="img" aria-label={`Sudah dibayar ${formatRupiah(s.dibayar)} dari ${formatRupiah(s.total)}`}><div className="h-full rounded-full bg-purple-600" style={{ width: `${Math.min(100, s.total ? (s.dibayar / s.total) * 100 : 100)}%` }} /></div>
              <p className="mt-2 text-sm text-purple-950/65">Dibayar {formatRupiah(s.dibayar)} dari {formatRupiah(s.total)}</p>
            </>
          )}
          {belumWA && <p className="mt-4 rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900">Sudah tanda tangan di website, tapi belum menekan tombol WhatsApp. Coba chat duluan.</p>}
          <div className="mt-5 flex flex-col gap-2">
            {s.status !== "batal" && <TombolBayar sewa={s} utama={s.status === "baru" || (s.status === "selesai" && sisa > 0)} />}
            {s.status === "dibooking" && <TombolStatus id={s.id} ke="disewa" label="Laptop sudah diambil" utama tanya={sisa ? `Sisa ${formatRupiah(sisa)} belum tercatat lunas. Tetap tandai sudah diambil?` : undefined} />}
            {s.status === "disewa" && <TombolStatus id={s.id} ke="selesai" label="Laptop sudah kembali" utama tanya={sisa ? `Sisa ${formatRupiah(sisa)} belum tercatat lunas. Tetap tandai sudah kembali?` : undefined} />}
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={tombolKedua}><MessageCircle className="h-5 w-5" /> {belumWA ? "Tanya jadi atau tidak" : "Chat penyewa"}</a>}
            {(s.status === "baru" || s.status === "dibooking") && <TombolStatus id={s.id} ke="batal" label="Batalkan sewa" tanya={`Batalkan sewa ${s.nama}? Uang yang sudah tercatat masuk tidak ikut terhapus.`} />}
          </div>
          <h2 className="mt-6 border-t border-purple-100 pt-5 font-heading text-lg font-bold">Uang masuk</h2>
          {kas.length === 0 ? <p className="mt-1 text-purple-950/65">Belum ada pembayaran yang dicatat.</p> : (
            <ul className="divide-y divide-purple-100">{kas.map((k) => <li key={k.id} className="flex items-center gap-2 py-2.5"><KeteranganKas kas={k} tanpaNama /><Nominal kas={k} /><TombolHapus id={k.id} jenis="kas" nama={`${k.kategori} ${formatRupiah(k.nominal)}`} /></li>)}</ul>
          )}
        </section>
        <section className={`${kartu} p-5`}>
          <div className="flex items-center justify-between gap-3"><h2 className="font-heading text-lg font-bold">Data sewa</h2><TombolSewa sewa={s} gaya="h-11 cursor-pointer rounded-xl px-3 text-sm font-semibold text-purple-700 hover:bg-purple-50" /></div>
          <dl className="mt-1 divide-y divide-purple-100">
            {rincian.filter(([, v]) => v).map(([l, v]) => <div key={l} className="grid grid-cols-[8.5rem_1fr] gap-3 py-3"><dt className="text-sm leading-6 text-purple-950/65">{l}</dt><dd className="min-w-0 whitespace-pre-line break-words font-medium">{v}</dd></div>)}
          </dl>
          <div className="-ml-3 mt-2 border-t border-purple-100 pt-2"><TombolHapus id={s.id} jenis="sewa" nama={`data sewa ${s.nama}`} /></div>
        </section>
      </div>
    </>
  );
}
