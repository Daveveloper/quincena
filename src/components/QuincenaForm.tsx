import { useState } from 'react';
import type { FormEvent } from 'react';
import { Input, Button } from './ui';
import { useStore } from '../store/useStore';

interface QuincenaFormProps {
  onSubmit: (nombre: string, tasaCambio: number) => void;
  onCancel: () => void;
  initialValues?: { nombre: string; tasaCambio: number };
}

export const QuincenaForm = ({ onSubmit, onCancel, initialValues }: QuincenaFormProps) => {
  const tasaPorDefecto = useStore((s) => s.tasaCambioPorDefecto);
  const [nombre, setNombre] = useState(initialValues?.nombre ?? '');
  const [tasaCambio, setTasaCambio] = useState(initialValues?.tasaCambio?.toString() ?? tasaPorDefecto.toString());
  const [errors, setErrors] = useState<{ nombre?: string; tasaCambio?: string }>({});
  const esEdit = !!initialValues;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const newErrors: { nombre?: string; tasaCambio?: string } = {};

    if (!nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    const tasa = parseFloat(tasaCambio);
    if (isNaN(tasa) || tasa <= 0) {
      newErrors.tasaCambio = 'La tasa de cambio debe ser un número positivo';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(nombre.trim(), tasa);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nombre de la Quincena"
        placeholder="Ej: Primera Quincena Abril 2026"
        value={nombre}
        onChange={(e) => {
          setNombre(e.target.value);
          setErrors((prev) => ({ ...prev, nombre: undefined }));
        }}
        error={errors.nombre}
        autoFocus
      />

      <Input
        label="Tasa de Cambio (CRC por USD)"
        type="number"
        placeholder="540"
        value={tasaCambio}
        onChange={(e) => {
          setTasaCambio(e.target.value);
          setErrors((prev) => ({ ...prev, tasaCambio: undefined }));
        }}
        error={errors.tasaCambio}
        min="1"
        step="0.01"
      />

      <p className="text-xs text-text-muted">
        Esta tasa se usará para convertir entre dólares y colones en los cálculos.
      </p>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
        <Button type="submit" className="flex-1">
          {esEdit ? 'Guardar' : 'Crear Quincena'}
        </Button>
      </div>
    </form>
  );
};
