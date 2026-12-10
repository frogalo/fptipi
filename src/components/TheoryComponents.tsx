import React from 'react';
import { Link } from 'react-router-dom';

interface PageHeaderProps {
  subtitle: string;
  title: string;
  description: string;
}

/** "FPTiTI · … · część 2 / 5" → "Część 2 z 5 · " (the course name is already in the footer). */
function partLabel(subtitle: string) {
  const m = subtitle.match(/część (\d+) \/ (\d+)/i);
  return m ? `Część ${m[1]} z ${m[2]} · ` : '';
}

export function PageHeader({ subtitle, title, description }: PageHeaderProps) {
  return (
    <header className="page-header">
      <h1 className="page-title">{title}</h1>
      <p className="page-lede">
        {partLabel(subtitle)}
        {description}
      </p>
    </header>
  );
}

interface ExamBadgeInfo {
  label: string;
  route: string;
}

interface QuestionSectionProps {
  id: string;
  number: string | number;
  title: string;
  source?: string;
  isTier1?: boolean;
  examBadge?: ExamBadgeInfo;
  examBadges?: ExamBadgeInfo[];
  children: React.ReactNode;
}

const getBadgeIcon = (label: string, route: string): string => {
  const lowerLabel = label.toLowerCase();
  const lowerRoute = route.toLowerCase();
  
  if (lowerLabel.includes('zima') || lowerRoute.includes('term=z')) {
    return '❄️';
  }
  if (lowerLabel.includes('wrzesień') || lowerLabel.includes('wrzesien') || lowerRoute.includes('term=w') || lowerRoute.includes('term=p')) {
    return '🍁';
  }
  if (lowerLabel.includes('lato') || lowerRoute.includes('term=l')) {
    return '☀️';
  }
  return '☀️';
};

export function QuestionSection({
  id,
  number,
  title,
  source,
  isTier1 = false,
  examBadge,
  examBadges,
  children,
}: QuestionSectionProps) {
  return (
    <div className="relative mb-[26px]" id={id}>
      {examBadges && examBadges.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2 sm:mb-0 sm:absolute sm:-top-3 sm:right-4 sm:z-10 sm:justify-end">
          {examBadges.map((badge, idx) => (
            <Link
              key={idx}
              to={badge.route}
              className="font-mono text-[13px] text-amber bg-ink border border-amber/30 px-2.5 py-[5px] rounded-full whitespace-nowrap no-underline hover:bg-amber/15 hover:border-amber transition-all flex items-center gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
              title="Pytanie było na egzaminie — przejdź do arkusza"
            >
              <span aria-hidden="true">{getBadgeIcon(badge.label, badge.route)}</span>
              <span>{badge.label}</span>
              <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.5" fill="none" className="opacity-60">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </Link>
          ))}
        </div>
      )}
      {!examBadges && examBadge && (
        <Link
          to={examBadge.route}
          className="inline-flex mb-2 sm:mb-0 sm:absolute sm:-top-3 sm:right-4 sm:z-10 font-mono text-[13px] text-amber bg-ink border border-amber/30 px-2.5 py-[5px] rounded-full whitespace-nowrap no-underline hover:bg-amber/15 hover:border-amber transition-all flex items-center gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
          title="Pytanie było na egzaminie — przejdź do arkusza"
        >
          <span aria-hidden="true">{getBadgeIcon(examBadge.label, examBadge.route)}</span>
          <span>{examBadge.label}</span>
          <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.5" fill="none" className="opacity-60">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </Link>
      )}
      <section className="border border-line bg-panel rounded-2xl px-5 sm:px-[26px] py-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line pb-3 mb-4">
          <span
            className={`font-mono font-bold text-[17px] whitespace-nowrap ${
              isTier1 ? 'text-green' : 'text-muted'
            }`}
          >
            {number}
          </span>
          <h2 className="text-[22px] font-semibold leading-snug">{title}</h2>
          {source && (
            <span className="font-mono text-[13px] text-muted ml-auto whitespace-nowrap">
              {source}
            </span>
          )}
        </div>
        {children}
      </section>
    </div>
  );
}

interface TaskSectionProps {
  id: string;
  number: string;
  title: string;
  badge?: string;
  children: React.ReactNode;
}

export function TaskSection({
  id,
  number,
  title,
  badge,
  children,
}: TaskSectionProps) {
  return (
    <section className="border border-line bg-panel rounded-2xl px-5 sm:px-[26px] py-6 mb-[26px]" id={id}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line pb-3 mb-4">
        <span className="font-mono font-bold text-muted text-[17px] whitespace-nowrap">
          {number}
        </span>
        <h2 className="text-[22px] font-semibold leading-snug">{title}</h2>
        {badge && (
          <span className="font-mono text-[13px] text-muted ml-auto whitespace-nowrap">
            <span className="t1 font-mono font-bold text-on-accent bg-amber rounded-md px-[7px] py-px text-[14px] whitespace-nowrap">
              {badge}
            </span>
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

interface BlockFormulaProps {
  tex: string;
  tag?: string;
  color?: string;
}

export function BlockFormula({ tex, tag, color = 'amber' }: BlockFormulaProps) {
  return (
    <div className="bg-ink2 rounded-lg px-4 py-2.5 my-3 overflow-x-auto overflow-y-hidden" data-tone={color}>
      {tag && <span className="tag">{tag}</span>}
      {`\\[${tex}\\]`}
    </div>
  );
}
