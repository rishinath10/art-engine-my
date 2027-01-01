import { AskUs } from '../components/AskUs';
import { Block } from '../components/Block';
import { Faqs } from '../components/Faqs';
import { PageShell } from '../components/PageShell';
import { faqGroups } from '../data/faq';

export function Questions() {
  return (
    <PageShell
      eyebrow="Good to know"
      title={
        <>
          Questions,
          <br />
          <span className="italic">answered plainly</span>
        </>
      }
      intro="What people ask us before they start: prices, timing, what we need from you, and what happens afterwards."
      nextId="start-a-project"
    >
      <div className="[&>section:first-child]:mt-0">
        {faqGroups.map((group) => (
          <Block key={group.title} title={group.title}>
            <div className="text-navy">
              <Faqs faqs={group.faqs} />
            </div>
          </Block>
        ))}
        <Block title="Something else?" intro="Ask us directly. You will get a person, not a form letter.">
          <AskUs about="something not on your questions page" />
        </Block>
      </div>
    </PageShell>
  );
}
