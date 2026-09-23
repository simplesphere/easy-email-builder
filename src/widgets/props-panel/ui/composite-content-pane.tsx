import type { FooterBlock, ProductBlock, QuoteBlock } from '@features/editor';
import { useTranslations } from '@shared/lib/i18n';
import { Field, Input, Section, Textarea } from '@shared/ui';
import type { BlockUpdater } from '../model/types';

export function ProductContent({ block, update }: { block: ProductBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <Field label={t('productImage')} stacked>
        <Input
          value={block.image}
          placeholder="https://..."
          onChange={(event) => update({ image: event.target.value })}
        />
      </Field>
      <Field label={t('productTitle')} stacked>
        <Input value={block.title} onChange={(event) => update({ title: event.target.value })} />
      </Field>
      <Field label={t('productDescription')} stacked>
        <Textarea
          rows={3}
          value={block.description}
          onChange={(event) => update({ description: event.target.value })}
        />
      </Field>
      <Field label={t('productPrice')} stacked>
        <Input value={block.price} onChange={(event) => update({ price: event.target.value })} />
      </Field>
      <Field label={t('productButton')} stacked>
        <Input
          value={block.buttonText}
          onChange={(event) => update({ buttonText: event.target.value })}
        />
      </Field>
      <Field label={t('linkUrl')} stacked>
        <Input
          value={block.url}
          placeholder="https://..."
          onChange={(event) => update({ url: event.target.value })}
        />
      </Field>
    </Section>
  );
}

export function QuoteContent({ block, update }: { block: QuoteBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <Field label={t('quoteText')} stacked>
        <Textarea
          rows={4}
          value={block.text}
          onChange={(event) => update({ text: event.target.value })}
        />
      </Field>
      <Field label={t('quoteAuthor')} stacked>
        <Input value={block.author} onChange={(event) => update({ author: event.target.value })} />
      </Field>
      <Field label={t('quoteRole')} stacked>
        <Input value={block.role} onChange={(event) => update({ role: event.target.value })} />
      </Field>
      <Field label={t('quoteAvatar')} stacked>
        <Input
          value={block.avatar}
          placeholder="https://..."
          onChange={(event) => update({ avatar: event.target.value })}
        />
      </Field>
    </Section>
  );
}

export function FooterContent({ block, update }: { block: FooterBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <Field label={t('footerCompany')} stacked>
        <Input
          value={block.company}
          onChange={(event) => update({ company: event.target.value })}
        />
      </Field>
      <Field label={t('footerAddress')} stacked>
        <Input
          value={block.address}
          onChange={(event) => update({ address: event.target.value })}
        />
      </Field>
      <Field label={t('footerNote')} stacked>
        <Textarea
          rows={3}
          value={block.note}
          onChange={(event) => update({ note: event.target.value })}
        />
      </Field>
      <Field label={t('footerUnsubscribe')} stacked>
        <Input
          value={block.unsubscribeText}
          onChange={(event) => update({ unsubscribeText: event.target.value })}
        />
      </Field>
      <Field label={t('footerViewInBrowser')} stacked>
        <Input
          value={block.viewInBrowserText}
          onChange={(event) => update({ viewInBrowserText: event.target.value })}
        />
      </Field>
    </Section>
  );
}
