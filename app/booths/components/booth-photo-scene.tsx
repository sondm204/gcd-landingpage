"use client";

import { useCopy } from "@/i18n/copy";

const routes = [
  "M1320 1015V675Q1320 653 1298 653H683",
  "M645 695V330Q645 307 668 307H690",
  "M493 727V398Q493 385 480 385H398",
];

export default function BoothPhotoScene({ markerId, onImageError }: { markerId: string; onImageError: () => void }) {
  const t = useCopy();

  return <g pointerEvents="none">
    <image href="/images/booth-venue-illustration-v2.webp" x="0" y="0" width="1448" height="1086" aria-hidden="true" onError={onImageError} />
    {/* Six cultural tents share the existing artwork and precise interactive bounds. */}
    <svg x="65" y="242" width="433" height="297" viewBox="80 550 300 200" preserveAspectRatio="none" overflow="hidden" aria-hidden="true">
      <image href="/images/booth-venue-illustration-v2.webp" width="1448" height="1086" />
    </svg>
    {[242,422].flatMap(y => [104,235,366].map(x => <svg key={`${x}-${y}`} x={x} y={y} width="135" height="103" viewBox="104 242 135 103" overflow="hidden" aria-hidden="true">
      <image href="/images/booth-venue-illustration-v2.webp" width="1448" height="1086" />
    </svg>))}
    <g className="booth-photo-hall-signs">
      <text x="724" y="85" fontSize="39" fill="#fff">{t("HỘI TRƯỜNG")}</text>
      <text x="550" y="142" fontSize="21">{t("Cửa")} 1</text>
      <text x="899" y="142" fontSize="21">{t("Cửa")} 2</text>
      <text x="724" y="128" fontSize="21">Backdrop<tspan x="724" dy="24">GCD</tspan></text>
      <text x="585" y="723" fontSize="17" fill="#891f34">{t("THẢM ĐỎ · CỬA 1")}</text>
      <text x="1305" y="582" fontSize="23">{t("boothMapCheckin")}</text>
    </g>
    <g className="booth-photo-floor-labels">
      <text x="117" y="234" fill="#075849">{t("boothMapCultureZone")}</text>
      <text x="680" y="320" fill="#634313">{t("boothMapSponsorZone")}</text>
      <text x="170" y="380" fontSize="18" fill="#075849">{t("boothMapWaiting")}<tspan x="170" dy="22">{t("boothMapExperience")}</tspan></text>
      <text x="1339" y="693" textAnchor="end" fill="#075849">{t("LỐI VÀO")}</text>
    </g>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" aria-label={t("Hướng tham quan gợi ý")}>
      {routes.map(path => <path key={path} d={path} className="booth-flow-underlay" />)}
      {routes.map((path,index) => <path key={path} d={path} className={index<2 ? "booth-flow-route" : "booth-flow-culture"} markerEnd={`url(#${markerId}-${index<2 ? "flow" : "visit"})`} />)}
      <path d="M1320 905v-35M1320 780v-35M1040 653h-35M835 653h-35M645 510v-35" className="booth-flow-route" markerEnd={`url(#${markerId}-flow)`} />
      <path d="M493 546v-30" className="booth-flow-culture" markerEnd={`url(#${markerId}-visit)`} />
      <path d="M300 355v65M300 420v-65" className="booth-flow-culture-link" markerEnd={`url(#${markerId}-culture)`} />
      {[[1320,905,-90],[1320,780,-90],[1040,653,180],[835,653,180],[683,653,180],[645,510,-90]].map(([x,y,angle]) => <path key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle})`} d="M-17-12 8 0-17 12Z" className="booth-flow-arrow" />)}
    </g>
    <path d="M575 682 568 246" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" markerEnd={`url(#${markerId}-carpet)`} aria-label={t("Thảm đỏ đi thẳng vào Cửa 1")} />
  </g>;
}
