export type ProfileMedia = { foto?: string | null; cv?: string | null };

export type PersonEntry = {
  ruolo: string;
  nome: string;
  email: string;
  profili?: Record<string, ProfileMedia>;
};

export function readPeople(raw: string, defaults: PersonEntry[] = []): PersonEntry[] {
  try {
    const list: unknown = JSON.parse(raw);
    if (Array.isArray(list)) {
      return list.filter((item): item is PersonEntry =>
        item && typeof item.ruolo === "string" && typeof item.nome === "string" && typeof item.email === "string");
    }
  } catch {
    // Older pages can rely on built-in profiles without a saved list.
  }
  return defaults;
}

export function personNames(value: string) {
  return Array.from(new Set(value.split("\n").map((name) => name.trim()).filter(Boolean)));
}

export function hasNamedPeople(raw: string) {
  return readPeople(raw).some((person) => personNames(person.nome).length > 0);
}
