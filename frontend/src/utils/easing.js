export const PREMIUM_EASE = [0.76, 0, 0.24, 1];

function calcBezier(t, a1, a2) {
  return (((1 - 3 * a2 + 3 * a1) * t + (3 * a2 - 6 * a1)) * t + 3 * a1) * t;
}

function binarySubdivide(x, lowerBound, upperBound, x1, x2) {
  let currentX;
  let currentT;
  let i = 0;

  do {
    currentT = lowerBound + (upperBound - lowerBound) / 2;
    currentX = calcBezier(currentT, x1, x2) - x;

    if (currentX > 0) {
      upperBound = currentT;
    } else {
      lowerBound = currentT;
    }
  } while (Math.abs(currentX) > 0.0000001 && ++i < 12);

  return currentT;
}

export function cubicBezier(x1, y1, x2, y2) {
  if (x1 === y1 && x2 === y2) {
    return (t) => t;
  }

  return (t) => {
    if (t === 0 || t === 1) {
      return t;
    }

    return calcBezier(binarySubdivide(t, 0, 1, x1, x2), y1, y2);
  };
}

export const PREMIUM_EASE_FN = cubicBezier(...PREMIUM_EASE);
