import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { GestionTiposTramite } from '@/features/tramite-vut/components/GestionTiposTramite';

export const instant = false;

export default async function TiposTramitePage() {
  await exigirModulo(MODULOS.tramites);
  return <>
    <PageHeader title="Tipos de trámite" subtitle="Catálogo que clasifica las solicitudes de atención." />
    <GestionTiposTramite />
  </>;
}
