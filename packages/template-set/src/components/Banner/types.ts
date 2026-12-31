import type { CTAProps } from "~/mixins/CTA/index.tsx";

// All props are optional at runtime, even CND-mandatory ones
export type BannerProps = { title?: string; text?: string } & CTAProps;
