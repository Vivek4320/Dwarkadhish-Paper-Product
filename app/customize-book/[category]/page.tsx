import { notFound } from "next/navigation";
import CustomizeBookPage, {
  type BookCategory,
} from "../../../components/CustomizeBookPage";

const categories: BookCategory[] = ["classic", "nature", "cooperative"];

export default async function CategoryEditorPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!categories.includes(category as BookCategory)) notFound();
  return <CustomizeBookPage category={category as BookCategory} />;
}
