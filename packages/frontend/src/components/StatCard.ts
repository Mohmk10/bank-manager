export interface StatCardProps {
  icon: string;
  iconBgColor: string;
  label: string;
  value: string | number;
}

export class StatCard {
  private props: StatCardProps;

  constructor(props: StatCardProps) {
    this.props = props;
  }

  render(): string {
    return `
      <div class="bg-white rounded-lg shadow-md p-6 flex items-center gap-4">
        <div class="w-16 h-16 ${this.props.iconBgColor} rounded-full flex items-center justify-center text-3xl">
          ${this.props.icon}
        </div>
        <div>
          <p class="text-gray-500 text-sm">${this.props.label}</p>
          <p class="text-2xl font-bold text-gray-800">${this.props.value}</p>
        </div>
      </div>
    `;
  }
}