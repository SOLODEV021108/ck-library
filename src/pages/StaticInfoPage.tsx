import React from 'react';

interface StaticInfoPageProps {
  title: string;
  subtitle: string;
  sections: Array<{ heading: string; body: string }>;
}

export const StaticInfoPage: React.FC<StaticInfoPageProps> = ({ title, subtitle, sections }) => {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="editorial-title text-3xl sm:text-4xl font-semibold text-white">{title}</h1>
        <p className="text-sm text-[#A1A1AA]">{subtitle}</p>
      </div>
      <div className="space-y-6">
        {sections.map((s) => (
          <div key={s.heading} className="rounded-2xl border border-[#292930] bg-[#141418] p-6 space-y-2">
            <h2 className="text-base font-semibold text-white">{s.heading}</h2>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
