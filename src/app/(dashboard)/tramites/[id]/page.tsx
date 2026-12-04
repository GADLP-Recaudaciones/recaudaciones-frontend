import { redirect } from 'next/navigation';

export default async function TramiteLegacyDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/tramite-aranceles/expedientes/${encodeURIComponent(id)}`);
}
