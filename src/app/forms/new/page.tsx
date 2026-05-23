import { Topbar } from '@/components/layout/Topbar';
import { BuilderCanvas } from '@/modules/form-builder/components/BuilderCanvas';

export default function NewFormPage() {
  return (
    <div className="builder-bg">
      <Topbar />
      <main style={{ padding: '1.5rem', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        <BuilderCanvas />
      </main>
    </div>
  );
}
