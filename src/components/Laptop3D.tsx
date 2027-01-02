// Laptop 3D murni CSS: tanpa library, tanpa gambar. Ukuran diatur lewat font-size (lebar = 10em).
export default function Laptop3D({ className = "", arah = 1, mulai = 0 }: { className?: string; arah?: 1 | -1; mulai?: number }) {
  return (
    <div aria-hidden="true" className={`laptop3d ${className}`} style={{ "--arah": arah, "--mulai": `${mulai}s` } as React.CSSProperties}>
      <div className="laptop3d-badan">
        <div className="laptop3d-tutup">
          <div className="laptop3d-punggung" />
          <div className="laptop3d-layar">
            <svg viewBox="500 250 1160 1660" fill="none" stroke="#fff" strokeWidth="110">
              <path d="M867 1077L650 890L1080 460L1510 890L1080 1320L900 1140" />
              <path d="M1293 1083L1510 1270L1080 1700L650 1270L1080 840L1260 1020" />
            </svg>
          </div>
        </div>
        <div className="laptop3d-alas"><i /><b /></div>
        <div className="laptop3d-depan" />
        <div className="laptop3d-samping" />
        <div className="laptop3d-samping laptop3d-kanan" />
      </div>
    </div>
  );
}
