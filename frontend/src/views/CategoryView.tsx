import CategoryDetailsView from "./CategoryDetailsView";
import CategoryFormView from "./CategoryFormView";
import CategoryIndexView from "./CategoryIndexView";

type Props = {
  categoryId?: string;
  editing?: boolean;
};

function CategoryView({ categoryId, editing = false }: Props) {
  if (!categoryId) return <CategoryIndexView />;
  if (categoryId === "new" || editing) {
    return <CategoryFormView categoryId={categoryId} />;
  }
  return <CategoryDetailsView categoryId={categoryId} />;
}

export default CategoryView;
