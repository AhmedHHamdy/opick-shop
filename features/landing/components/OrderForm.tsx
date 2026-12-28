'use client';

import { ArrowRight, Check, Copy, LoaderCircle, MessageCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useId, useRef, useState, useTransition } from 'react';
import { Button, buttonVariants } from '@/shared/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/shared/components/ui/field';
import { Input } from '@/shared/components/ui/input';
import { NumberField } from '@/shared/components/ui/number-field';
import { Textarea } from '@/shared/components/ui/textarea';
import { cn } from '@/shared/lib/utils';
import { prepareOrder } from '../actions/prepare-order';
import { whatsappUrl } from '../constants/contact';
import {
  buildOrderMessage,
  type Customer,
  EMPTY_CUSTOMER,
  LIMITS,
  MAX_PRODUCTS,
  MAX_QUANTITY,
  type OrderErrors,
  type Product,
  validateOrder,
} from '../lib/order';
import { newProduct, useOrder } from './OrderProvider';

const LEGEND = 'mb-0 font-display leading-none font-normal text-plum uppercase data-[variant=legend]:text-2xl';

type OrderFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined }) => React.ReactNode;
};

function OrderField({ id, label, hint, error, className, children }: OrderFieldProps) {
  const noteId = `${id}-note`;
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={id} className="font-semibold text-ink">
        {label}
      </FieldLabel>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': error || hint ? noteId : undefined })}
      {error ? (
        <FieldError id={noteId}>{error}</FieldError>
      ) : (
        hint && (
          <FieldDescription id={noteId} className="text-ink/65">
            {hint}
          </FieldDescription>
        )
      )}
    </Field>
  );
}

export function OrderForm() {
  const t = useTranslations('Order');
  const locale = useLocale() as 'en' | 'ar';
  const baseId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const { products, setProducts, message, setMessage } = useOrder();
  const [customer, setCustomer] = useState<Customer>(EMPTY_CUSTOMER);
  const [errors, setErrors] = useState<OrderErrors>({});
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  const fieldId = (name: string) => `${baseId}-${name}`;
  const errorText = (name: string) => (errors[name] ? t(`errors.${errors[name]}`) : undefined);

  function clearError(name: string) {
    setErrors(current => {
      const { [name]: _cleared, ...rest } = current;
      return rest;
    });
  }

  function updateProduct(id: string, change: Partial<Product>) {
    setProducts(current => current.map(product => (product.id === id ? { ...product, ...change } : product)));
    if (change.link !== undefined) clearError(`link-${id}`);
  }

  function updateCustomer(field: keyof Customer, value: string) {
    setCustomer(current => ({ ...current, [field]: value }));
    clearError(field);
  }

  // Form and review have different heights, so bring the top of the card back into view
  function showCard() {
    requestAnimationFrame(() => {
      cardRef.current?.focus({ preventScroll: true });
      cardRef.current?.scrollIntoView({ block: 'start' });
    });
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isPending) return;

    const found = validateOrder(products, customer);
    setErrors(found);
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    startTransition(async () => {
      // Only the products and notes are sent to the server; the customer's details stay in the browser
      const { summary, shortLinks } = await prepareOrder({
        locale,
        notes: customer.notes,
        products: products.map(({ link, quantity, details }) => ({ link, quantity, details })),
      }).catch(() => ({ summary: null, shortLinks: [] }));

      setCopied(false);
      setMessage(
        buildOrderMessage({
          products,
          customer,
          summary,
          shortLinks,
          locale,
          labels: {
            heading: t('message.heading'),
            summary: t('message.summary'),
            products: t('message.products'),
            quantity: t('quantity'),
            details: t('details'),
            customer: t('message.customer'),
            name: t('name'),
            phone: t('phone'),
            city: t('city'),
            address: t('address'),
            notes: t('message.notes'),
          },
        })
      );
      showCard();
    });
  }

  async function copyMessage() {
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      // Some in-app browsers block the clipboard; the text on screen can still be selected
    }
  }

  return (
    <div
      ref={cardRef}
      tabIndex={-1}
      className="w-full scroll-mt-24 rounded-[2rem] bg-white p-5 text-start text-ink shadow-[0_30px_70px_-30px_rgb(55_27_98/0.55)] outline-none sm:p-9"
    >
      {message ? (
        <div role="status">
          <h3 className="font-display text-3xl leading-none font-normal text-plum uppercase">{t('reviewTitle')}</h3>
          <p className="mt-3 text-ink/70">{t('reviewLead')}</p>
          <div className="mt-6 max-h-[26rem] overflow-y-auto rounded-2xl bg-lilac p-5" data-lenis-prevent>
            <p dir="auto" className="text-[0.95rem] leading-relaxed break-words whitespace-pre-line select-text">
              {message.replaceAll('*', '')}
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={whatsappUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: 'whatsapp', size: 'pill-lg' }))}
            >
              <MessageCircle aria-hidden />
              {t('send')}
            </a>
            <Button
              variant="soft"
              size="pill-lg"
              onClick={() => {
                setMessage(null);
                showCard();
              }}
            >
              <Pencil aria-hidden />
              {t('edit')}
            </Button>
            <Button variant="soft" size="pill-lg" onClick={copyMessage}>
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
              {copied ? t('copied') : t('copy')}
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <FieldSet disabled={isPending} className="min-w-0 gap-0">
            <FieldLegend className={LEGEND}>{t('productsTitle')}</FieldLegend>
            <ul className="mt-5 space-y-4">
              {products.map((product, i) => (
                <li key={product.id} className="rounded-3xl border border-plum/10 p-4 sm:p-5">
                  <div className="-mt-2 mb-1 flex min-h-11 items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-plum-500">{t('product', { number: i + 1 })}</span>
                    {products.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon-pill"
                        onClick={() => setProducts(current => current.filter(({ id }) => id !== product.id))}
                        aria-label={t('remove', { number: i + 1 })}
                        className="-me-2 text-ink/65 hover:bg-error-50 hover:text-error-700"
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    )}
                  </div>
                  <FieldGroup className="grid gap-5 sm:grid-cols-[1fr_10rem]">
                    <OrderField
                      id={fieldId(`link-${product.id}`)}
                      label={t('link')}
                      error={errorText(`link-${product.id}`)}
                      className="min-w-0 sm:col-span-2"
                    >
                      {props => (
                        <Input
                          {...props}
                          type="text"
                          inputMode="url"
                          autoComplete="off"
                          spellCheck={false}
                          dir="ltr"
                          required
                          maxLength={LIMITS.link}
                          placeholder="https://"
                          value={product.link}
                          onChange={e => updateProduct(product.id, { link: e.target.value })}
                          className="rtl:text-right"
                        />
                      )}
                    </OrderField>
                    <OrderField id={fieldId(`details-${product.id}`)} label={t('details')}>
                      {props => (
                        <Input
                          {...props}
                          type="text"
                          maxLength={LIMITS.details}
                          placeholder={t('detailsPlaceholder')}
                          value={product.details}
                          onChange={e => updateProduct(product.id, { details: e.target.value })}
                        />
                      )}
                    </OrderField>
                    <OrderField id={fieldId(`quantity-${product.id}`)} label={t('quantity')}>
                      {({ id }) => (
                        <NumberField
                          id={id}
                          min={1}
                          max={MAX_QUANTITY}
                          disabled={isPending}
                          value={product.quantity}
                          onValueChange={quantity => updateProduct(product.id, { quantity })}
                          decrementLabel={t('decrease')}
                          incrementLabel={t('increase')}
                        />
                      )}
                    </OrderField>
                  </FieldGroup>
                </li>
              ))}
            </ul>
            {products.length < MAX_PRODUCTS && (
              <Button
                variant="soft"
                size="pill"
                onClick={() => setProducts(current => [...current, newProduct()])}
                className="mt-4 self-start"
              >
                <Plus aria-hidden />
                {t('add')}
              </Button>
            )}
          </FieldSet>

          <FieldSet disabled={isPending} className="mt-10 min-w-0 gap-0">
            <FieldLegend className={LEGEND}>{t('customerTitle')}</FieldLegend>
            <FieldGroup className="mt-5 grid gap-5 sm:grid-cols-2">
              <OrderField id={fieldId('name')} label={t('name')} error={errorText('name')}>
                {props => (
                  <Input
                    {...props}
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={LIMITS.name}
                    value={customer.name}
                    onChange={e => updateCustomer('name', e.target.value)}
                  />
                )}
              </OrderField>
              <OrderField id={fieldId('phone')} label={t('phone')} hint={t('phoneHint')} error={errorText('phone')}>
                {props => (
                  <Input
                    {...props}
                    type="tel"
                    autoComplete="tel"
                    dir="ltr"
                    required
                    maxLength={LIMITS.phone}
                    placeholder="09X XXX XXXX"
                    value={customer.phone}
                    onChange={e => updateCustomer('phone', e.target.value)}
                    className="rtl:text-right"
                  />
                )}
              </OrderField>
              <OrderField id={fieldId('city')} label={t('city')} error={errorText('city')}>
                {props => (
                  <Input
                    {...props}
                    type="text"
                    autoComplete="address-level2"
                    required
                    maxLength={LIMITS.city}
                    placeholder={t('cityPlaceholder')}
                    value={customer.city}
                    onChange={e => updateCustomer('city', e.target.value)}
                  />
                )}
              </OrderField>
              <OrderField id={fieldId('address')} label={t('address')} error={errorText('address')}>
                {props => (
                  <Input
                    {...props}
                    type="text"
                    autoComplete="street-address"
                    required
                    maxLength={LIMITS.address}
                    placeholder={t('addressPlaceholder')}
                    value={customer.address}
                    onChange={e => updateCustomer('address', e.target.value)}
                  />
                )}
              </OrderField>
              <OrderField id={fieldId('notes')} label={t('notes')} className="sm:col-span-2">
                {props => (
                  <Textarea
                    {...props}
                    maxLength={LIMITS.notes}
                    value={customer.notes}
                    onChange={e => updateCustomer('notes', e.target.value)}
                  />
                )}
              </OrderField>
            </FieldGroup>
          </FieldSet>

          <Button type="submit" size="pill-lg" disabled={isPending} focusableWhenDisabled className="mt-8 w-full">
            {isPending ? t('preparing') : t('review')}
            {isPending ? (
              <LoaderCircle className="animate-spin" aria-hidden />
            ) : (
              <ArrowRight className="rtl:-scale-x-100" aria-hidden />
            )}
          </Button>
          <p className="mt-3 text-center text-sm text-ink/65">{t('noPayment')}</p>
        </form>
      )}
    </div>
  );
}
