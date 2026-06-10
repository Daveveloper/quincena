import { useState, useEffect } from 'react';
import { PanelPrincipal } from './components/PanelPrincipal';
import { DetalleQuincena } from './components/DetalleQuincena';
import { QuincenaForm } from './components/QuincenaForm';
import { Sidebar } from './components/Sidebar';
import { AuthScreen } from './components/AuthScreen';
import { Modal } from './components/ui/Modal';
import { Toast } from './components/ui/Toast';
import { useStore } from './store/useStore';
import { useToastStore } from './store/toastStore';
import { supabase } from './lib/supabase';

type Vista = 'panel' | 'quincena';

function App() {
  const { user, loading, setUser, syncFromSupabase } = useStore();
  const [vista, setVista] = useState<Vista>('panel');
  const [modalQuincenaOpen, setModalQuincenaOpen] = useState(false);
  const [modalConfigOpen, setModalConfigOpen] = useState(false);

  const { crearQuincena, quincenaActualId, seleccionarQuincena, tasaCambioPorDefecto, setTasaCambioPorDefecto } = useStore();
  const agregarToast = useToastStore((s) => s.agregarToast);

  const [configTasa, setConfigTasa] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        syncFromSupabase();
      } else {
        setUser(null);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        syncFromSupabase();
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [setUser, syncFromSupabase]);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-text-muted">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const handleNuevaQuincena = () => {
    setModalQuincenaOpen(true);
  };

  const handleCrearQuincena = async (nombre: string, tasaCambio: number) => {
    try {
      await crearQuincena(nombre, tasaCambio);
      setModalQuincenaOpen(false);
      setVista('quincena');
      agregarToast('Quincena creada', 'success');
    } catch {
      agregarToast('Error al crear quincena', 'error');
    }
  };

  const handleVerQuincena = (id: string) => {
    seleccionarQuincena(id);
    setVista('quincena');
  };

  const handleVolver = () => {
    setVista('panel');
    seleccionarQuincena(null);
  };

  const handleOpenConfig = () => {
    setConfigTasa(tasaCambioPorDefecto.toString());
    setModalConfigOpen(true);
  };

  const handleGuardarConfig = () => {
    const tasa = parseFloat(configTasa);
    if (!isNaN(tasa) && tasa > 0) {
      setTasaCambioPorDefecto(tasa);
      setModalConfigOpen(false);
      agregarToast('Configuración guardada', 'success');
    }
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-surface">
      <Sidebar
        vistaActual={vista}
        onNavigatePanel={handleVolver}
        onNuevaQuincena={handleNuevaQuincena}
        onConfiguracion={handleOpenConfig}
      />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">
          {vista === 'panel' && (
            <PanelPrincipal
              onNuevaQuincena={handleNuevaQuincena}
              onVerQuincena={handleVerQuincena}
            />
          )}

          {vista === 'quincena' && quincenaActualId && (
            <DetalleQuincena
              quincenaId={quincenaActualId}
              onVolver={handleVolver}
            />
          )}
        </div>
      </main>

      <Modal
        isOpen={modalQuincenaOpen}
        onClose={() => setModalQuincenaOpen(false)}
        title="Nueva Quincena"
      >
        <QuincenaForm
          onSubmit={handleCrearQuincena}
          onCancel={() => setModalQuincenaOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={modalConfigOpen}
        onClose={() => setModalConfigOpen(false)}
        title="Configuración"
      >
        <div className="space-y-4">
          <div className="w-full">
            <label
              htmlFor="tasa-default"
              className="block text-sm font-medium text-text-muted mb-1"
            >
              Tasa de Cambio por Defecto
            </label>
            <input
              id="tasa-default"
              type="number"
              value={configTasa}
              onChange={(e) => setConfigTasa(e.target.value)}
              className="w-full px-3 py-2.5 border border-muted-light/50 rounded-lg text-text placeholder-muted-light/60 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-200 bg-white"
              placeholder="540"
              min="1"
              step="0.01"
            />
            <p className="text-xs text-text-muted mt-1">
              Tasa que se usará como valor inicial al crear una nueva quincena.
            </p>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalConfigOpen(false)}
              className="flex-1 inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 px-4 py-2 text-sm bg-surface-hover text-text hover:bg-border/30"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleGuardarConfig}
              className="flex-1 inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 px-4 py-2 text-sm bg-accent text-white hover:bg-accent-hover"
            >
              Guardar
            </button>
          </div>
        </div>
      </Modal>

      <Toast />
    </div>
  );
}

export default App;
