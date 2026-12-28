import { KeyCode } from '@rc-component/util';
import { act, fireEvent, render } from '@testing-library/react';
import * as React from 'react';
import Checkbox from '../src';

import type { CheckboxRef } from '../src';

describe('rc-checkbox', () => {
  it('works', () => {
    const { container } = render(<Checkbox />);
    const inputEl = container.querySelector('input')!;

    expect(inputEl.checked).toBe(false);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(true);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(false);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('restores uncontrolled styles after a native form reset', async () => {
    const onChange = jest.fn();
    const { container } = render(
      <>
        <form id="example">
          <Checkbox onChange={onChange} />
        </form>
        <Checkbox form="example" defaultChecked onChange={onChange} />
      </>,
    );
    const [first, second] = container.querySelectorAll('input');
    fireEvent.click(first);
    fireEvent.click(second);
    onChange.mockClear();

    await act(async () => {
      container.querySelector('form')!.reset();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(first.checked).toBe(false);
    expect(second.checked).toBe(true);
    expect(first.parentElement!.classList.contains('rc-checkbox-checked')).toBe(false);
    expect(second.parentElement!.classList.contains('rc-checkbox-checked')).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps the selection when reset is cancelled', async () => {
    const { container } = render(
      <form onReset={(event) => event.preventDefault()}>
        <Checkbox />
      </form>,
    );
    const input = container.querySelector('input')!;
    fireEvent.click(input);
    await act(async () => {
      input.form!.reset();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(input.checked).toBe(true);
    expect(input.parentElement!.classList.contains('rc-checkbox-checked')).toBe(true);
  });

  it('follows a form mounted late and replaced under the same ID', async () => {
    const { container, rerender } = render(<Checkbox form="target" />);
    const input = container.querySelector('input')!;

    for (const key of ['initial', 'replacement']) {
      rerender(
        <>
          <Checkbox form="target" />
          <form key={key} id="target" />
        </>,
      );
      expect(container.querySelector('input')).toBe(input);
      fireEvent.click(input);
      expect(input.checked).toBe(true);
      await act(async () => {
        input.form!.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      expect(input.checked).toBe(false);
      expect(input.parentElement!.classList.contains('rc-checkbox-checked')).toBe(false);
    }
  });

  it('ignores resets from other forms for an externally associated checkbox', async () => {
    const { container } = render(
      <>
        <form id="owner" />
        <form id="other" />
        <Checkbox form="owner" />
      </>,
    );
    const input = container.querySelector('input')!;
    const other = container.querySelector<HTMLFormElement>('#other')!;
    fireEvent.click(input);

    await act(async () => {
      other.reset();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(input.checked).toBe(true);
    expect(input.parentElement!.classList.contains('rc-checkbox-checked')).toBe(true);
  });

  it('uses the defaults set by the form reset handler', async () => {
    const inside = React.createRef<CheckboxRef>();
    const outside = React.createRef<CheckboxRef>();
    const { container } = render(
      <>
        <form
          id="example"
          onReset={() => {
            inside.current!.input!.defaultChecked = true;
            outside.current!.input!.defaultChecked = false;
          }}
        >
          <Checkbox ref={inside} />
        </form>
        <Checkbox ref={outside} form="example" defaultChecked />
      </>,
    );
    const [first, second] = container.querySelectorAll('input');
    fireEvent.click(first);

    await act(async () => {
      container.querySelector('form')!.reset();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(first.checked).toBe(true);
    expect(second.checked).toBe(false);
    expect(first.parentElement!.classList.contains('rc-checkbox-checked')).toBe(true);
    expect(second.parentElement!.classList.contains('rc-checkbox-checked')).toBe(false);
  });

  it('does not apply independent defaults to a radio group on reset', async () => {
    const group = (type: string) => (
      <form>
        <Checkbox type={type} name="choice" />
        <Checkbox type={type} name="choice" defaultChecked />
      </form>
    );
    const { container, rerender } = render(group('checkbox'));
    rerender(group('radio'));
    const [first, second] = container.querySelectorAll('input');

    await act(async () => {
      first.defaultChecked = true;
      first.form!.reset();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(first.checked).toBe(false);
    expect(second.checked).toBe(true);
    expect(first.parentElement!.classList.contains('rc-checkbox-checked')).toBe(false);
    expect(second.parentElement!.classList.contains('rc-checkbox-checked')).toBe(true);
  });

  it('keeps the reset value across an immediate parent update', async () => {
    const { container, rerender } = render(
      <form>
        <Checkbox title="original" />
      </form>,
    );
    const input = container.querySelector('input')!;
    fireEvent.click(input);

    input.form!.reset();
    rerender(
      <form>
        <Checkbox title="updated" />
      </form>,
    );
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(input.checked).toBe(false);
    expect(input.parentElement!.classList.contains('rc-checkbox-checked')).toBe(false);
  });

  it('does not overwrite a new user selection after reset', async () => {
    const { container } = render(
      <form>
        <Checkbox />
      </form>,
    );
    const input = container.querySelector('input')!;
    input.form!.reset();
    fireEvent.click(input);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(input.checked).toBe(true);
    expect(input.parentElement!.classList.contains('rc-checkbox-checked')).toBe(true);
  });

  it('click radio', () => {
    const { container } = render(<Checkbox type="radio" />);
    const inputEl = container.querySelector('input')!;

    expect(inputEl.checked).toBe(false);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(true);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(true);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('click checkbox', () => {
    const { container } = render(<Checkbox type="checkbox" />);
    const inputEl = container.querySelector('input')!;

    expect(inputEl.checked).toBe(false);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(true);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(false);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('control mode', () => {
    const { container } = render(<Checkbox checked />);
    const inputEl = container.querySelector('input')!;

    expect(inputEl.checked).toBe(true);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(true);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(true);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('works in uncontrolled mode when checked prop is explicitly undefined', () => {
    const { container } = render(<Checkbox checked={undefined} />);
    const inputEl = container.querySelector('input')!;

    expect(inputEl.checked).toBe(false);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(true);

    fireEvent.click(inputEl);
    expect(inputEl.checked).toBe(false);
  });

  it('stopPropagation and preventDefault', () => {
    const onChange = jest.fn();

    const { container } = render(
      <div onChange={onChange}>
        <Checkbox
          onChange={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
        />
      </div>,
    );

    const inputEl = container.querySelector('input')!;

    fireEvent.click(inputEl);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('passes data-* props to input', () => {
    const { container } = render(<Checkbox data-type="my-data-type" />);
    const inputEl = container.querySelector('input')!;

    expect(inputEl.getAttribute('data-type')).toEqual('my-data-type');
  });

  it('passes aria-* props to input', () => {
    const { container } = render(<Checkbox aria-label="my-aria-label" />);
    const inputEl = container.querySelector('input')!;

    expect(inputEl.getAttribute('aria-label')).toEqual('my-aria-label');
  });

  it('passes role prop to input', () => {
    const { container } = render(<Checkbox role="my-role" />);
    const inputEl = container.querySelector('input')!;

    // @ts-ignore
    expect(inputEl.attributes.role.value).toEqual('my-role');
  });

  it('passes value prop to input', () => {
    const { container } = render(<Checkbox value="my-custom-value" />);
    const inputEl = container.querySelector('input')!;

    // @ts-ignore
    expect(inputEl.attributes.value.value).toEqual('my-custom-value');
  });

  it('passes number value prop to input', () => {
    const { container } = render(<Checkbox value={6} />);
    const inputEl = container.querySelector('input')!;

    // @ts-ignore
    expect(inputEl.attributes.value.value).toEqual('6');
  });

  it('passes title prop to wrapper', () => {
    const { container } = render(<Checkbox title="my-custom-title" />);
    const wrapper = container.querySelector('.rc-checkbox')!;

    // @ts-ignore
    expect(wrapper.attributes.title.value).toEqual('my-custom-title');
  });

  it('onFocus', () => {
    const onFocus = jest.fn();

    const { container } = render(<Checkbox onFocus={onFocus} />);
    const inputEl = container.querySelector('input')!;

    fireEvent.focus(inputEl);

    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('onBlur', () => {
    const onBlur = jest.fn();

    const { container } = render(<Checkbox onBlur={onBlur} />);
    const inputEl = container.querySelector('input')!;

    fireEvent.focus(inputEl);
    fireEvent.blur(inputEl);

    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('autoFocus', () => {
    const handleFocus = jest.fn();

    render(<Checkbox autoFocus onFocus={handleFocus} />);

    expect(handleFocus).toHaveBeenCalledTimes(1);
  });

  it('onChange', () => {
    const onChange = jest.fn();

    const { container } = render(<Checkbox onChange={onChange} />);
    const inputEl = container.querySelector('input')!;

    fireEvent.click(inputEl);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ type: 'checkbox', checked: true }),
      }),
    );
    expect(inputEl.checked).toBe(true);
  });

  it('onChange disabled', () => {
    const onChange = jest.fn();

    const { container } = render(<Checkbox onChange={onChange} disabled />);
    const input = container.querySelector('input')!;

    fireEvent.click(input);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('passes required prop to input', () => {
    const { container } = render(<Checkbox required />);

    const inputEl = container.querySelector('input')!;
    expect(inputEl.hasAttribute('required')).toBe(true);
  });

  it('onKeyDown', () => {
    const onKeyDown = jest.fn();

    const { container } = render(<Checkbox onKeyDown={onKeyDown} />);
    const inputEl = container.querySelector('input')!;

    fireEvent.keyDown(inputEl, { which: KeyCode.TAB });

    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('onKeyPress', () => {
    const onKeyPress = jest.fn();

    const { container } = render(<Checkbox onKeyPress={onKeyPress} />);
    const inputEl = container.querySelector('input')!;

    // https://github.com/testing-library/react-testing-library/issues/269
    fireEvent.keyPress(inputEl, { key: 'Enter', code: 13, charCode: 13 });

    expect(onKeyPress).toHaveBeenCalledTimes(1);
  });

  it('onKeyUp', () => {
    const onKeyUp = jest.fn();

    const { container } = render(<Checkbox onKeyUp={onKeyUp} />);
    const inputEl = container.querySelector('input')!;

    fireEvent.keyUp(inputEl, { which: KeyCode.TAB });

    expect(onKeyUp).toHaveBeenCalledTimes(1);
  });

  it('has default keyboard events handler', () => {
    const onKeyDown = jest.fn();
    const onKeyPress = jest.fn();
    const onKeyUp = jest.fn();

    const { container } = render(
      <div onKeyDown={onKeyDown} onKeyPress={onKeyPress} onKeyUp={onKeyUp}>
        <Checkbox />
      </div>,
    );
    const inputEl = container.querySelector('input')!;

    fireEvent.keyDown(inputEl, { which: KeyCode.TAB });
    expect(onKeyDown).toHaveBeenCalledTimes(1);

    fireEvent.keyPress(inputEl, { key: 'Enter', code: 13, charCode: 13 });
    expect(onKeyPress).toHaveBeenCalledTimes(1);

    fireEvent.keyUp(inputEl, { which: KeyCode.TAB });
    expect(onKeyUp).toHaveBeenCalledTimes(1);
  });
});

describe('Checkbox ref', () => {
  it('focus and blur should work', () => {
    const ref = React.createRef<CheckboxRef>();

    const { container } = render(<Checkbox ref={ref} />);
    const inputEl = container.querySelector('input')!;

    ref.current?.focus();
    expect(document.activeElement).toBe(inputEl);

    ref.current?.blur();
    expect(document.activeElement).not.toBe(inputEl);
  });

  it('input should work', () => {
    const ref = React.createRef<CheckboxRef>();

    const { container } = render(<Checkbox ref={ref} />);
    const inputEl = container.querySelector('input')!;

    expect(ref.current?.input).toBe(inputEl);
  });

  it('nativeElement should work', () => {
    const ref = React.createRef<CheckboxRef>();

    const { container } = render(<Checkbox ref={ref} />);
    const holderEl = container.querySelector('.rc-checkbox')!;

    expect(ref.current?.nativeElement).toBe(holderEl);
  });
});
