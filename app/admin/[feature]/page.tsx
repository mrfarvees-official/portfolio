import { Admin } from "../../../src/features/admin/admin";
export const instant = false;
export default async function AdminFeature({ params }: { params: Promise<{feature:string}> }) {
  const route = await params;
  return <Admin feature={route.feature}/>;
}
