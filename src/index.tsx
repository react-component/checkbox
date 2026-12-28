import { useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';
import * as React from 'react';
import { forwardRef, useImperativeHandle, useRef } from 'react';

export interface CheckboxChangeEvent {
  target: CheckboxChangeEventTarget;
  stopPropagation: () => void;
  preventDefault: () => void;
  nativeEvent: React.ChangeEvent<HTMLInputElement>['nativeEvent'];
}

export interface CheckboxChangeEventTarget extends CheckboxProps {
  checked: boolean;
}

export interface CheckboxRef {
  focus: (options?: FocusOptions) => void;
  blur: () => void;
  input: HTMLInputElement | null;
  nativeElement: HTMLElement | null;
}

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  prefixCls?: string;
  onChange?: (e: CheckboxChangeEvent) => void;
}

export const Checkbox = forwardRef<CheckboxRef, CheckboxProps>((props, ref) => {
  const {
    prefixCls = 'rc-checkbox',
    className,
    style,
    checked,
    disabled,
    defaultChecked = false,
    type = 'checkbox',
    title,
    onChange,
    ...inputProps
  } = props;

  const inputRef = useRef<HTMLInputElement>(null);
  const holderRef = useRef<HTMLElement>(null);

  const [rawValue, setRawValue] = useControlledState(defaultChecked, checked);

  React.useEffect(() => {
    const input = inputRef.current;
    // The browser resolves competing defaults across the whole radio group.
    if (checked !== undefined || input?.type !== 'checkbox') {
      return;
    }
    // An externally associated form can mount or be replaced without a prop change.
    const target = inputProps.form ? input.getRootNode() : input.form;
    if (!target) {
      return;
    }

    let timer: ReturnType<typeof setTimeout>;
    const onReset = (event: Event) => {
      if (event.target !== input.form) {
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!event.defaultPrevented) {
          // Reset handlers can change the default, and a parent render can overwrite checked.
          setRawValue(input.defaultChecked);
        }
      }, 0);
    };
    const cancelReset = () => clearTimeout(timer);
    target.addEventListener('reset', onReset, true);
    input.addEventListener('change', cancelReset);
    return () => {
      cancelReset();
      input.removeEventListener('change', cancelReset);
      target.removeEventListener('reset', onReset, true);
    };
  }, [checked, inputProps.form, setRawValue, type]);

  useImperativeHandle(ref, () => ({
    focus: (options) => {
      inputRef.current?.focus(options);
    },
    blur: () => {
      inputRef.current?.blur();
    },
    input: inputRef.current,
    nativeElement: holderRef.current,
  }));

  const classString = clsx(prefixCls, className, {
    [`${prefixCls}-checked`]: rawValue,
    [`${prefixCls}-disabled`]: disabled,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) {
      return;
    }

    if (checked === undefined) {
      setRawValue(e.target.checked);
    }

    onChange?.({
      target: {
        ...props,
        type,
        checked: e.target.checked,
      },
      stopPropagation() {
        e.stopPropagation();
      },
      preventDefault() {
        e.preventDefault();
      },
      nativeEvent: e.nativeEvent,
    });
  };

  return (
    <span className={classString} title={title} style={style} ref={holderRef}>
      <input
        {...inputProps}
        className={`${prefixCls}-input`}
        ref={inputRef}
        onChange={handleChange}
        disabled={disabled}
        checked={!!rawValue}
        type={type}
      />
    </span>
  );
});

export default Checkbox;
