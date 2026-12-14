export const calculateDurationInFrames = (
  codeLength: number,
  typingSpeed: number = 2.2,
  fps: number = 30,
  hasTerminal: boolean = false
): number => {
  const typingStart = 20;
  const typingFrames = Math.ceil(codeLength / Math.max(0.5, typingSpeed));
  const terminalFrames = hasTerminal ? 70 : 0;
  const holdFrames = fps * 2; // 2 seconds hold
  const exitFrames = 15;
  return Math.max(90, typingStart + typingFrames + terminalFrames + holdFrames + exitFrames);
};
