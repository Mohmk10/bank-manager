export interface ActionButtonProps {
  text: string;
  icon: string;
  variant: 'primary' | 'secondary';
  onClick?: string;
  href?: string;
}

export class ActionButton {
  private props: ActionButtonProps;

  constructor(props: ActionButtonProps) {
    this.props = props;
  }

  render(): string {
    const baseClasses = 'btn gap-2 font-medium';
    const variantClasses =
      this.props.variant === 'primary'
        ? 'btn-primary text-white'
        : 'btn-outline btn-primary bg-white';

    if (this.props.href) {
      return `
        <a href="${this.props.href}" data-link class="${baseClasses} ${variantClasses}">
          ${this.props.icon} ${this.props.text}
        </a>
      `;
    }

    return `
      <button onclick="${this.props.onClick}" class="${baseClasses} ${variantClasses}">
        ${this.props.icon} ${this.props.text}
      </button>
    `;
  }
}