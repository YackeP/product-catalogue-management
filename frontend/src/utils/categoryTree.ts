import type { CategoryDto } from "../gen/types";

export function findCategory(
  nodes: CategoryDto[] | undefined,
  id: string,
): CategoryDto | undefined {
  for (const item of nodes ?? []) {
    if (String(item.id) === id) return item;
    const child = findCategory(item.children, id);
    if (child) return child;
  }
  return undefined;
}

export function findCategoryTrail(
  nodes: CategoryDto[] | undefined,
  id: string,
  parents: CategoryDto[] = [],
): CategoryDto[] | undefined {
  for (const item of nodes ?? []) {
    const trail = [...parents, item];
    if (String(item.id) === id) return trail;
    const childTrail = findCategoryTrail(item.children, id, trail);
    if (childTrail) return childTrail;
  }
  return undefined;
}
