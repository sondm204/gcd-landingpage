"use client";
import { useCopy, useLocalizedData } from "@/i18n/copy";


import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Lotus } from "./ornaments";

type Sponsor = {
  name: string;
  website?: string;
  logo?: string;
  logoSize?: [number, number];
  mark: string;
  kind: string;
};

type SponsorSlide = {
  title: string;
  description: string;
  label: string;
  media: { type: "image" | "video"; src: string; alt?: string; fit?: "cover" | "contain" };
};

// Bổ sung logo/website đã xác minh tại đây cho các thương hiệu còn thiếu.
const sponsorsSource: Sponsor[] = [
  { name: "Phòng khám Đa Khoa Quốc Tế An Phú", website: "https://pkanphu.com/", logo: "/images/sponsors/anphu-logo.png", logoSize: [300, 127], mark: "AN PHÚ", kind: "Nhà tài trợ Kim Cương" },
  { name: "UNIQUE OOH", website: "https://uniquevietnam.vn/", logo: "/images/sponsors/unique-logo.png", logoSize: [1400, 580], mark: "UNIQUE OOH", kind: "Nhà tài trợ Vàng" },
  { name: "Ezgift", logo: "/images/sponsors/ezgift-logo.jpg", logoSize: [1400, 580],  mark: "Ezgift", kind: "Nhà tài trợ Bạc" },
  { name: "Gobranding", website: "https://gobranding.com.vn/", logo: "/images/sponsors/gobranding-logo.png", logoSize: [250, 52], mark: "Gobranding", kind: "Nhà tài trợ Đồng hành" },
  { name: "MIRA", website: "https://mira.com.vn/", logo: "/images/sponsors/mira-logo.png", logoSize: [200, 80], mark: "MIRA", kind: "Nhà tài trợ Đồng hành" },
  { name: "Ogadin", website: "https://www.facebook.com/ogadin.store/", logo: "/images/sponsors/ogadin-logo.jfif", logoSize: [200, 80], mark: "Ogadin", kind: "Nhà tài trợ Đồng hành" },
  { name: "VPE Đàm Tính", mark: "VPE Đàm Tính", kind: "Nhà tài trợ Đồng hành" },
  { name: "LDir Mừng", logo: "/images/sponsors/veogo-logo.jpg", mark: "LDir Mừng", kind: "Nhà tài trợ Đồng hành" },
];

// Có thể thêm { type: "video", src: "/sponsors/ten-video.mp4" } vào media.
const slidesSource: SponsorSlide[] = [
  {
    title: "Phòng khám Đa Khoa Quốc Tế An Phú",
    description: "Nhà tài trợ Kim Cương đồng hành cùng Global Citizens Day 2026.",
    label: "NHÀ TÀI TRỢ KIM CƯƠNG",
    media: { type: "image", src: "/images/sponsors/anphu.jpg", alt: "Đội ngũ Phòng khám Đa Khoa Quốc Tế An Phú" },
  },
  {
    title: "UNIQUE OOH",
    description: "Nhà tài trợ Vàng đồng hành cùng Global Citizens Day 2026.",
    label: "NHÀ TÀI TRỢ VÀNG",
    media: { type: "image", src: "/images/sponsors/unique-banner.jpg", alt: "Hình ảnh giới thiệu UNIQUE OOH từ website chính thức" },
  },
  {
    title: "Ezgift",
    description: "Nhà tài trợ Bạc đồng hành cùng Global Citizens Day 2026.",
    label: "NHÀ TÀI TRỢ BẠC",
    media: { type: "image", src: "/images/sponsors/ezgift-logo.jpg", alt: "Logo Ezgift", fit: "contain" },
  },
  {
    title: "Gobranding",
    description: "Nhà tài trợ Đồng hành cùng Global Citizens Day 2026.",
    label: "NHÀ TÀI TRỢ ĐỒNG HÀNH",
    media: { type: "image", src: "/images/sponsors/gobranding_image.jpg", alt: "Gobranding" },
  },
  {
    title: "MIRA",
    description: "Nhà tài trợ Đồng hành cùng Global Citizens Day 2026.",
    label: "NHÀ TÀI TRỢ ĐỒNG HÀNH",
    media: { type: "image", src: "/images/sponsors/mira_image.webp", alt: "MIRA" },
  },
  {
    title: "Ogadin",
    description: "Nhà tài trợ Đồng hành cùng Global Citizens Day 2026.",
    label: "NHÀ TÀI TRỢ ĐỒNG HÀNH",
    media: { type: "image", src: "/images/sponsors/ogadin_image.jfif", alt: "Ogadin" },
  },
  {
    title: "VPE Đàm Tính",
    description: "Nhà tài trợ Đồng hành cùng Global Citizens Day 2026.",
    label: "NHÀ TÀI TRỢ ĐỒNG HÀNH",
    media: { type: "image", src: "/images/sponsors/VPETinh.png", alt: "VPE Đàm Tính", fit: "contain" },
  },
  {
    title: "LDir Mừng",
    description: "Nhà tài trợ Đồng hành cùng Global Citizens Day 2026.",
    label: "NHÀ TÀI TRỢ ĐỒNG HÀNH",
    media: { type: "image", src: "/images/sponsors/veogo-image.png", alt: "Logo LDir Mừng", fit: "contain" },
  },
];

export default function SponsorsSection() {
  const t = useCopy();
  const sponsors = useLocalizedData(sponsorsSource);
  const slides = useLocalizedData(slidesSource);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(media.matches);
    updateMotion();
    media.addEventListener("change", updateMotion);

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.1 });
    if (sectionRef.current) observer.observe(sectionRef.current);
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      media.removeEventListener("change", updateMotion);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (paused || !visible || !pageVisible || reducedMotion || slides.length < 2) return;
    const timer = window.setInterval(() => setCurrent((index) => (index + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [current, paused, visible, pageVisible, reducedMotion, slides.length]);

  const show = (index: number) => setCurrent((index + slides.length) % slides.length);
  const slide = slides[current];

  return (
    <section ref={sectionRef} id="nha-tai-tro" className="sponsors-section section-pad" aria-labelledby="sponsors-title">
      <div className="sponsors-heading">
        <div data-reveal>
          <span className="eyebrow">{t("Những người bạn đồng hành")}</span>
          <h2 id="sponsors-title">{t("Di sản được nối dài")}<br />{t("bởi")} <em>{t("những bàn tay chung sức.")}</em></h2>
        </div>
        <p data-reveal data-reveal-delay="110">{t("Mỗi sự đồng hành mở thêm một lối để câu chuyện văn hóa Việt chạm đến nhiều người hơn.")}</p>
      </div>

      <div className="sponsors-rule" aria-hidden="true"><span>✳</span><span>{t("ĐỒNG HÀNH CÙNG HÀNH TRÌNH")}</span><span>✳</span></div>

      <div className="sponsor-grid" aria-label={t("Danh sách nhà tài trợ")}>
        {sponsors.map((sponsor, index) => { const Card = sponsor.website ? "a" : "article"; return (
          <Card
            className="sponsor-card"
            key={sponsor.name}
            href={sponsor.website}
            target={sponsor.website ? "_blank" : undefined}
            rel="noopener noreferrer"
            aria-label={sponsor.website ? t("{v0} — mở website trong tab mới{v1}", { v0: sponsor.name, v1: "" }) : sponsor.name}
            data-reveal
            data-reveal-delay={String(index * 65)}
          >
            <span className="sponsor-card-index">0{index + 1} / 0{sponsors.length}</span>
            <span className="sponsor-logo-wrap">
              {sponsor.logo ? <Image className="sponsor-logo" src={sponsor.logo} alt={`Logo ${sponsor.name}`} width={sponsor.logoSize?.[0] || 750} height={sponsor.logoSize?.[1] || 500} sizes="(max-width: 600px) 40vw, 240px" /> : <span className="sponsor-text-mark" aria-hidden="true">{sponsor.mark}</span>}
            </span>
            <span className="sponsor-card-bottom"><span><strong>{sponsor.name}</strong><small>{sponsor.kind}</small></span>{sponsor.website && <span className="sponsor-card-arrow" aria-hidden="true">↗</span>}</span>
          </Card>
        ); })}
      </div>

      <div className="sponsor-feature" data-reveal onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
        <div className="sponsor-feature-media" data-fit={slide.media.fit || "cover"}>
          {slide.media.type === "image" ? (
            <Image key={slide.media.src} src={slide.media.src} alt={slide.media.alt || slide.title} fill sizes="(max-width: 800px) 100vw, 58vw" style={{ objectFit: slide.media.fit || "cover" }} />
          ) : (
            <video key={slide.media.src} src={slide.media.src} controls muted playsInline preload="metadata" aria-label={slide.title} onPlay={() => setPaused(true)} onEnded={() => setPaused(false)} />
          )}
          <span className="sponsor-media-label">{slide.label}</span>
        </div>
        <div className="sponsor-feature-copy">
          <div><span className="eyebrow">{t("CÂU CHUYỆN ĐỒNG HÀNH")}</span><Lotus /><div className="sponsor-feature-copy-content">{slides.map((item, index) => <div key={item.title} className="sponsor-slide-copy" aria-hidden={index !== current}><h3>{item.title}</h3><p>{item.description}</p></div>)}</div></div>
          <div className="sponsor-slider-controls">
            <span className="sponsor-slide-count">0{current + 1} <span>/</span> 0{slides.length}</span>
            <div className="sponsor-slider-buttons">
              <button type="button" onClick={() => show(current - 1)} aria-label={t("Slide trước")}>←</button>
              <button type="button" onClick={() => show(current + 1)} aria-label={t("Slide tiếp theo")}>→</button>
            </div>
          </div>
        </div>
      </div>
      <div className="sponsors-tail" aria-hidden="true"><span>{t("DI SẢN ĐƯỢC TIẾP NỐI")}</span><span>✳</span><span>{t("BỞI CHÚNG TA")}</span></div>
    </section>
  );
}
