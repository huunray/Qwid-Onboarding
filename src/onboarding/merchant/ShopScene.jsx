/* The merchant's shop, drawn flat in the brand colours. While final checks run the
   shutter is down; when the merchant goes live it rolls up and the lights come on. */

const FLAGS = ["#0092FF", "#FFC93C", "#FF7A59", "#12A97B", "#0092FF", "#FFC93C", "#FF7A59", "#12A97B", "#0092FF"];

export default function ShopScene({ open, name }) {
  return (
    <svg className={"mc-shop" + (open ? " is-open" : "")} viewBox="0 0 480 380" role="img" aria-label={open ? name + ", open for business" : name + ", shutter down, getting ready to open"}>
      <defs>
        <clipPath id="shopWindow"><rect x="112" y="186" width="170" height="112" rx="4" /></clipPath>
      </defs>
      {/* backdrop */}
      <circle className="mc-shop-sun" cx="240" cy="186" r="160" />
      <g className="mc-shop-hill"><path d="M22 330c0-52 34-78 66-78s46 26 52 78z" /><path d="M352 330c4-66 36-92 62-92s52 30 52 92z" /></g>
      <g className="mc-shop-cloud"><path d="M50 104a13 13 0 0 1 13-13 19 19 0 0 1 36-4 15 15 0 0 1 18 17z" /><path d="M374 78a11 11 0 0 1 11-11 16 16 0 0 1 30-3 12 12 0 0 1 15 14z" /></g>

      {/* building */}
      <rect x="86" y="112" width="308" height="218" rx="8" fill="#F7FAFF" />
      <rect x="86" y="306" width="308" height="24" fill="#D6E3F5" />
      <rect x="76" y="100" width="328" height="20" rx="6" fill="#0B2A5E" />

      {/* window: the shop behind the shutter */}
      <rect x="106" y="180" width="182" height="124" rx="7" fill="#0B2A5E" />
      <g clipPath="url(#shopWindow)">
        <rect x="112" y="186" width="170" height="112" fill="#FFE9B8" />
        <path d="M112 216h170M112 246h170" stroke="#E2B765" strokeWidth="4" />
        <g><rect x="122" y="198" width="14" height="16" fill="#0092FF" /><rect x="139" y="194" width="10" height="20" fill="#FF7A59" /><rect x="152" y="200" width="16" height="14" fill="#12A97B" /><rect x="204" y="196" width="12" height="18" fill="#FFC93C" /><rect x="219" y="200" width="18" height="14" fill="#0B63C9" /><rect x="244" y="194" width="11" height="20" fill="#FF7A59" /></g>
        <g><circle cx="132" cy="236" r="8" fill="#FFC93C" /><rect x="146" y="226" width="20" height="18" rx="2" fill="#0B63C9" /><rect x="238" y="224" width="12" height="20" fill="#12A97B" /><rect x="254" y="230" width="18" height="14" fill="#0092FF" /></g>
        {/* shopkeeper */}
        <g><path d="M174 298v-26c0-12 8-20 20-20s20 8 20 20v26z" fill="#0092FF" /><path d="M184 298v-32h20v32z" fill="#fff" /><circle cx="194" cy="236" r="13" fill="#8A5A3C" /><path d="M180 235a14 14 0 0 1 28 0c-4-6-9-8-14-8s-10 2-14 8z" fill="#2A1A14" /></g>
        {/* counter and card reader */}
        <rect x="112" y="280" width="170" height="20" fill="#C98B45" />
        <g transform="rotate(-6 240 270)"><rect x="228" y="256" width="24" height="28" rx="4" fill="#0B1F3F" /><rect x="232" y="260" width="16" height="10" rx="2" fill="#7DE0B8" /><path d="M233 275h3M239 275h3M245 275h3" stroke="#fff" strokeWidth="2" /></g>
        {/* shutter */}
        <g className="mc-shop-shutter">
          <rect x="112" y="186" width="170" height="112" fill="#AFC3DE" />
          <path d="M112 197h170M112 208h170M112 219h170M112 230h170M112 241h170M112 252h170M112 263h170M112 274h170M112 285h170" stroke="#8FA8C9" strokeWidth="2.5" />
          <rect x="112" y="289" width="170" height="9" fill="#6F8BB0" /><rect x="186" y="291" width="22" height="4" rx="2" fill="#0B2A5E" />
        </g>
      </g>

      {/* door */}
      <rect x="306" y="180" width="68" height="150" rx="6" fill="#0B2A5E" />
      <rect className="mc-shop-glass" x="313" y="188" width="54" height="104" rx="3" />
      <path d="M320 282l34-60" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
      <circle cx="318" cy="304" r="4" fill="#FFC93C" />
      <g className="mc-shop-sign"><path d="M326 218l14-10 14 10" fill="none" stroke="#0B1F3F" strokeWidth="2" /><rect x="318" y="217" width="44" height="21" rx="4" /><text x="340" y="232" textAnchor="middle">{open ? "OPEN" : "SOON"}</text></g>

      {/* awning */}
      <path d="M92 146h296l14 26H78z" fill="#0092FF" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const x = 78 + i * 36;
        const fill = i % 2 ? "#fff" : "#0092FF";
        return <g key={i}>{i % 2 ? <path d={`M${92 + i * 32.9} 146h32.9l${(x + 36) - (92 + (i + 1) * 32.9)} 26h-36z`} fill="#fff" /> : null}<path d={`M${x} 172h36v6a18 14 0 0 1-36 0z`} fill={fill} /></g>;
      })}
      <path d="M78 172h324" stroke="#0B2A5E" strokeOpacity=".12" strokeWidth="3" />

      {/* name board */}
      <rect x="128" y="62" width="224" height="46" rx="9" fill="#0B2A5E" />
      <rect x="133" y="67" width="214" height="36" rx="6" fill="none" stroke="#3E6CB8" strokeWidth="1.5" />
      <text className="mc-shop-name" x="240" y="92" textAnchor="middle">{name}</text>

      {/* bunting, only when open */}
      <g className="mc-shop-bunting">
        <path d="M50 16Q240 60 430 16" fill="none" stroke="#0B2A5E" strokeWidth="1.5" strokeOpacity=".5" />
        {FLAGS.map((c, i) => {
          const t = (i + 0.5) / FLAGS.length;
          const x = 50 + 380 * t;
          const y = (1 - t) ** 2 * 16 + 2 * t * (1 - t) * 60 + t * t * 16;
          return <path key={i} d={`M${x - 9} ${y}h18l-9 17z`} fill={c} />;
        })}
      </g>

      {/* pavement, plants */}
      <rect x="20" y="328" width="440" height="8" rx="4" fill="#0B2A5E" />
      {[96, 292].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}><path d="M-3 306c-12-6-14-20-8-28 8 4 12 14 11 24 2-14 8-22 16-24 4 12-2 24-12 28z" fill="#12A97B" /><path d="M-10 306h20l-3 22H-7z" fill="#FF7A59" /></g>
      ))}

      {/* a customer's phone: paid */}
      <g className="mc-shop-phone">
        <g transform="rotate(8 420 240)">
          <rect x="388" y="176" width="66" height="126" rx="13" fill="#0B1F3F" /><rect x="393" y="181" width="56" height="116" rx="9" fill="#fff" />
          <circle cx="421" cy="222" r="17" fill="#12A97B" /><path d="m413 222 6 6 11-12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <text x="421" y="258" textAnchor="middle">Paid</text><rect x="404" y="268" width="34" height="5" rx="2.5" fill="#D6E3F5" /><rect x="410" y="278" width="22" height="5" rx="2.5" fill="#D6E3F5" />
        </g>
      </g>
      {/* clipboard: checks in hand */}
      <g className="mc-shop-clip">
        <g transform="rotate(-7 66 260)"><rect x="34" y="206" width="66" height="90" rx="7" fill="#C98B45" /><rect x="40" y="215" width="54" height="75" rx="3" fill="#fff" /><rect x="54" y="200" width="26" height="13" rx="4" fill="#0B2A5E" />
          <path d="m46 231 3.5 3.5 6-7M46 249l3.5 3.5 6-7" fill="none" stroke="#12A97B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx="51" cy="269" r="4.5" fill="none" stroke="#9FB2CC" strokeWidth="2.5" />
          <path d="M62 231h24M62 249h24M62 269h18" stroke="#D0DBEA" strokeWidth="5" strokeLinecap="round" /></g>
      </g>
    </svg>
  );
}
