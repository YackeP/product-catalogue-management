import type { CategoryDto } from "../gen/types";

export type CategoryOption = {
  id: number;
  name: string;
  path: string;
};

export function flattenCategoryOptions(
  categories: CategoryDto[] | undefined,
): CategoryOption[] {
  const options: CategoryOption[] = [];
  const visit = (nodes: CategoryDto[], ancestors: string[]) => {
    for (const category of nodes) {
      const path = [...ancestors, category.name];
      options.push({
        id: category.id,
        name: category.name,
        path: path.join(" > "),
      });
      visit(category.children, path);
    }
  };
  visit(categories ?? [], []);
  return options;
}
