export type AttributePolicy = (el: Element, name: string, value: string) => boolean;

export interface SanitizePolicy {
  tags: ReadonlySet<string>;
  keep: AttributePolicy;
}
