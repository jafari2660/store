
import BooksListing from "@/components/books/BooksListing";

const ALLOWED_TYPES = [
  "popular",
  "latest",
  "discounted",
];

export default async function BooksPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;

  const requestedType = resolvedSearchParams?.type;

  const type = ALLOWED_TYPES.includes(requestedType)
    ? requestedType
    : "latest";

  return <BooksListing type={type} />;
}
