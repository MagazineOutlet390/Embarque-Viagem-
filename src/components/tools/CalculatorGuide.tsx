import React from 'react';
import { articlesData } from '../../data/articles';
import { calculatorEditorial, type CalculatorKind } from '../../lib/calculatorEditorial';
import { getArticleSlugForLang, getPathForRoute } from '../../lib/seo';
import type { Language } from '../../types';

const budgetGuide = articlesData.find(article => article.id === 'como-calcular-custos-de-uma-viagem');

export function CalculatorGuide({ kind, language }: { kind: CalculatorKind; language: Language }) {
  const copy = calculatorEditorial[kind][language];
  const relatedTool = kind === 'route' ? 'calculator' : 'route-calculator';
  const faqHeading = { pt: 'Perguntas frequentes', es: 'Preguntas frecuentes', en: 'Frequently asked questions' };

  return (
    <section aria-labelledby="calculator-guide" className="mx-auto my-10 max-w-4xl space-y-7 px-4 pb-8 text-[#16283F] sm:px-6">
      <h2 id="calculator-guide" className="font-editorial text-3xl sm:text-4xl">{copy.heading}</h2>
      {copy.sections.map(([heading, paragraph]) => (
        <div key={heading} className="space-y-2">
          <h3 className="font-editorial text-xl sm:text-2xl">{heading}</h3>
          <p className="leading-relaxed">{paragraph}</p>
        </div>
      ))}
      <h2 className="font-editorial text-2xl">{faqHeading[language]}</h2>
      {copy.faq.map(([question, answer]) => (
        <div key={question} className="space-y-2">
          <h3 className="font-semibold">{question}</h3>
          <p className="leading-relaxed">{answer}</p>
        </div>
      ))}
      <ul className="space-y-3">
        <li><a className="underline underline-offset-4" href={getPathForRoute(relatedTool, undefined, language)}>{copy.related}</a></li>
        {budgetGuide && <li><a className="underline underline-offset-4"
          href={getPathForRoute('article', getArticleSlugForLang(budgetGuide, language), language, budgetGuide)}>{copy.guide}</a></li>}
      </ul>
    </section>
  );
}
