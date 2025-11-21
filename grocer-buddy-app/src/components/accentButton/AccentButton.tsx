'use client';

import Link, { LinkProps } from 'next/link';
import React from 'react';
import style from './accentButton.module.css';

type AccentButtonBaseProps = {
  icon?: React.ReactNode;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
};

type AccentButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof AccentButtonBaseProps> &
  AccentButtonBaseProps & {
    href?: never;
  };

type AccentLinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof AccentButtonBaseProps> &
  AccentButtonBaseProps &
  LinkProps;

type AccentControlProps = AccentButtonProps | AccentLinkProps;

const isLinkProps = (props: AccentControlProps): props is AccentLinkProps =>
  typeof (props as AccentLinkProps).href !== 'undefined';

type IconElement = React.ReactElement<{
  className?: string;
  'aria-hidden'?: boolean;
}>;

const buildIcon = (icon?: React.ReactNode): React.ReactNode => {
  if (!React.isValidElement(icon)) return icon;
  const element = icon as IconElement;
  return React.cloneElement(element, {
    className: [style.accent_button__icon, element.props.className].filter(Boolean).join(' '),
    'aria-hidden': element.props['aria-hidden'] ?? true,
  });
};

const AccentButton = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, AccentControlProps>(
  (props, ref) => {
    const { icon, fullWidth = false, className, children, ...rest } = props;
    const classes = [style.accent_button, fullWidth && style.accent_button__full, className]
      .filter(Boolean)
      .join(' ');
    const iconNode = buildIcon(icon);

    if (isLinkProps(props)) {
      const { href, ...linkProps } = rest as AccentLinkProps;
      return (
        <Link ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={classes} {...linkProps}>
          {iconNode}
          <span className={style.accent_button__label}>{children}</span>
        </Link>
      );
    }

    const { type = 'button', ...buttonProps } = rest as AccentButtonProps;

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        className={classes}
        type={type}
        {...buttonProps}
      >
        {iconNode}
        <span className={style.accent_button__label}>{children}</span>
      </button>
    );
  },
);

AccentButton.displayName = 'AccentButton';

export default AccentButton;
