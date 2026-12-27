import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { NumberField } from './number-field';

function Quantity({ initial = 1 }: { initial?: number }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <label htmlFor="q">Quantity</label>
      <NumberField
        id="q"
        value={value}
        onValueChange={setValue}
        min={1}
        max={20}
        decrementLabel="Less"
        incrementLabel="More"
      />
      <output>{value}</output>
    </>
  );
}

const input = () => screen.getByLabelText('Quantity');
const reported = () => screen.getByRole('status').textContent;

describe('NumberField', () => {
  it('steps with the buttons and stops at the limits', async () => {
    render(<Quantity initial={19} />);
    await userEvent.click(screen.getByLabelText('More'));
    expect(reported()).toBe('20');
    expect(screen.getByLabelText('More')).toBeDisabled();
    await userEvent.click(screen.getByLabelText('Less'));
    expect(reported()).toBe('19');
  });

  it('can be cleared and retyped', async () => {
    render(<Quantity />);
    await userEvent.clear(input());
    expect(input()).toHaveValue('');
    await userEvent.type(input(), '12');
    expect(input()).toHaveValue('12');
    expect(reported()).toBe('12');
  });

  it('brings the last value back when left empty', async () => {
    render(<Quantity initial={3} />);
    await userEvent.clear(input());
    await userEvent.tab();
    expect(input()).toHaveValue('3');
    expect(reported()).toBe('3');
  });

  it('never reports a value outside the limits', async () => {
    render(<Quantity />);
    await userEvent.clear(input());
    await userEvent.type(input(), '50');
    expect(reported()).toBe('20');
    await userEvent.tab();
    expect(input()).toHaveValue('20');
  });

  it('accepts Arabic digits', async () => {
    render(<Quantity />);
    await userEvent.clear(input());
    await userEvent.type(input(), '٧');
    await userEvent.tab();
    expect(reported()).toBe('7');
    expect(input()).toHaveValue('7');
  });
});
