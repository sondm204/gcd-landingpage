"use client";
import { useCopy, useLocalizedData } from "@/i18n/copy";
import Image from "next/image";
type Sponsor = {
  name: string;
  website?: string;
  logo?: string;
  logoSize?: [number, number];
  mark: string;
  kind: string;
};


const sponsorsSource: Sponsor[] = [
  { name: "Phòng khám Đa Khoa Quốc Tế An Phú", website: "https://pkanphu.com/", logo: "/images/sponsors/anphu-logo.png", logoSize: [300, 127], mark: "AN PHÚ", kind: "Nhà tài trợ Kim Cương" },
  { name: "UNIQUE OOH", website: "https://uniquevietnam.vn/", logo: "/images/sponsors/unique-logo.png", logoSize: [1400, 580], mark: "UNIQUE OOH", kind: "Nhà tài trợ Vàng" },
  { name: "Ezgift", logo: "/images/sponsors/ezgift-logo.jpg", logoSize: [1400, 580],  mark: "Ezgift", kind: "Nhà tài trợ Bạc" },
  { name: "Gobranding", website: "https://gobranding.com.vn/", logo: "/images/sponsors/gobranding-logo.png", logoSize: [250, 52], mark: "Gobranding", kind: "Nhà tài trợ Đồng hành" },
  { name: "MIRA", website: "https://mira.com.vn/", logo: "/images/sponsors/mira-logo.png", logoSize: [200, 80], mark: "MIRA", kind: "Nhà tài trợ Đồng hành" },
  { name: "Ogadin", website: "https://www.facebook.com/ogadin.store/", logo: "/images/sponsors/ogadin-logo.jpg", logoSize: [200, 80], mark: "Ogadin", kind: "Nhà tài trợ Đồng hành" },
];

export default function SponsorsSection() {
  const t = useCopy();
  const sponsors = useLocalizedData(sponsorsSource);
  return (
    <section id="nha-tai-tro" className="sponsors-section section-pad" aria-labelledby="sponsors-title">
      <div className="sponsors-heading">
        <div data-reveal>
          <span className="eyebrow">{t("Những người bạn đồng hành")}</span>
          <h2 id="sponsors-title">{t("Di sản được nối dài")}<br />{t("bởi")} <em>{t("những bàn tay chung sức.")}</em></h2>
        </div>
        <p data-reveal data-reveal-delay="110">{t("Mỗi sự đồng hành mở thêm một lối để câu chuyện văn hóa Việt chạm đến nhiều người hơn.")}</p>
      </div>

      <div className="sponsors-rule" aria-hidden="true"><span>✳</span><span>{t("ĐỒNG HÀNH CÙNG HÀNH TRÌNH")}</span><span>✳</span></div>

      <div className="sponsor-tiers">{[...new Set(sponsors.map(s=>s.kind))].map((kind,index)=><div className="sponsor-tier" data-tier={index} key={kind}><h3>{kind}</h3><div>{sponsors.filter(s=>s.kind===kind).map(sponsor=>{const Tag=sponsor.website?'a':'div';return <Tag className="sponsor-tier-logo" key={sponsor.name} href={sponsor.website} target={sponsor.website?'_blank':undefined} rel="noopener noreferrer" title={sponsor.name}>{sponsor.logo?<Image src={sponsor.logo} alt={sponsor.name} width={300} height={140} sizes="(max-width:600px) 40vw, 220px"/>:<strong>{sponsor.mark}</strong>}</Tag>;})}</div></div>)}</div>

      <div className="sponsors-tail" aria-hidden="true"><span>{t("DI SẢN ĐƯỢC TIẾP NỐI")}</span><span>✳</span><span>{t("BỞI CHÚNG TA")}</span></div>
    </section>
  );
}
