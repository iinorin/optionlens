const SQRT_TWO_PI = Math.sqrt(2 * Math.PI);

/**
 * Standard normal probability density function.
 */
export function normalPDF(x: number): number {
  return Math.exp(-(x * x) / 2) / SQRT_TWO_PI;
}

/**
 * Standard normal cumulative distribution function.
 * Uses the Abramowitz and Stegun approximation.
 */
export function normalCDF(x: number): number {
  const absoluteX = Math.abs(x);

  const t = 1 / (1 + 0.2316419 * absoluteX);

  const polynomial =
    0.319381530 +
    t *
      (-0.356563782 +
        t *
          (1.781477937 +
            t * (-1.821255978 + t * 1.330274429)));

  const tail =
    normalPDF(absoluteX) * t * polynomial;

  return x >= 0 ? 1 - tail : tail;
}