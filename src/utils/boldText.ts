// Một đoạn chữ sau khi tách, bold = true khi nằm trong cặp **
export interface TextSegment {
  text: string;
  bold: boolean;
}

// Tách chuỗi theo cặp ** thành các đoạn thường và đoạn in đậm, dấu ** chưa đóng (đang stream) giữ nguyên là chữ thường
export const splitBoldSegments = (input: string): TextSegment[] => {
  const segments: TextSegment[] = [];
  const pattern = /\*\*([^*]+?)\*\*/g;
  let lastIndex = 0;
  let match = pattern.exec(input);

  while (match) {
    if (match.index > lastIndex) {
      segments.push({ text: input.slice(lastIndex, match.index), bold: false });
    }
    segments.push({ text: match[1], bold: true });
    lastIndex = match.index + match[0].length;
    match = pattern.exec(input);
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex), bold: false });
  }
  return segments;
};
