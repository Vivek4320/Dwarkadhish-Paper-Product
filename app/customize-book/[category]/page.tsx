import { Suspense } from "react";
import { notFound } from "next/navigation";
import CustomizeBookPage, {
  type BookCategory,
} from "../../../components/CustomizeBookPage";

const categories: BookCategory[] = ["classic", "nature", "cooperative"];

export default function CategoryEditorPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white font-[Arial,Helvetica,sans-serif] text-sm text-[#77716E]">
          Opening notebook editor…
        </main>
      }
    >
      <CategoryEditor params={params} />
    </Suspense>
  );
}

async function CategoryEditor({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!categories.includes(category as BookCategory)) notFound();
  return <CustomizeBookPage category={category as BookCategory} />;
}
