import type { Metadata } from "next";
import type { ReactNode } from "react";
import content from "@/plus/content.json";
import { siteUrl } from "@/lib/site-metadata";
import { AcademyHeader, Framework, Ecosystem, ReadinessChecklist } from "./workbook";
import styles from "./academy.module.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const path = `${locale === "en" ? "/en" : ""}/ed-khong-co-don`;
  return {
    metadataBase: siteUrl,
    title: content.meta.title,
    description: content.meta.subtitle,
    alternates: { canonical: path },
    openGraph: { title: content.meta.title, description: content.meta.subtitle, url: path, type: "website", locale: "vi_VN", siteName: "JCI Thăng Long", images: [{ url: `${path}/opengraph-image`, width: 1200, height: 630, alt: content.hero.headline }] },
    twitter: { card: "summary_large_image", title: content.meta.title, description: content.meta.subtitle, images: [`${path}/opengraph-image`] },
  };
}

function Section({ id, title, intro, children, tone = "plain" }: { id: string; title: string; intro?: string; children: ReactNode; tone?: "plain" | "soft" | "dark" }) {
  return <section id={id} aria-labelledby={`${id}-title`} className={`${styles.section} ${styles[tone]}`}>
    <div className={styles.container}>
      <div className={styles.sectionHeading}><h2 id={`${id}-title`}>{title}</h2>{intro && <p>{intro}</p>}</div>
      {children}
    </div>
  </section>;
}

function BulletList({ items }: { items: string[] }) {
  return <ul className={styles.bullets}>{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

export default function AcademyPage() {
  const scope = content.step1_scopeAndPlan;
  const ved = content.step2_vedStrategy;
  const proposals = content.step4_itemProposals;
  const meetings = content.step5_weeklyMeetings;
  const standards = content.jciStandardsAndLegacy;
  return <div className={styles.page} lang="vi">
    <a href="#academy-main" className={styles.skipLink}>Đến nội dung chính</a>
    <AcademyHeader />
    <main id="academy-main" tabIndex={-1}>
      <section className={styles.hero} aria-labelledby="academy-title">
        <div className={`${styles.container} ${styles.heroGrid}`}>
          <div>
            <p className={styles.heroBadge}>{content.hero.badge}</p>
            <h1 id="academy-title">{content.hero.headline}</h1>
            <p className={styles.heroLead}>{content.hero.description}</p>
            <div className={styles.actions}>
              <a href="#action-framework" className={styles.primaryButton}>Khám phá lộ trình 6 bước</a>
              <a href="#checklist" className={styles.lightButton}>Mở checklist ED</a>
            </div>
            <p className={styles.readingTime}>Dành cho ED, VED, Trưởng ban và Excom / LBOD · {content.meta.recommendedDuration}</p>
          </div>
          <aside className={styles.conductor} aria-label="ED kết nối đội ngũ và hệ sinh thái Chapter">
            <div className={styles.conductorTop}><span>Excom & LBOD</span><small>Định hướng · bảo trợ</small></div>
            <div className={styles.conductorCore}><strong>ED + VED</strong><span>Kết nối để cùng dẫn dắt</span></div>
            <div className={styles.conductorTeams}>{content.step3_ecosystem.committees.map(team => <span key={team.id}>{team.name.replace("Ban ", "")}</span>)}</div>
            <p>Một đội ngũ. Chung một mục tiêu.</p>
          </aside>
        </div>
        <div className={`${styles.container} ${styles.stats}`}>{content.hero.stats.map(stat => <div key={stat.value}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}</div>
      </section>

      <Section id="tu-duy" title={content.mindset.sectionTitle} intro={content.mindset.sectionSubtitle}>
        <div className={styles.threeColumns}>{content.mindset.traps.map(trap => <article className={styles.quietCard} key={trap.title}><h3>{trap.title}</h3><p>{trap.description}</p></article>)}</div>
        <div className={styles.mindsetShift}><span>{content.mindset.shift.from}</span><span aria-hidden="true">→</span><strong>{content.mindset.shift.to}</strong></div>
        <blockquote className={styles.quote}>{content.mindset.shift.principle}</blockquote>
      </Section>

      <Section id="action-framework" title={content.actionFramework.title} intro="Chọn từng bước để xem trọng tâm và kết quả cần hoàn thành." tone="soft">
        <p className={styles.parallelNote}>{content.actionFramework.note}</p>
        <Framework steps={content.actionFramework.steps} />
      </Section>

      <Section id="cap-do" title="Đúng cấp độ, rõ kế hoạch" intro="Bắt đầu từ nhu cầu thật, rồi chọn quy mô phù hợp với nguồn lực Chapter.">
        <h3 className={styles.subheading}>4 Lĩnh vực Cơ hội</h3>
        <ul className={styles.opportunities}>{scope.areasOfOpportunity.map(area => <li key={area}>{area}</li>)}</ul>
        <div className={styles.threeColumns}>{scope.levels.map(level => <article key={level.name} className={`${styles.levelCard} ${level.recommended ? styles.recommended : ""}`}>
          <p className={styles.levelLabel}>{level.viLabel}</p><h3>{level.name}</h3><p>{level.scale}</p><div className={styles.cardDivider}><strong>Cách phối hợp</strong><p>{level.coordination}</p></div>
        </article>)}</div>
        <div className={styles.twoColumns}>{Object.values(scope.documents).map(doc => <article className={styles.documentCard} key={doc.title}><p className={styles.documentQuestion}>{doc.question}</p><h3>{doc.title}</h3><BulletList items={doc.items} /></article>)}</div>
      </Section>

      <Section id="ved" title={ved.title} intro={ved.rule} tone="dark">
        <div className={styles.twoColumns}><div><h3 className={styles.subheading}>Chọn người đồng hành</h3><BulletList items={ved.criteria} /></div><div><h3 className={styles.subheading}>Cùng tháo gỡ nút thắt</h3><BulletList items={ved.benefits} /></div></div>
      </Section>

      <Section id="he-sinh-thai" title={content.step3_ecosystem.title} intro={content.step3_ecosystem.subtitle}>
        <div className={styles.axes}><div><strong>Governance · Bảo trợ</strong><span>Excom & LBOD định hướng, phê duyệt, hỗ trợ nguồn lực.</span></div><span aria-hidden="true">↕</span><div><strong>Operations · Vận hành</strong><span>ED & VED kết nối 5 ban, triển khai và chịu trách nhiệm tiến độ.</span></div></div>
        <Ecosystem data={content.step3_ecosystem} />
      </Section>

      <Section id="van-hanh" title={proposals.title} intro={proposals.why} tone="soft">
        <div className={styles.threeColumns}>{proposals.sixClarities.map(item => <article className={styles.clarityCard} key={item.no}><span>{item.no}</span><h3>{item.label}</h3><p>{item.detail}</p></article>)}</div>
      </Section>

      <Section id="hop-tuan" title={meetings.title} intro={meetings.framework}>
        <div className={styles.twoColumns}>{meetings.tiers.map(tier => <article className={styles.documentCard} key={tier.tier}><p className={styles.duration}>{tier.duration}</p><h3>{tier.tier}</h3><p><strong>Thành phần:</strong> {tier.participants}</p><p>{tier.focus}</p></article>)}</div>
        <ol className={styles.cadence}>{meetings.cadence.map(day => <li key={day.day}><strong>{day.day}</strong><p>{day.action}</p></li>)}</ol>
        <div className={styles.trafficLights}>{meetings.trafficLight.map((light, i) => <div key={light.status} className={[styles.onTrack, styles.atRisk, styles.blocked][i]}><strong>{light.status}</strong><p>{light.meaning}</p></div>)}</div>
      </Section>

      <Section id="chuan-jci" title="Giữ chuẩn trong từng chi tiết" intro="Quy trình tốt đi cùng trải nghiệm an toàn, nhất quán và đúng tinh thần JCI." tone="soft">
        <div className={styles.threeColumns}>{standards.pillars.map(pillar => <article className={styles.quietCard} key={pillar.title}><h3>{pillar.title}</h3><p>{pillar.detail}</p></article>)}</div>
        <h3 className={styles.subheading}>Đánh giá tác động và để lại di sản</h3>
        <div className={styles.threeColumns}>{standards.impacts.map(impact => <article className={styles.impact} key={impact.level}><h4>{impact.level}</h4><p>{impact.detail}</p></article>)}</div>
        <p className={styles.handoff}>Khép lại dự án bằng báo cáo PMG/CPG Phase 2, quyết toán, tri ân BTC và bàn giao hồ sơ cho Chapter.</p>
      </Section>

      <Section id="workshop" title="Đưa khung điều phối vào thực tế" intro={content.workshop.scenario}>
        <ol className={styles.workshopQuestions}>{content.workshop.questions.map(question => <li key={question}>{question}</li>)}</ol>
      </Section>

      <Section id="checklist" title="Bạn đã sẵn sàng dẫn dắt?" intro="Đánh dấu những việc đã hoàn thành. Tiến độ được lưu trên trình duyệt của bạn." tone="soft">
        <ReadinessChecklist items={content.checklist} />
      </Section>
      <div className={styles.closing}><div className={styles.container}><blockquote>{content.closingQuote}</blockquote><a href="#academy-title">Về đầu trang ↑</a></div></div>
    </main>
    <footer className={styles.footer}><div className={styles.container}><span>ED Không Cô Đơn · JCI Thăng Long</span><a href="https://jcithanglong.vn/" target="_blank" rel="noopener noreferrer">Tìm hiểu JCI Thăng Long ↗</a></div></footer>
  </div>;
}
