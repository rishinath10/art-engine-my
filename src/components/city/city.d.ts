export interface City {
  start(): void;
  stop(): void;
  draw(t: number): void;
  resize(): void;
  select(slug: string | null): void;
  info(): { level: number; triangles: number; calls: number };
  dispose(): void;
}

export function createCity(options: {
  canvas: HTMLCanvasElement;
  labels?: Record<string, HTMLElement>;
  small?: boolean;
  onPick?: (slug: string | null) => void;
  onHover?: (slug: string | null) => void;
  onTired?: () => void;
}): Promise<City>;
