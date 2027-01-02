// Ikon 3D murni CSS: satu bentuk SVG ditumpuk berlapis supaya punya ketebalan.
// Ukuran diatur lewat font-size (lebar = 8em). Gerakannya sama dengan Laptop3D.
const IKON = {
  kalender: {
    sisi: "#8f7fc9",
    bentuk: <path d="M18 18H82Q92 18 92 28V84Q92 94 82 94H18Q8 94 8 84V28Q8 18 18 18Z" />,
    depan: (
      <>
        <path fill="#ddd3fa" d="M18 18H82Q92 18 92 28V84Q92 94 82 94H18Q8 94 8 84V28Q8 18 18 18Z" />
        <path fill="#ffdf20" d="M18 18H82Q92 18 92 28V40H8V28Q8 18 18 18Z" />
        <path stroke="#170a36" strokeWidth="7" strokeLinecap="round" d="M30 10V26M70 10V26" />
        <path stroke="#a497d3" strokeWidth="11" strokeLinecap="round" strokeDasharray="0 19" d="M21 55H80M21 77H45" />
        <path stroke="#793eff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M56 75L65 84L82 64" />
      </>
    ),
  },
  chat: {
    sisi: "#d9a800",
    bentuk: <path d="M22 14H78Q94 14 94 30V58Q94 74 78 74H50L28 94V74H22Q6 74 6 58V30Q6 14 22 14Z" />,
    depan: (
      <>
        <path fill="#ffdf20" d="M22 14H78Q94 14 94 30V58Q94 74 78 74H50L28 94V74H22Q6 74 6 58V30Q6 14 22 14Z" />
        <path fill="#793eff" d="M50 63C36 53 30 46 30 38A10.5 10.5 0 0 1 50 33A10.5 10.5 0 0 1 70 38C70 46 64 53 50 63Z" />
      </>
    ),
  },
  tas: {
    sisi: "#4c1fb3",
    bentuk: <path fillRule="evenodd" d="M34 28V20Q34 10 44 10H56Q66 10 66 20V28H84Q94 28 94 38V80Q94 90 84 90H16Q6 90 6 80V38Q6 28 16 28ZM42 28H58V21Q58 18 55 18H45Q42 18 42 21Z" />,
    depan: (
      <>
        <path fill="#793eff" fillRule="evenodd" d="M34 28V20Q34 10 44 10H56Q66 10 66 20V28H84Q94 28 94 38V80Q94 90 84 90H16Q6 90 6 80V38Q6 28 16 28ZM42 28H58V21Q58 18 55 18H45Q42 18 42 21Z" />
        <path stroke="#170a36" strokeWidth="5" d="M6 56H94" />
        <rect x="41" y="47" width="18" height="18" rx="4" fill="#fff" />
      </>
    ),
  },
};

const LAPIS = Array.from({ length: 10 }, (_, i) => i);

export default function Ikon3D({ jenis, className = "", mulai = 0 }: { jenis: keyof typeof IKON; className?: string; mulai?: number }) {
  const { sisi, bentuk, depan } = IKON[jenis];
  return (
    <div aria-hidden="true" className={`ikon3d ${className}`} style={{ "--mulai": `${mulai}s` } as React.CSSProperties}>
      <div className="ikon3d-badan">
        {LAPIS.map((i) => (
          <svg key={i} viewBox="0 0 100 100" fill={sisi} style={{ transform: `translateZ(${(i - 5) * 0.15}em)` }}>{bentuk}</svg>
        ))}
        <svg viewBox="0 0 100 100" fill="none" style={{ transform: "translateZ(0.75em)" }}>{depan}</svg>
      </div>
    </div>
  );
}
