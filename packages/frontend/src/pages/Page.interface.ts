export interface IPage {
  render(): string;
  afterRender?(): void | Promise<void>;
}