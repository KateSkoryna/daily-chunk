export function profileDisplay(
  name: string,
  placeholders: { name: string; initial: string },
) {
  const trimmedName = name.trim();
  if (trimmedName === '') {
    return { name: placeholders.name, initial: placeholders.initial };
  }
  return {
    name: trimmedName,
    initial: [...trimmedName][0]?.toUpperCase() ?? placeholders.initial,
  };
}
