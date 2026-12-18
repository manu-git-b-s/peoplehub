export function Status({ value }: { value: string }) {
  const tone = /active|approved|present/i.test(value)
    ? "green"
    : /leave|pending|review/i.test(value)
      ? "amber"
      : /inactive|rejected/i.test(value)
        ? "red"
        : "gray";
  return <span className={`badge ${tone}`}>{value}</span>;
}
