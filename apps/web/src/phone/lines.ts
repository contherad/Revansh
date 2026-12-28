/** Letters that surely fit beside each other in the text field of a small phone. */
const LETTERS = 20;

/** How many lines the text field has, so that the whole answer stays in sight and the field never has to grow. */
export const linesFor = (maxLength: number) => Math.min(3, Math.ceil(maxLength / LETTERS));
