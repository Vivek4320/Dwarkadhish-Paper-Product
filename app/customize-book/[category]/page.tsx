import { Suspense } from "react";
import { notFound } from "next/navigation";
import CustomizeBookPage, {
  type BookCategory,
} from "../../../components/CustomizeBookPage";

const categoryMap: Record<string, BookCategory> = {
  classic: "classic",
  nature: "nature",
  birthday: "birthday",
  "special-occasions": "birthday",
};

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
  const resolved = categoryMap[category];
  if (!resolved) notFound();
  return <CustomizeBookPage category={resolved} />;
}
